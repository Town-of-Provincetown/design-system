#!/usr/bin/env bash
# Check out the released source of every tool and print the folder.
set -euo pipefail
dir=$(mktemp -d)
for repo in woodblock tools lex data-catalog macmillan; do
  git clone -q --depth 1 --branch production "https://github.com/Town-of-Provincetown/$repo" "$dir/$repo" >&2
done
echo "$dir"
