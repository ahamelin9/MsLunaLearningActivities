#!/bin/sh
# Gets a Claude Code cloud session ready by itself (OPS-27): the SessionStart
# hook in .claude/settings.json runs it. On Alex's Mac it does nothing.
#   - the packages, when they're missing or the lockfile changed;
#   - an emoji font, so a game's pictures aren't empty boxes in the shots.
# What it prints is read by Claude, so it says only what's ready or missing.
# It never stops a session: a step that fails is named, and the rest goes on.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
log=/tmp/luna-cloud-setup.log
: > "$log"
have=node_modules/.cache/luna-lockfile
now=$(cksum < package-lock.json)
if [ ! -d node_modules ] || [ "$(cat "$have" 2>/dev/null)" != "$now" ]; then
  # the voice model's graphics-card files are huge and never used here
  export ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm_config_onnxruntime_node_install_cuda=skip
  if npm ci --no-audit --no-fund >> "$log" 2>&1; then
    packages="packages installed"
  elif npm ci --no-audit --no-fund --ignore-scripts >> "$log" 2>&1; then
    packages="packages installed without their downloads (ffmpeg may be missing: no voice renders or record-check here)"
  else
    packages="npm ci FAILED, see $log"
  fi
  case "$packages" in packages*) mkdir -p node_modules/.cache && echo "$now" > "$have" ;; esac
else
  packages="packages already here"
fi
if [ "$(uname)" = Linux ] && ! fc-list 2>/dev/null | grep -qi emoji; then
  { apt-get update && apt-get install -y fonts-noto-color-emoji; } >> "$log" 2>&1 || emoji="; no emoji font, so emoji are empty boxes in shots"
fi
chrome=$(node -p 'require("./scripts/chrome-path.cjs").chromePath()' 2>/dev/null) && chrome="Chrome found" || chrome="no Chrome found (docs/cloud-sessions.md)"
echo "Cloud session ready: $packages; $chrome${emoji}. What works differently here: docs/cloud-sessions.md."
exit 0
