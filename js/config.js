// MonoLinux website settings. Edit this file, not the pages.
window.MONO = {
  version: "0.2.3",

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
      file: "monolinux-0.2.3-aarch64.iso",
      arch: "aarch64 (ARM64)",
      boot: "UEFI",
      size: "213 MB",
      sha256: "22926608631bcd60a28e91186316055c0cb4ef2b584f5bacfd36da6a313a8887",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.3/monolinux-0.2.3-aarch64.iso",
    },
    {
      id: "x86_64",
      name: "MonoLinux for PC",
      icon: "💻",
      sub: "Intel and AMD PCs and laptops, Intel Chromebooks, VirtualBox, VMware",
      file: "monolinux-0.2.3-x86_64.iso",
      arch: "x86_64 (64-bit Intel/AMD)",
      boot: "UEFI and legacy BIOS",
      size: "862 MB",
      sha256: "ed9492eea5e1faabda91c14803a4b2e0bf4ef37504ee345761e52dcc1f453c01",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.3/monolinux-0.2.3-x86_64.iso",
    },
    {
      id: "unoq",
      name: "MonoLinux for Arduino UNO Q",
      icon: "🔌",
      sub: "Flash with arduino-flasher-cli",
      file: "monolinux-0.2.3-unoq.tar.zst",
      arch: "aarch64 (Qualcomm QRB2210)",
      boot: "Arduino's boot chain",
      size: "311 MB",
      sha256: "cfb39e2700bb3036ebdd75ff4d6ee1117051f6a2947e9b79c816b7d5a4f88ae7",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.3/monolinux-0.2.3-unoq.tar.zst",
      badge: "Experimental",
    },
  ],
};
