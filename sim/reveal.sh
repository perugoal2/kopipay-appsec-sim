#!/usr/bin/env bash
# Reveal the inject for a given day. Usage: ./sim/reveal.sh 3
set -euo pipefail
day=$(printf "%02d" "$1")
f="$(dirname "$0")/../.sim/injects/day-${day}.md.b64"
if [[ ! -f "$f" ]]; then echo "No inject for day $1. Business as usual."; exit 0; fi
base64 -d "$f"
