// Highlights the sidebar link for the section you're reading (install guide).
(function () {
  const links = [...document.querySelectorAll(".sidebar a[href^='#']")];
  const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  if (!targets.length) return;
  function update() {
    let current = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top < 240) current = t;
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current.id));
  }
  addEventListener("scroll", update, { passive: true });
  update();
})();
