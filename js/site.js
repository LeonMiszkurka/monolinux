// MonoLinux website: shared header/footer, copy buttons, tabs, small helpers.
(function () {
  const M = window.MONO || {};
  const page = document.body.dataset.page || "";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const discordIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18.2 18.2 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2a12.7 12.7 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>';

  const links = [
    ["index", "index.html", "Home"],
    ["download", "download.html", "Download"],
    ["try", "try.html", "Try it"],
    ["install", "install.html", "Install"],
    ["wiki", "wiki.html", "Wiki"],
    ["community", "community.html", "Community"],
  ];

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="MonoLinux home">
          <img src="assets/logo.svg" alt="" width="34" height="34">
          <span>MonoLinux</span>
          <span class="ver">v${esc(M.version)}</span>
        </a>
        <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
        <nav class="nav" aria-label="Main">
          ${links
            .map(([id, href, label]) => `<a href="${href}"${(page === id || (id === "community" && page === "post")) ? ' class="active" aria-current="page"' : ""}>${label}</a>`)
            .join("")}
          ${M.discord ? `<a class="btn btn-sm btn-discord" href="${esc(M.discord)}" target="_blank" rel="noopener">${discordIcon} Discord</a>` : ""}
          <a class="btn btn-sm btn-primary" href="download.html">Get MonoLinux</a>
        </nav>
      </div>`;
    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.textContent = open ? "✕" : "☰";
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="wrap">
        <div class="cols">
          <div>
            <a class="brand" href="index.html"><img src="assets/logo.svg" alt="" width="30" height="30"><span>MonoLinux</span></a>
            <p>A simple, friendly Linux built on Alpine. Small enough to understand, fun enough to keep using.</p>
          </div>
          <div><h5>Get it</h5><a href="download.html">Download</a><a href="install.html">Install guide</a><a href="install.html#unoq">Arduino UNO Q</a></div>
          <div><h5>Learn</h5><a href="wiki.html">Wiki</a><a href="wiki.html#commands">Commands</a><a href="wiki.html#troubleshooting">Troubleshooting</a></div>
          <div><h5>Community</h5><a href="community.html">Posts</a><a href="community.html#new">Share something</a>${M.discord ? `<a href="${esc(M.discord)}" target="_blank" rel="noopener">Discord</a>` : ""}${M.source ? `<a href="${esc(M.source)}" target="_blank" rel="noopener">Source code</a>` : ""}</div>
        </div>
        <div class="bottom">
          <span>© ${new Date().getFullYear()} MonoLinux. Built on <a href="https://alpinelinux.org" target="_blank" rel="noopener" style="display:inline">Alpine Linux</a>.</span>
          <span>MonoLinux is a hobby project and is not affiliated with Alpine Linux, Arduino or Valve.</span>
        </div>
      </div>`;
  }

  // code blocks: <div class="code"><pre>...</pre></div> get a copy button
  function addCopy(root) {
    root.querySelectorAll(".code").forEach((box) => {
      if (box.querySelector(".copy")) return;
      const btn = document.createElement("button");
      btn.className = "copy";
      btn.type = "button";
      btn.textContent = "Copy";
      btn.addEventListener("click", async () => {
        const pre = box.querySelector("pre").cloneNode(true);
        pre.querySelectorAll(".p, .c").forEach((n) => n.remove()); // skip prompts and comments
        const text = pre.textContent.replace(/^\s*\n/gm, "").trim();
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied!";
          btn.classList.add("done");
          setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1500);
        } catch {
          btn.textContent = "Select & copy";
        }
      });
      box.appendChild(btn);
    });
  }
  addCopy(document);

  // tabs: <div data-tabs> with .tab[data-tab=x] and .tab-panel[data-panel=x]
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = group.querySelectorAll(".tab");
    const show = (id) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === id;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on);
      });
      group.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === id));
    };
    tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
    if (tabs[0]) show(tabs[0].dataset.tab);
  });

  // fade sections in as they scroll into view
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 })
    : null;
  document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  let toastTimer;
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // Small, safe markdown for community posts: everything is escaped first,
  // then a few patterns are turned into tags. Links must be http(s).
  function markdown(src) {
    const blocks = [];
    let s = esc(String(src || "").replace(/\r\n?/g, "\n"));
    s = s.replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => { blocks.push(code.replace(/\n$/, "")); return `\u0000${blocks.length - 1}\u0000`; });
    const inline = (t) =>
      t
        .replace(/`([^`\n]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
        .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
        .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow ugc">$1</a>')
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener nofollow ugc">$2</a>');
    const out = [];
    let list = null;
    const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } };
    let para = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join("<br>"))}</p>`); para = []; } };
    for (const line of s.split("\n")) {
      let m;
      if (/^\u0000\d+\u0000$/.test(line.trim())) { flushPara(); flushList(); out.push(line.trim()); continue; }
      if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flushPara(); flushList(); const n = m[1].length + 2; out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
      if ((m = line.match(/^\s*[-*]\s+(.*)$/))) { flushPara(); if (!list || list.tag !== "ul") { flushList(); list = { tag: "ul", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (!list || list.tag !== "ol") { flushList(); list = { tag: "ol", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = line.match(/^&gt;\s?(.*)$/))) { flushPara(); flushList(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); continue; }
      if (!line.trim()) { flushPara(); flushList(); continue; }
      flushList();
      para.push(line);
    }
    flushPara(); flushList();
    return out.join("\n").replace(/\u0000(\d+)\u0000/g, (_, i) => `<pre><code>${blocks[+i]}</code></pre>`);
  }

  function timeAgo(date) {
    const s = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [u, n] of units) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 ? "s" : ""} ago`; }
    return "just now";
  }

  window.Mono = { esc, toast, markdown, timeAgo, addCopy, discordIcon };
})();
