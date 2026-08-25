#!/usr/bin/env bash
# PostToolUse hook: format frontend files after an edit.
# Runs Prettier on the edited file when it lives under frontend/
# and is a JS/TS/JSX/TSX source. No-op for anything else.
set -euo pipefail

# Claude passes the tool payload as JSON on stdin.
file="$(jq -r '.tool_input.file_path // empty')"
[ -z "$file" ] && exit 0

case "$file" in
  *"/frontend/"*.ts|*"/frontend/"*.tsx|*"/frontend/"*.js|*"/frontend/"*.jsx|*"/frontend/"*.mjs|*"/frontend/"*.cjs)
    ;;
  *)
    exit 0
    ;;
esac

dir="${CLAUDE_PROJECT_DIR:-.}/frontend"
cd "$dir" || exit 0

# Use the project-local Prettier. If deps aren't installed yet, no-op silently
# so edits never block on a mid-session install.
bin="./node_modules/.bin/prettier"
[ -x "$bin" ] || exit 0

# Format in place; stay quiet on success, surface errors to the transcript.
"$bin" --write --ignore-unknown "$file" 2>&1 || {
  echo "format-frontend: prettier failed on $file" >&2
  exit 0
}
