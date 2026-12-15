// MonoLinux website settings. Edit this file, not the pages.
window.MONO = {
  version: "0.2.1",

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
      file: "monolinux-0.2.1-aarch64.iso",
      arch: "aarch64 (ARM64)",
      boot: "UEFI",
      size: "213 MB",
      sha256: "be19d01bc742172fe24d623e42545279515dc784a811b0d544ddeb2c8d15281f",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.1/monolinux-0.2.1-aarch64.iso",
    },
    {
      id: "x86_64",
      name: "MonoLinux for PC",
      icon: "💻",
      sub: "Intel and AMD PCs and laptops, Intel Chromebooks, VirtualBox, VMware",
      file: "monolinux-0.2.1-x86_64.iso",
      arch: "x86_64 (64-bit Intel/AMD)",
      boot: "UEFI and legacy BIOS",
      size: "862 MB",
      sha256: "cc2cb56543b8d82689d110a98cc11b947a9a64699ba683741b99db2f334f49f2",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.1/monolinux-0.2.1-x86_64.iso",
    },
    {
      id: "unoq",
      name: "MonoLinux for Arduino UNO Q",
      icon: "🔌",
      sub: "Flash with arduino-flasher-cli",
      file: "monolinux-0.2.1-unoq.tar.zst",
      arch: "aarch64 (Qualcomm QRB2210)",
      boot: "Arduino's boot chain",
      size: "311 MB",
      sha256: "e06855718b972943f8780b14459acde8c82e68cbadac8d2b4773ae2792a04327",
      url: "https://github.com/LeonMiszkurka/monolinux/releases/download/v0.2.1/monolinux-0.2.1-unoq.tar.zst",
      badge: "Experimental",
    },
  ],
};
