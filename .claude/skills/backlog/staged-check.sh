#!/bin/zsh
# Check a staged commit on its own, before committing it: what's staged, not
# the working tree (2026-12-14: GAME-16 was committed while GAME-14's
# unreviewed work shared its files; the backlog skill's Git section).
#
#   zsh .claude/skills/backlog/staged-check.sh <label> [check…]
#
# Exports the index (all but public/, which is linked, as are node_modules)
# to $TMPDIR/staged-check-<label>, then runs types, the build and lint there.
# Each check names a know-how check: `kit-check` runs it against a Vite of the
# export on 5198 (never 5173, Alex's; 5199 is the session's own); `name:root`
# runs `name.mjs root=<export>`, for a check's data rules alone. Ends with
# "staged-check finished"; read each line for ✓/✅ or FAILED/❌.
export PATH=/opt/homebrew/bin:$PATH
REPO=$(git rev-parse --show-toplevel) || exit 1
T=${TMPDIR:-/tmp}
D=${T%/}/staged-check-$1
shift
cd "$REPO"
git ls-files -- ':!public' | git checkout-index -f --stdin --prefix="$D/" && ln -sfn "$REPO/public" "$D/public" && ln -sfn "$REPO/node_modules" "$D/node_modules"
echo "exported $(git ls-files -- ':!public' | wc -l | tr -d ' ') files to $D"
cd "$D"
npx tsc -b > tsc.log 2>&1 && echo "tsc: clean" || { echo "tsc: FAILED"; head -20 tsc.log; }
npm run build > build.log 2>&1 && echo "build: ✓" || { echo "build: FAILED"; tail -15 build.log; }
npm run lint > lint.log 2>&1 && echo "lint: ✓" || { echo "lint: FAILED"; tail -15 lint.log; }
for c in "$@"; do
  case $c in
    *:root)
      n=${c%:root}
      node .claude/skills/know-how/$n.mjs root="$D" > $n-root.log 2>&1
      echo "$n (root): exit $? · $(tail -1 $n-root.log | cut -c1-80)";;
    *)
      (npx vite --port 5198 --strictPort > vite.log 2>&1 &)
      for i in $(seq 1 40); do curl -s -o /dev/null -w '%{http_code}' http://localhost:5198/ | grep -q 200 && break; sleep 1; done
      node .claude/skills/know-how/$c.mjs 5198 > $c.log 2>&1
      echo "$c: exit $? · $(grep -c '✅' $c.log) ✅ · $(grep -c '❌' $c.log) ❌"
      grep '❌' $c.log | head -5 | cut -c1-160
      kill $(lsof -tiTCP:5198 -sTCP:LISTEN) 2>/dev/null; sleep 1;;
  esac
done
echo "staged-check finished"
