#!/usr/bin/env bash
# Use a disposable checkout with no credentials and only trusted Town revisions.
set -euo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
org=Town-of-Provincetown
ref=${1:-production}
case "$ref" in development|production|staging) ;; *) exit 2;; esac
git clone -q --no-local "$here" "$tmp/design-system"
# Discover public projects. Never execute a new project's code automatically.
python3 - "$tmp" "$org" <<'PY'
from pathlib import Path
import sys, json, urllib.request
root,org = Path(sys.argv[1]),sys.argv[2]
names = []
for page in range(1,101):
    url = f'https://api.github.com/orgs/{org}/repos?type=public&per_page=100&page={page}'
    batch = json.load(urllib.request.urlopen(url,timeout=30))
    names.extend(r['name'] for r in batch if not r['archived'] and not r['private'])
    if len(batch)<100:
        break
assert 'design-system' in names
(root/'inventory.json').write_text(json.dumps(names))
PY
for repo in tools data-catalog pierkeeper lex macmillan; do
  git clone -q --depth 1 --single-branch --branch "$ref" "https://github.com/$org/$repo.git" "$tmp/$repo"
done
# Preserve a partial report if one build fails, then fail the job.
failed=0
build() {
  (cd "$tmp/$1" && shift && "$@") || { echo "Failed build in $1"; failed=1; }
}
build tools/bid-manager bash -ec 'pnpm install --frozen-lockfile && pnpm run build'
build macmillan bash -ec 'npm ci && npm run build'
build lex/prototype bash -ec 'python3 src/import.py && python3 src/build.py'
build pierkeeper bash -ec 'pnpm install --frozen-lockfile && pnpm --filter web build'
python3 "$here/scripts/capture.py" "$tmp" || failed=1
exit "$failed"
