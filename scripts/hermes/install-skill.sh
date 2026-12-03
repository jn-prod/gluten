#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HERMES_HOME="${HERMES_HOME:-$HOME/.hermes}"
SOURCE="$ROOT/hermes/skills/gluten/SKILL.md"
DEST="$HERMES_HOME/skills/gluten/SKILL.md"

if [[ "${1:-}" == "--help" ]]; then
  printf 'Usage: %s [--force]\n' "$0"
  printf 'Installs the Gluten skill into %s\n' "$DEST"
  exit 0
fi

if [[ -e "$DEST" && "${1:-}" != "--force" ]]; then
  printf 'Refusing to overwrite existing skill: %s\n' "$DEST" >&2
  printf 'Review it, then rerun with --force if replacement is intended.\n' >&2
  exit 1
fi

install -D -m 0644 "$SOURCE" "$DEST"
printf 'Installed Gluten skill: %s\n' "$DEST"
