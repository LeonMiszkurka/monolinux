#!/bin/sh
# mono-chromebook-audio - makes sound work on Intel Chromebooks running MonoLinux.
#
#   doas mono-chromebook-audio
#
# Chromebooks wire their speakers and headphone jack differently from normal laptops, so
# Linux needs extra pieces. This does what the chromebook-linux-audio project
# (github.com/WeirdTreeThing/chromebook-linux-audio) does for Intel SOF Chromebooks:
#   - installs Sound Open Firmware and ALSA's device configs
#   - links the Raptor Lake (rpl) topology names to their Alder Lake (adl) files (same files)
#   - installs the Chromebook speaker/headphone configs (UCM) from alsa-ucm-conf-cros
#   - tells the driver about the 4 built-in microphones (Alder/Raptor Lake)
#   - adds WirePlumber settings that stop crackling and hide "Pro Audio"
# Run it again after updating MonoLinux (an alsa-ucm-conf update can replace the configs).

set -e
[ "$(id -u)" = 0 ] || { echo "Run it as root:  doas mono-chromebook-audio"; exit 1; }

say() { printf '\033[1;35m==>\033[0m %s\n' "$*"; }

vendor=$(cat /sys/class/dmi/id/sys_vendor 2>/dev/null || true)
model=$(cat /sys/class/dmi/id/product_name 2>/dev/null || true)
case "$vendor" in
    Google*) say "Chromebook found: $model" ;;
    *) echo "This doesn't look like a Chromebook (vendor: ${vendor:-unknown}). Stopping."; exit 1 ;;
esac

say "Installing sound firmware and configs"
apk add --quiet sof-firmware alsa-ucm-conf git

TPLG=/lib/firmware/intel/sof-tplg
if [ -d "$TPLG" ]; then
    say "Linking Raptor Lake topology files"
    for f in "$TPLG"/sof-adl-*.tplg; do
        [ -e "$f" ] || continue
        rpl="$TPLG/sof-rpl-${f#"$TPLG"/sof-adl-}"
        [ -e "$rpl" ] || ln -s "$(basename "$f")" "$rpl"
    done
fi

say "Installing Chromebook speaker and headphone configs"
tmp=$(mktemp -d)
git clone --quiet --depth 1 https://github.com/WeirdTreeThing/alsa-ucm-conf-cros "$tmp/ucm"
cp -r "$tmp/ucm/ucm2/"* /usr/share/alsa/ucm2/
cp -r "$tmp/ucm/overrides/"* /usr/share/alsa/ucm2/conf.d/
rm -rf "$tmp"

mkdir -p /etc/modprobe.d
if dmesg 2>/dev/null | grep -q -E 'sof-(adl|rpl)|intel/sof[^ ]*/(adl|rpl)'; then
    say "Setting up the built-in microphones"
    echo "options snd_sof_intel_hda_generic dmic_num=4" > /etc/modprobe.d/adl-sof.conf
fi

say "Adding audio service settings"
mkdir -p /etc/wireplumber/wireplumber.conf.d
cat > /etc/wireplumber/wireplumber.conf.d/51-disable-pro-audio.conf <<'EOF'
monitor.alsa.rules = [
  {
    matches = [ { api.alsa.card.name = "~(sof|avs|acp).*" } ]
    actions = { update-props = { api.acp.disable-pro-audio = true } }
  }
]
EOF
cat > /etc/wireplumber/wireplumber.conf.d/51-increase-headroom.conf <<'EOF'
monitor.alsa.rules = [
  {
    matches = [ { node.name = "~alsa_output.*" } ]
    actions = { update-props = { api.alsa.headroom = 2048 } }
  }
]
EOF

command -v alsactl >/dev/null && alsactl init >/dev/null 2>&1 || true

say "Done! Restart to use it:  doas reboot"
