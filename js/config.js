// MonoLinux website settings. Edit this file, not the pages.
window.MONO = {
  version: "0.2.4",

  // Your Discord invite link, e.g. "https://discord.gg/abc123". Empty = button hidden.
  discord: "https://discord.gg/k3dn2nGU5s",

  // Where the source code lives (GitHub etc.). Empty = link hidden.
  source: "https://github.com/LeonMiszkurka/monolinux",

  // Community accounts and posts (Supabase, free). See website/SETUP-WEBSITE.md.
  // Leave empty and the community page runs in demo mode (posts only saved in your browser).
  supabaseUrl: "https://ztlyivwfkydzqqaoahxt.supabase.co",
  supabaseAnonKey: "sb_publishable__LgZ_-H2MnXKgOqNfKvqWA_O_w_IPVp",
  // Sign-in buttons to show. Add "google" once Google is set up in Supabase.
  providers: ["discord", "github", "gitlab"],
 

  // "Try MonoLinux" in the browser (try.html): where the VM files are online
  // (made with os/try/build-try.sh, in the monolinux-try repo). Empty = page says "not set up".
  tryUrl: "https://leonmiszkurka.github.io/monolinux-try/",

  // Downloads. url: where the file is hosted (e.g. a GitHub release). Empty = "coming soon".
  downloads: [
    {
      id: "aarch64",
      name: "MonoLinux for ARM",
      icon: "🍏",
      sub: "Apple Silicon Macs (in UTM), ARM PCs, ARM servers",
      file: "monolinux-0.2.4-aarch64.iso",
      arch: "aarch64 (ARM64)",
      boot: "UEFI",
      size: "213 MB",
      sha256: "46838ec8ae658c443b433a52256afb28fa86ef17b23f861bdf3dcb688dd789be",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.4/monolinux-0.2.4-aarch64.iso",
    },
    {
      id: "x86_64",
      name: "MonoLinux for PC",
      icon: "💻",
      sub: "Intel and AMD PCs and laptops, Intel Chromebooks, VirtualBox, VMware",
      file: "monolinux-0.2.4-x86_64.iso",
      arch: "x86_64 (64-bit Intel/AMD)",
      boot: "UEFI and legacy BIOS",
      size: "862 MB",
      sha256: "7ce7a71f89efd9c598aab6fa3140f11e9b03525ac6f77c7b94c53542472ed8b9",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.4/monolinux-0.2.4-x86_64.iso",
    },
    {
      id: "unoq",
      name: "MonoLinux for Arduino UNO Q",
      icon: "🔌",
      sub: "Flash with arduino-flasher-cli",
      file: "monolinux-0.2.4-unoq.tar.zst",
      arch: "aarch64 (Qualcomm QRB2210)",
      boot: "Arduino's boot chain",
      size: "310 MB",
      sha256: "7637553dc80c48fdc1846d78f7b0fefd59a47e4ad236a1f4884f6bcdba3fe40e",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.4/monolinux-0.2.4-unoq.tar.zst",
      badge: "Experimental",
    },
  ],
};
