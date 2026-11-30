#!/usr/bin/env bash
# Builds docs/content-guide.pdf from docs/content-guide.md, with a title page and
# a footer naming the commit and date, so a printed copy can be traced to its source.
# Needs pandoc (brew install pandoc) and Google Chrome. Run from site/: npm run docs:pdf
set -euo pipefail

cd "$(dirname "$0")/../.."
SRC=docs/content-guide.md
OUT=docs/content-guide.pdf
HERE=scripts/docs-pdf
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

command -v pandoc >/dev/null || { echo "pandoc is not installed: brew install pandoc" >&2; exit 1; }
[ -x "$CHROME" ] || { echo "Google Chrome not found at $CHROME (set CHROME to its path)" >&2; exit 1; }

REF=$(git log -1 --format=%h -- "$SRC")
BRANCH=$(git branch --show-current)
DATE=$(LC_ALL=en_GB.UTF-8 date +"%-d %B %Y")
if ! git diff --quiet HEAD -- "$SRC"; then
  REF="$REF + uncommitted edits"
  echo "Warning: $SRC has uncommitted edits, so the PDF won't match commit ${REF%% *}." >&2
fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
fill() { sed -e "s|{{REF}}|$REF|g" -e "s|{{BRANCH}}|$BRANCH|g" -e "s|{{DATE}}|$DATE|g" "$1"; }
fill "$HERE/guide.css" > "$TMP/guide.css"
fill "$HERE/title.html" > "$TMP/title.html"
cp src/assets/logo/hglogo2x.png "$TMP/"

(cd "$TMP" && pandoc "$OLDPWD/$SRC" -f gfm -t html5 -s --metadata pagetitle="Content guide" \
  --css guide.css --include-before-body title.html --embed-resources -o guide.html)
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD/$OUT" "$TMP/guide.html" 2>/dev/null

echo "Wrote $OUT (commit $REF, $DATE)"
