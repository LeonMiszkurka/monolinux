# MonoLinux website: how to set it up

The website is plain files (HTML, CSS, JavaScript). There's nothing to build or install.

```
website/
  index.html        home page
  download.html     downloads
  install.html      install guide
  wiki.html         wiki (all articles are in this one file)
  community.html    community posts
  post.html         one post with its comments
  css/style.css     all the styling
  js/config.js      ← your settings: Discord link, download links, Supabase keys
  js/site.js        header, footer, copy buttons
  js/community.js   accounts, posts, comments
  supabase-setup.sql  database for the community
```

## 1. Look at it on your Mac

```
cd website
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Press Ctrl+C in the terminal to stop it.

The community page works in **demo mode** until you connect Supabase (step 4).
In demo mode, sign-in is pretend and posts are only saved in your own browser.

## 2. Fill in your settings

Open `js/config.js` and fill in:

- `discord`: your server invite link (Discord → your server → Invite People → set it to never expire).
- `downloads[].url`: where each file can be downloaded from (see step 3).
- `downloads[].sha256`: the checksum. Get it with `shasum -a 256 monolinux-0.2-aarch64.iso`.

## 3. Put it online (free)

**Easiest: Netlify Drop**

1. Go to https://app.netlify.com/drop and make a free account.
2. Drag the whole `website` folder onto the page.
3. You get an address like `https://something.netlify.app`. You can rename it in Site settings.

**Or GitHub Pages**, if your project is on GitHub: Settings → Pages → deploy from the branch and the `website` folder.

**The ISO files are too big for the website host.** Put them in a **GitHub Release**
(your repo → Releases → Draft a new release → drag the `.iso` and `.tar.zst` files in, up to 2 GB each).
Then copy each file's link into `downloads[].url` in `js/config.js`.

## 4. Turn on accounts and posts (Supabase, free)

### 4a. Make the database
1. Go to https://supabase.com, sign up, and click **New project**. Pick any name and a strong database password.
2. When it's ready, open **SQL Editor**, paste everything from `supabase-setup.sql`, and click **Run**.
3. Open **Project Settings → API** (or "API Keys") and copy:
   - the **Project URL** → `supabaseUrl` in `js/config.js`
   - the **anon / publishable** key → `supabaseAnonKey`.

   This key is meant to be public; the database rules in the SQL file keep things safe.
   **Never** put the `service_role` / secret key in the website.

### 4b. Tell Supabase where your website is
**Authentication → URL Configuration**:
- **Site URL**: your website address, e.g. `https://monolinux.netlify.app`
- **Redirect URLs**: add `https://monolinux.netlify.app/**` and `http://localhost:8000/**`

### 4c. Sign in with Discord
1. Go to https://discord.com/developers/applications → **New Application** → name it "MonoLinux".
2. **OAuth2** → **Redirects** → add the callback URL that Supabase shows under
   **Authentication → Sign In / Providers → Discord**. It looks like `https://xxxx.supabase.co/auth/v1/callback`.
3. Copy the **Client ID** and **Client Secret** (Reset Secret) from Discord into Supabase's Discord provider and turn it on.

### 4d. Sign in with Google
1. Go to https://console.cloud.google.com → make a project → **APIs & Services → OAuth consent screen**,
   choose **External**, and fill in the app name and your email.
2. **Credentials → Create credentials → OAuth client ID** → type **Web application**.
   Under **Authorized redirect URIs** add the same Supabase callback URL.
3. Copy the **Client ID** and **Client secret** into Supabase's Google provider and turn it on.

### 4e. Make yourself a moderator
Sign in on your website once. Then in Supabase's SQL Editor run this, with your email:

```sql
insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
```

Moderators get a **Delete** button on every post and comment.

## 5. Change things

- **Text and pages**: edit the `.html` files.
- **Colours**: the top of `css/style.css` has the colour list (`--pink`, `--cyan`, …).
- **Wiki**: each page is an `<article class="wiki-article" id="...">` in `wiki.html`, with a matching link in the sidebar.
- After changing files, drag the folder onto Netlify again (or push to GitHub).

## Good to know

- Anyone can post links. Posts show a warning that links go to other websites, and you can delete anything as a moderator.
- If people start posting spam, you can turn off new sign-ups for a while in Supabase → Authentication → Sign In / Providers.
- If you're under 18, ask a parent before putting your email into Supabase, Google Cloud and Netlify.
