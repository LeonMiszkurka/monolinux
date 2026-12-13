// MonoLinux community: posts (mods, apps, help, guides) and comments.
// Uses Supabase when js/config.js has its keys, otherwise a demo that saves to this browser only.
(function () {
  const { esc, toast, markdown, timeAgo } = window.Mono;
  const cfg = window.MONO || {};

  const CATS = {
    mod: { label: "Mods & spins", one: "Mod", icon: "🎨", hint: "A customised or remixed MonoLinux" },
    app: { label: "Apps", one: "App", icon: "📦", hint: "Something you made that runs on MonoLinux" },
    guide: { label: "Guides", one: "Guide", icon: "📘", hint: "How to do something" },
    help: { label: "Help", one: "Help", icon: "🆘", hint: "Ask a question or report a problem" },
  };

  // ---------------- backends ----------------

  function supabaseBackend() {
    const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const fields = "id,created_at,category,title,summary,link,author_id,author_name,author_avatar,comment_count";
    const toUser = (u) => u && {
      id: u.id,
      name: u.user_metadata?.full_name || u.user_metadata?.name || u.user_metadata?.user_name || "MonoLinux user",
      avatar: u.user_metadata?.avatar_url || "",
    };
    const check = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    let adminCache;
    return {
      demo: false,
      async user() { const { data } = await sb.auth.getSession(); return toUser(data.session?.user); },
      onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => { adminCache = undefined; cb(toUser(s?.user)); }); },
      async isAdmin() {
        if (adminCache === undefined) { const { data } = await sb.rpc("is_admin"); adminCache = !!data; }
        return adminCache;
      },
      async signIn(provider) {
        const back = location.href.split("#")[0];
        check(await sb.auth.signInWithOAuth({ provider, options: { redirectTo: back } }));
      },
      async signOut() { await sb.auth.signOut(); },
      async listPosts() { return check(await sb.from("posts").select(fields).order("created_at", { ascending: false }).limit(300)); },
      async getPost(id) { return check(await sb.from("posts").select(fields + ",body").eq("id", id).maybeSingle()); },
      async createPost(p) { return check(await sb.from("posts").insert(p).select("id").single()).id; },
      async deletePost(id) { check(await sb.from("posts").delete().eq("id", id)); },
      async listComments(postId) { return check(await sb.from("comments").select("*").eq("post_id", postId).order("created_at")); },
      async addComment(postId, body) { check(await sb.from("comments").insert({ post_id: postId, body })); },
      async deleteComment(id) { check(await sb.from("comments").delete().eq("id", id)); },
    };
  }

  function demoBackend() {
    const KEY = "mono-demo-community", UKEY = "mono-demo-user";
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { posts: [], comments: [] }; } catch { return { posts: [], comments: [] }; } };
    const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
    const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
    let listeners = [];
    const me = () => { try { return JSON.parse(localStorage.getItem(UKEY)); } catch { return null; } };
    return {
      demo: true,
      async user() { return me(); },
      onAuth(cb) { listeners.push(cb); },
      async isAdmin() { return false; },
      async signIn(provider) {
        const u = { id: "demo-user", name: `You (demo, ${providerName(provider)})`, avatar: "" };
        localStorage.setItem(UKEY, JSON.stringify(u));
        listeners.forEach((cb) => cb(u));
      },
      async signOut() { localStorage.removeItem(UKEY); listeners.forEach((cb) => cb(null)); },
      async listPosts() {
        const d = load();
        return d.posts
          .map((p) => ({ ...p, comment_count: d.comments.filter((c) => c.post_id === p.id).length }))
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
      },
      async getPost(id) { return (await this.listPosts()).find((p) => p.id === id) || null; },
      async createPost(p) {
        const u = me(); if (!u) throw new Error("Sign in first");
        const d = load(); const id = uid();
        d.posts.push({ ...p, id, created_at: new Date().toISOString(), author_id: u.id, author_name: u.name, author_avatar: "" });
        save(d); return id;
      },
      async deletePost(id) { const d = load(); d.posts = d.posts.filter((p) => p.id !== id); d.comments = d.comments.filter((c) => c.post_id !== id); save(d); },
      async listComments(postId) { return load().comments.filter((c) => c.post_id === postId).sort((a, b) => a.created_at.localeCompare(b.created_at)); },
      async addComment(postId, body) {
        const u = me(); if (!u) throw new Error("Sign in first");
        const d = load();
        d.comments.push({ id: uid(), post_id: postId, body, created_at: new Date().toISOString(), author_id: u.id, author_name: u.name, author_avatar: "" });
        save(d);
      },
      async deleteComment(id) { const d = load(); d.comments = d.comments.filter((c) => c.id !== id); save(d); },
    };
  }

  const api = cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase ? supabaseBackend() : demoBackend();

  // ---------------- shared UI ----------------

  const avatar = (name, url, big) => {
    const cls = "avatar" + (big ? " avatar-lg" : "");
    if (url && /^https:\/\//.test(url)) return `<img class="${cls}" src="${esc(url)}" alt="" referrerpolicy="no-referrer">`;
    return `<span class="${cls}" aria-hidden="true">${esc((name || "?").trim().charAt(0).toUpperCase())}</span>`;
  };
  const safeLink = (u) => (/^https?:\/\//i.test(u || "") ? u : "");

  const googleIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"/></svg>';

  // Supabase provider id -> button name. Anything not listed just gets its id with a capital letter.
  const PROVIDER_NAMES = {
    discord: "Discord", google: "Google", github: "GitHub", gitlab: "GitLab", bitbucket: "Bitbucket",
    apple: "Apple", azure: "Microsoft", twitch: "Twitch", twitter: "X (Twitter)", x: "X (Twitter)",
    facebook: "Facebook", spotify: "Spotify", slack_oidc: "Slack", linkedin_oidc: "LinkedIn",
    notion: "Notion", figma: "Figma", zoom: "Zoom", kakao: "Kakao",
  };
  const providerName = (id) => PROVIDER_NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1);
  function providerButtons() {
    const list = (window.MONO.providers && window.MONO.providers.length) ? window.MONO.providers : ["discord"];
    return list.map((raw) => {
      const id = String(raw).toLowerCase().replace(/[^a-z0-9_]/g, "");
      const icon = id === "discord" ? window.Mono.discordIcon : id === "google" ? googleIcon : "";
      return `<button class="btn btn-${id}" data-provider="${id}">${icon} Continue with ${esc(providerName(id))}</button>`;
    }).join("\n          ");
  }

  function signInModal() {
    let back = document.getElementById("signin");
    if (!back) {
      back = document.createElement("div");
      back.id = "signin";
      back.className = "modal-back";
      back.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="signin-title">
          <img src="assets/logo.svg" alt="" width="54" height="54" style="margin:0 auto 14px">
          <h3 id="signin-title">Sign in to MonoLinux</h3>
          <p>Post your mods, apps and guides, or ask for help.</p>
          ${providerButtons()}
          <button class="btn" data-close>Cancel</button>
          <p class="small">${api.demo ? "Demo mode: nothing leaves your browser." : "We only get your name and profile picture."}</p>
        </div>`;
      document.body.appendChild(back);
      back.addEventListener("click", async (e) => {
        if (e.target === back || e.target.closest("[data-close]")) return back.classList.remove("open");
        const b = e.target.closest("[data-provider]");
        if (!b) return;
        try { await api.signIn(b.dataset.provider); back.classList.remove("open"); } catch (err) { toast(err.message); }
      });
      addEventListener("keydown", (e) => { if (e.key === "Escape") back.classList.remove("open"); });
    }
    back.classList.add("open");
    back.querySelector("[data-provider]").focus();
  }

  function renderUserbox(el, user) {
    el.innerHTML = user
      ? `<div class="userbox">${avatar(user.name, user.avatar)}<span class="name">${esc(user.name)}</span><button class="btn btn-sm" id="signout">Sign out</button></div>`
      : `<button class="btn btn-sm btn-primary" id="signin-btn">Sign in</button>`;
    el.querySelector("#signout")?.addEventListener("click", () => api.signOut());
    el.querySelector("#signin-btn")?.addEventListener("click", signInModal);
  }

  function demoNotice(el) {
    if (api.demo && el) {
      el.innerHTML = `<div class="notice"><strong>Demo mode.</strong> Accounts aren't connected yet, so sign-in is pretend and posts are only saved in this browser. The site owner can connect it with Supabase (see <code>SETUP-WEBSITE.md</code>).</div>`;
    }
  }

  // ---------------- list page ----------------

  async function listPage() {
    const listEl = document.getElementById("posts");
    const userEl = document.getElementById("userbox");
    const searchEl = document.getElementById("search");
    const chipsEl = document.getElementById("chips");
    const formWrap = document.getElementById("new");
    const form = document.getElementById("post-form");
    demoNotice(document.getElementById("demo"));

    let user = await api.user();
    let posts = [];
    let cat = new URLSearchParams(location.search).get("c") || "all";

    chipsEl.innerHTML = [["all", "All", "✨"], ...Object.entries(CATS).map(([k, v]) => [k, v.label, v.icon])]
      .map(([k, label, icon]) => `<button class="chip" data-cat="${k}">${icon} ${esc(label)}</button>`).join("");
    form.elements.category.innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v.icon} ${esc(v.one)}: ${esc(v.hint)}</option>`).join("");

    function draw() {
      chipsEl.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.cat === cat));
      const q = searchEl.value.trim().toLowerCase();
      const shown = posts.filter((p) => (cat === "all" || p.category === cat) &&
        (!q || (p.title + " " + (p.summary || "") + " " + p.author_name).toLowerCase().includes(q)));
      if (!shown.length) {
        listEl.innerHTML = `<div class="empty"><div class="big">${posts.length ? "🔍" : "🌱"}</div>
          <h3>${posts.length ? "Nothing matches that" : "No posts yet"}</h3>
          <p>${posts.length ? "Try another word or category." : "Be the first to share something!"}</p></div>`;
        return;
      }
      listEl.innerHTML = shown.map((p) => {
        const c = CATS[p.category] || CATS.guide;
        return `<a class="card post-card" href="post.html?id=${encodeURIComponent(p.id)}">
          <div class="cat-icon cat-${esc(p.category)}" aria-hidden="true">${c.icon}</div>
          <div>
            <h3>${esc(p.title)}</h3>
            ${p.summary ? `<p class="muted">${esc(p.summary)}</p>` : ""}
            <div class="post-meta">
              <span class="badge">${esc(c.one)}</span>
              ${avatar(p.author_name, p.author_avatar)}<span>${esc(p.author_name)}</span>
              <span>· ${timeAgo(p.created_at)}</span>
              <span>· 💬 ${p.comment_count || 0}</span>
              ${safeLink(p.link) ? "<span>· 🔗 has a link</span>" : ""}
            </div>
          </div></a>`;
      }).join("");
    }

    async function load() {
      listEl.innerHTML = `<div class="empty"><p>Loading posts…</p></div>`;
      try { posts = await api.listPosts(); draw(); }
      catch (e) { listEl.innerHTML = `<div class="empty"><div class="big">⚠️</div><h3>Couldn't load posts</h3><p>${esc(e.message)}</p></div>`; }
    }

    function openForm() {
      if (!user) return signInModal();
      formWrap.hidden = false;
      formWrap.scrollIntoView({ behavior: "smooth", block: "start" });
      form.elements.title.focus();
    }

    renderUserbox(userEl, user);
    api.onAuth((u) => { user = u; renderUserbox(userEl, u); });
    chipsEl.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) { cat = c.dataset.cat; draw(); } });
    searchEl.addEventListener("input", draw);
    document.getElementById("new-post").addEventListener("click", openForm);
    document.getElementById("cancel-post").addEventListener("click", () => { formWrap.hidden = true; location.hash = ""; });

    const preview = document.getElementById("preview");
    document.getElementById("preview-btn").addEventListener("click", (e) => {
      const on = preview.hidden;
      preview.hidden = !on;
      form.elements.body.hidden = on;
      e.target.textContent = on ? "Edit" : "Preview";
      if (on) preview.innerHTML = markdown(form.elements.body.value) || '<p class="muted">Nothing to preview yet.</p>';
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!user) return signInModal();
      const p = {
        category: form.elements.category.value,
        title: form.elements.title.value.trim(),
        summary: form.elements.summary.value.trim(),
        link: form.elements.link.value.trim() || null,
        body: form.elements.body.value.trim(),
      };
      if (p.title.length < 3) return toast("Give your post a title (at least 3 letters).");
      if (p.link && !safeLink(p.link)) return toast("Links must start with http:// or https://");
      const btn = form.querySelector("[type=submit]");
      btn.disabled = true;
      try {
        const id = await api.createPost(p);
        location.href = "post.html?id=" + encodeURIComponent(id);
      } catch (err) { toast("Couldn't publish: " + err.message); btn.disabled = false; }
    });

    if (location.hash === "#new") openForm();
    await load();
  }

  // ---------------- single post page ----------------

  async function postPage() {
    const id = new URLSearchParams(location.search).get("id");
    const el = document.getElementById("post");
    const userEl = document.getElementById("userbox");
    demoNotice(document.getElementById("demo"));
    let user = await api.user();
    renderUserbox(userEl, user);

    const notFound = (msg) => { el.innerHTML = `<div class="empty"><div class="big">🕳️</div><h3>${esc(msg)}</h3><p><a href="community.html">Back to the community</a></p></div>`; };
    if (!id) return notFound("That post doesn't exist");

    let post;
    try { post = await api.getPost(id); } catch (e) { return notFound("Couldn't load this post: " + e.message); }
    if (!post) return notFound("That post doesn't exist (or was deleted)");

    const c = CATS[post.category] || CATS.guide;
    document.title = post.title + " · MonoLinux Community";

    async function draw() {
      const admin = user ? await api.isAdmin() : false;
      const mine = user && (user.id === post.author_id || admin);
      el.innerHTML = `
        <p class="crumbs"><a href="community.html">Community</a> / <a href="community.html?c=${esc(post.category)}">${esc(c.label)}</a></p>
        <div class="post-head">
          <div class="cat-icon cat-${esc(post.category)}" aria-hidden="true">${c.icon}</div>
          <div>
            <h1 style="margin:0 0 8px">${esc(post.title)}</h1>
            <div class="post-meta" style="margin:0">
              <span class="badge">${esc(c.one)}</span>
              ${avatar(post.author_name, post.author_avatar)}<b style="color:var(--text)">${esc(post.author_name)}</b>
              <span>· ${timeAgo(post.created_at)}</span>
            </div>
          </div>
        </div>
        ${post.summary ? `<p class="lead" style="margin-top:22px">${esc(post.summary)}</p>` : ""}
        <div class="post-actions">
          ${safeLink(post.link) ? `<a class="btn btn-primary" href="${esc(post.link)}" target="_blank" rel="noopener nofollow ugc">${post.category === "help" ? "Open link" : "Get it"} ↗</a>` : ""}
          <button class="btn" id="share">Copy link</button>
          ${mine ? `<button class="btn btn-danger" id="del-post">Delete post</button>` : ""}
        </div>
        ${safeLink(post.link) ? `<p class="muted" style="font-size:.85rem;margin-top:-8px">Links go to other websites. Only download things you trust.</p>` : ""}
        <div class="post-body">${markdown(post.body) || ""}</div>
        <hr>
        <h2 id="comments">${post.category === "help" ? "Answers" : "Comments"}</h2>
        <div id="comment-list"><p class="muted">Loading…</p></div>
        <div id="comment-box" style="margin-top:20px"></div>`;

      el.querySelector("#share").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(location.href); toast("Link copied!"); } catch { toast(location.href); }
      });
      el.querySelector("#del-post")?.addEventListener("click", async () => {
        if (!confirm("Delete this post for everyone? This can't be undone.")) return;
        try { await api.deletePost(post.id); location.href = "community.html"; } catch (e) { toast(e.message); }
      });
      await drawComments(admin);
    }

    async function drawComments(admin) {
      const list = el.querySelector("#comment-list");
      const box = el.querySelector("#comment-box");
      try {
        const comments = await api.listComments(post.id);
        list.innerHTML = comments.length
          ? comments.map((cm) => `
            <div class="comment">
              ${avatar(cm.author_name, cm.author_avatar)}
              <div>
                <div class="who"><b>${esc(cm.author_name)}</b> · ${timeAgo(cm.created_at)}
                  ${user && (user.id === cm.author_id || admin) ? `· <a href="#" data-del="${esc(cm.id)}">delete</a>` : ""}</div>
                <div class="post-body">${markdown(cm.body)}</div>
              </div>
            </div>`).join("")
          : `<p class="muted">${post.category === "help" ? "No answers yet. Know how to help?" : "No comments yet."}</p>`;
        list.querySelectorAll("[data-del]").forEach((a) => a.addEventListener("click", async (e) => {
          e.preventDefault();
          if (!confirm("Delete this comment?")) return;
          try { await api.deleteComment(a.dataset.del); drawComments(admin); } catch (err) { toast(err.message); }
        }));
      } catch (e) { list.innerHTML = `<p class="muted">Couldn't load comments: ${esc(e.message)}</p>`; }

      if (!user) {
        box.innerHTML = `<button class="btn" id="c-signin">Sign in to ${post.category === "help" ? "answer" : "comment"}</button>`;
        box.querySelector("#c-signin").addEventListener("click", signInModal);
        return;
      }
      box.innerHTML = `
        <form id="c-form">
          <textarea name="body" maxlength="5000" placeholder="Write a ${post.category === "help" ? "helpful answer" : "comment"}… (markdown works)" style="min-height:110px" required></textarea>
          <div style="margin-top:10px"><button class="btn btn-primary" type="submit">Post</button></div>
        </form>`;
      box.querySelector("#c-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = e.target.body.value.trim();
        if (!body) return;
        e.target.querySelector("button").disabled = true;
        try { await api.addComment(post.id, body); await drawComments(admin); } catch (err) { toast("Couldn't post: " + err.message); e.target.querySelector("button").disabled = false; }
      });
    }

    api.onAuth((u) => { user = u; renderUserbox(userEl, u); draw(); });
    await draw();
  }

  const page = document.body.dataset.page;
  if (page === "community") listPage();
  if (page === "post") postPage();
})();
