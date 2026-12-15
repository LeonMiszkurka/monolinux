// Try MonoLinux: runs the 32-bit MonoLinux in the browser with v86 (an x86 PC emulator).
// The VM's files come from MONO.tryUrl (built by os/try/build-try.sh); add ?base=URL to test another copy.
// The page talks to the VM over its serial port: see os/try/overlay/usr/local/sbin/mono-try-agent.
(function () {
  const M = window.MONO || {};
  const params = new URLSearchParams(location.search);
  let base = params.get("base") || M.tryUrl || "";
  if (base && !base.endsWith("/")) base += "/";
  const DEBUG = params.has("debug");

  const $ = (id) => document.getElementById(id);
  const shell = $("try-shell");
  if (!shell) return;
  const statusEl = $("try-status"), dot = $("try-dot");
  const progress = $("try-progress"), fill = $("try-progress-fill");
  const btnSave = $("try-save"), btnFull = $("try-full"), btnRestart = $("try-restart");
  const loadInput = $("try-load"), startBox = $("try-start"), btnGo = $("try-go");
  const screen = $("try-screen");

  let emu = null;
  let agentReady = false;
  let pendingSave = null;   // a save file to load as soon as the VM is ready
  let line = "";
  let saveLines = null;

  function status(text, state) {
    statusEl.textContent = text;
    dot.className = "try-dot" + (state ? " " + state : "");
  }

  if (!base) {
    status("Try MonoLinux isn't set up on this site yet.", "err");
    btnGo.disabled = true;
    return;
  }

  // Size note, from the build's info.json
  fetch(base + "info.json").then((r) => r.json()).then((info) => {
    $("try-size").textContent = `MonoLinux ${info.version}. Downloads about 15 MB to start, more when you open apps. ` +
      "Works best in Chrome, Edge or Firefox on a computer.";
  }).catch(() => {});

  // The VM reaches the package repo on this site through v86's "fetch" network:
  // http://HOST/... inside the VM becomes a normal (https) download here.
  function repoUrl() {
    const u = new URL(base + "apk", location.href);
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") {
      return `http://${u.port || 80}.external${u.pathname}`;   // local testing
    }
    return `http://${u.host}${u.pathname}`;
  }

  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }

  function send(text) { if (emu) emu.serial0_send(text + "\n"); }

  async function start() {
    btnGo.disabled = true;
    status("Downloading the emulator…", "busy");
    try {
      if (!window.V86) await loadScript(base + "v86/libv86.js");
    } catch (e) {
      status(e.message, "err"); btnGo.disabled = false; return;
    }
    startBox.hidden = true;
    let cmdline = "rw root=host9p rootfstype=9p rootflags=trans=virtio,cache=loose,msize=262144 " +
      "modules=virtio_pci tsc=reliable mitigations=off random.trust_cpu=on quiet loglevel=3";
    if (DEBUG) cmdline += " console=ttyS0";
    cmdline += " console=tty1";

    emu = new window.V86({
      wasm_path: base + "v86/v86.wasm",
      memory_size: 768 * 1024 * 1024,
      vga_memory_size: 16 * 1024 * 1024,
      screen_container: screen,
      bios: { url: base + "v86/seabios.bin" },
      vga_bios: { url: base + "v86/vgabios.bin" },
      filesystem: { baseurl: base + "fs/", basefs: base + "fs.json" },
      bzimage_initrd_from_filesystem: true,
      cmdline,
      net_device: { type: "virtio", relay_url: "fetch" },
      autostart: true,
    });

    let lastName = "";
    emu.add_listener("download-progress", (e) => {
      if (!e.lengthComputable || !e.total) return;
      progress.hidden = false;
      fill.style.width = Math.min(100, (100 * e.loaded) / e.total) + "%";
      if (e.file_name !== lastName && !agentReady) {
        lastName = e.file_name;
        status("Downloading…", "busy");
      }
      if (e.loaded >= e.total) setTimeout(() => { progress.hidden = true; }, 300);
    });
    emu.add_listener("emulator-started", () => {
      status("Starting MonoLinux…", "busy");
      btnFull.disabled = false; btnRestart.disabled = false;
    });
    emu.add_listener("serial0-output-byte", (b) => {
      const c = String.fromCharCode(b);
      if (c === "\n") { onLine(line.replace(/\r$/, "")); line = ""; }
      else if (line.length < 8192) line += c;
    });
  }

  function onLine(l) {
    if (DEBUG) console.log("[serial]", l);
    if (saveLines && /^[A-Za-z0-9+/=]+$/.test(l)) { saveLines.push(l); return; }
    if (!l.startsWith("@MONO ")) return;
    const [cmd, ...rest] = l.slice(6).split(" ");
    const arg = rest.join(" ");
    switch (cmd) {
      case "ready":
        agentReady = true;
        send("MONO repo " + repoUrl());
        btnSave.disabled = false;
        status("Running", "ok");
        if (pendingSave) { const s = pendingSave; pendingSave = null; sendSave(s); }
        break;
      case "save-begin": saveLines = []; status("Saving…", "busy"); break;
      case "save-end": finishSave(); break;
      case "save-failed": saveLines = null; status("Saving didn't work, try again.", "err"); break;
      case "load-started": status(`Loading your save (${arg} edition)…`, "busy"); break;
      case "log": if (arg.trim()) status(arg.trim().slice(0, 90), "busy"); break;
      case "load-done": status("Save loaded! Pick an edition (or type exit to get back to the menu).", "ok"); break;
      case "load-failed": status("That save file could not be loaded.", "err"); break;
    }
  }

  function finishSave() {
    const b64 = saveLines.join("");
    saveLines = null;
    try {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const text = new TextDecoder().decode(bytes);
      JSON.parse(text);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      a.download = `monolinux-save-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      status("Save downloaded.", "ok");
    } catch (e) {
      status("Saving didn't work, try again.", "err");
    }
  }

  function sendSave(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    send("MONO load-begin");
    for (let i = 0; i < b64.length; i += 512) send("MONO data " + b64.slice(i, i + 512));
    send("MONO load-end");
    status("Loading your save…", "busy");
  }

  btnGo.addEventListener("click", start);

  btnSave.addEventListener("click", () => {
    if (!agentReady) return;
    send("MONO save");
  });

  loadInput.addEventListener("change", async () => {
    const f = loadInput.files[0];
    loadInput.value = "";
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { status("That file is too big to be a MonoLinux save.", "err"); return; }
    const text = await f.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (!data || data.format !== "monolinux-save") { status("That isn't a MonoLinux save file.", "err"); return; }
    if (agentReady) sendSave(text);
    else {
      pendingSave = text;
      status(`Save ready (${data.edition || "console"} edition), it loads when MonoLinux has started.`, "busy");
      if (!emu) start();
    }
  });

  btnFull.addEventListener("click", () => {
    const el = shell.querySelector(".try-screen-wrap");
    (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  });

  btnRestart.addEventListener("click", () => {
    if (!emu) return;
    if (!confirm("Restart MonoLinux? Anything you didn't save is lost.")) return;
    agentReady = false; btnSave.disabled = true;
    status("Restarting…", "busy");
    emu.restart();
  });

  // Clicking the desktop captures the mouse (Esc gives it back).
  screen.addEventListener("click", () => {
    const canvas = screen.querySelector("canvas");
    if (emu && canvas && canvas.style.display !== "none") emu.lock_mouse();
  });

  window.addEventListener("beforeunload", (e) => {
    if (emu && agentReady) { e.preventDefault(); e.returnValue = ""; }
  });
})();
