#!/usr/bin/env bash
set -euo pipefail
url=https://town-of-provincetown.github.io/design-system
tip() { git ls-remote --exit-code origin "refs/heads/$1" | cut -f1; }
remote_hold() { git ls-remote origin refs/tags/production-hold | cut -f1; }
read_live() { curl -fsS --max-time 20 "$url/$1?check=$GITHUB_RUN_ID-$RANDOM"; }
verify() {
  local dir=$1 prefix=$2 f
  local files=(index.html workshop.js styles.css tokens.css identity.js motion.js assets/archivo.woff2)
  if [[ -f "$dir/fonts.css" ]]; then files+=(fonts.css); fi
  if [[ -f "$dir/system.js" ]]; then
    files+=(system.js design-system.json shared.css templates/index.html templates/editor.js templates/editor.css)
  fi
  if [[ -f "$dir/woodblock.json" ]]; then files+=(woodblock.json embed.js embed.css); fi
  if grep -qs 'templates/home.css' "$dir/shared.css"; then
    files+=(templates/home.css kit/v1/directory.css)
  fi
  if grep -qs 'controls.css' "$dir/shared.css"; then files+=(kit/v1/controls.css); fi
  if [[ -f "$dir/kit/v1/browse.js" ]]; then
    files+=(kit/v1/browse.js kit/v1/browse.css templates/browse/index.html templates/browse/demo.js)
  fi
  if [[ -f "$dir/kit/v1/motion.js" ]]; then files+=(kit/v1/motion.js kit/v1/motion.css); fi
  if [[ -f "$dir/kit/state/v1.js" ]]; then files+=(kit/state/v1.js); fi
  if [[ -f "$dir/kit/index.html" ]]; then
    files+=(kit/index.html kit/page.css kit/v1/tool.js kit/v1/kit.css kit/starter/index.html kit/starter/app.js kit/starter/woodblock.json)
  fi
  for f in "${files[@]}"; do
    read_live "$prefix$f" | cmp - "$dir/$f" || return 1
  done
}
live_marker() { read_live publication.txt; }
# Direct Alpha. Only the merged production revision can publish. Package
# existing verified environment snapshots without deploying them separately.
extract() {
  local ref=$1 dir=$2
  mkdir -p "$dir"
  git archive "$ref" -- . ':!.github' | tar -xf - -C "$dir"
  echo "$ref" > "$dir/revision.txt"
}
pack() {
  local ref=$1 dir=$2 stage
  # Keep the last verified pre-migration snapshots independent of later development pushes.
  local snapshot=971a46af4dfecc7b79f2d16e0431ba8c044d8def
  extract "$ref" "$dir"
  for stage in development staging; do
    git merge-base --is-ancestor "$snapshot" "$ref"
    extract "$snapshot" "$dir/$stage"
  done
}
confirm() {
  local dir=$1 marker revision attempt
  marker=$(cat "$dir/publication.txt")
  revision=$(cat "$dir/revision.txt")
  for attempt in {1..18}; do
    if [[ $(live_marker) == "$marker" && $(read_live revision.txt) == "$revision" ]] &&
       verify "$dir" '' && [[ $(live_marker) == "$marker" ]]; then
      echo "Verified $revision ($marker)"
      return 0
    fi
    sleep 4
  done
  return 1
}
guard() {
  test "$(tip production)" = "$GITHUB_SHA"
  local hold
  hold=$(remote_hold)
  test -z "$hold"
}
case "$1" in
  test)
    node scripts/design.cjs --check
    test -s index.html || test -s site/index.html
    dir=$(mktemp -d)
    extract "$(git rev-parse HEAD)" "$dir"
    echo test > "$dir/publication.txt"
    live_marker() { echo test; }
    read_live() { cat "$dir/$1"; }
    confirm "$dir"
    live_marker() { echo stale; }
    sleep() { :; }
    if confirm "$dir"; then exit 1; fi
    ;;
  build)
    guard
    previous=$(read_live revision.txt)
    [[ "$previous" =~ ^[0-9a-f]{40}$ ]]
    git merge-base --is-ancestor "$previous" "$GITHUB_SHA"
    pack "$previous" prior
    live_marker > prior/publication.txt
    confirm prior
    pack "$GITHUB_SHA" candidate
    echo "$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT-production" > candidate/publication.txt
    ;;
  guard)
    guard
    test "$(live_marker)" = "$(cat prior/publication.txt)"
    test "$(read_live revision.txt)" = "$(cat prior/revision.txt)"
    ;;
  check) confirm candidate ;;
  recover)
    guard
    actual=$(live_marker)
    if [[ "$actual" == "$(cat prior/publication.txt)" ]]; then
      confirm prior
    elif [[ "$actual" == "$(cat candidate/publication.txt)" ]]; then
      if confirm candidate; then exit 0; fi
      guard
      test "$(live_marker)" = "$actual"
      echo restore=true >> "$GITHUB_OUTPUT"
    else
      echo "::error::Unknown publication, inspect before recovery"
      exit 1
    fi ;;
  restored) confirm prior ;;
  *) exit 2 ;;
esac
