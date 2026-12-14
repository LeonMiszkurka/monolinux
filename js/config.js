// MonoLinux website settings. Edit this file, not the pages.
window.MONO = {
  version: "0.2",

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
 

  // Downloads. url: where the file is hosted (e.g. a GitHub release). Empty = "coming soon".
  downloads: [
    {
      id: "aarch64",
      name: "MonoLinux for ARM",
      icon: "🍏",
      sub: "Apple Silicon Macs (in UTM), ARM PCs, ARM servers",
      file: "monolinux-0.2-aarch64.iso",
      arch: "aarch64 (ARM64)",
      boot: "UEFI",
      size: "213 MB",
      sha256: "",
      url: "",
    },
    {
      id: "x86_64",
      name: "MonoLinux for PC",
      icon: "💻",
      sub: "Intel and AMD computers, VirtualBox, VMware",
      file: "monolinux-0.2-x86_64.iso",
      arch: "x86_64 (64-bit Intel/AMD)",
      boot: "UEFI and legacy BIOS",
      size: "about 220 MB",
      sha256: "",
      url: "",
    },
    {
      id: "unoq",
      name: "MonoLinux for Arduino UNO Q",
      icon: "🔌",
      sub: "Flash with arduino-flasher-cli",
      file: "monolinux-0.2-unoq.tar.zst",
      arch: "aarch64 (Qualcomm QRB2210)",
      boot: "Arduino's boot chain",
      size: "310 MB",
      sha256: "",
      url: "",
      badge: "Experimental",
    },
  ],
};
