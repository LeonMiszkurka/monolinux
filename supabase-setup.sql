  -- MonoLinux community database. Paste all of this into Supabase → SQL Editor → Run.
  -- Safe to run again.

  create table if not exists public.posts (
    id            uuid primary key default gen_random_uuid(),
    created_at    timestamptz not null default now(),
    category      text not null check (category in ('mod', 'app', 'guide', 'help')),
    title         text not null check (char_length(title) between 3 and 120),
    summary       text check (char_length(summary) <= 300),
    body          text not null default '' check (char_length(body) <= 20000),
    link          text check (link is null or (link ~* '^https?://' and char_length(link) <= 500)),
    author_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    author_name   text not null default '',
    author_avatar text,
    comment_count integer not null default 0
  );

  create table if not exists public.comments (
    id            uuid primary key default gen_random_uuid(),
    created_at    timestamptz not null default now(),
    post_id       uuid not null references public.posts (id) on delete cascade,
    body          text not null check (char_length(body) between 1 and 5000),
    author_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    author_name   text not null default '',
    author_avatar text
  );

  create index if not exists posts_created_idx on public.posts (created_at desc);
  create index if not exists comments_post_idx on public.comments (post_id, created_at);

  -- People who may delete anything (moderators). Add yourself after your first sign-in:
  --   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
  create table if not exists public.admins (user_id uuid primary key references auth.users (id) on delete cascade);

  create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
    select exists (select 1 from public.admins where user_id = auth.uid());
  $$;

  -- The author's name and picture always come from their Discord/Google account,
  -- so nobody can post as someone else.
  create or replace function public.set_author() returns trigger
  language plpgsql security definer set search_path = public as $$
  declare meta jsonb;
  begin
    if auth.uid() is null then raise exception 'You need to sign in'; end if;
    select raw_user_meta_data into meta from auth.users where id = auth.uid();
    new.author_id     := auth.uid();
    new.author_name   := left(coalesce(meta->>'full_name', meta->>'name', meta->>'user_name', 'MonoLinux user'), 60);
    new.author_avatar := meta->>'avatar_url';
    new.created_at    := now();
    if tg_table_name = 'posts' then new.comment_count := 0; end if;
    return new;
  end $$;

  drop trigger if exists posts_author on public.posts;
  create trigger posts_author before insert on public.posts for each row execute function public.set_author();
  drop trigger if exists comments_author on public.comments;
  create trigger comments_author before insert on public.comments for each row execute function public.set_author();

  -- Keep posts.comment_count up to date.
  create or replace function public.count_comments() returns trigger
  language plpgsql security definer set search_path = public as $$
  begin
    update public.posts set comment_count = (select count(*) from public.comments where post_id = coalesce(new.post_id, old.post_id))
    where id = coalesce(new.post_id, old.post_id);
    return null;
  end $$;

  drop trigger if exists comments_count on public.comments;
  create trigger comments_count after insert or delete on public.comments for each row execute function public.count_comments();

  -- Row level security: everyone can read; signed-in users can post; you can delete your own
  -- things (moderators can delete anything). There is no editing, so no update policy.
  alter table public.posts    enable row level security;
  alter table public.comments enable row level security;
  alter table public.admins   enable row level security;

  drop policy if exists "read posts" on public.posts;
  create policy "read posts" on public.posts for select using (true);
  drop policy if exists "create posts" on public.posts;
  create policy "create posts" on public.posts for insert to authenticated with check (auth.uid() is not null);
  drop policy if exists "delete own posts" on public.posts;
  create policy "delete own posts" on public.posts for delete to authenticated using (author_id = auth.uid() or public.is_admin());

  drop policy if exists "read comments" on public.comments;
  create policy "read comments" on public.comments for select using (true);
  drop policy if exists "create comments" on public.comments;
  create policy "create comments" on public.comments for insert to authenticated with check (auth.uid() is not null);
  drop policy if exists "delete own comments" on public.comments;
  create policy "delete own comments" on public.comments for delete to authenticated using (author_id = auth.uid() or public.is_admin());
