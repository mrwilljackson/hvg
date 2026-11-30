#!/usr/bin/env bash
# Builds a PDF from a Markdown doc, with a title page and a footer naming the
# commit and date, so a printed copy can be traced to its source.
# Needs pandoc (brew install pandoc) and Google Chrome. Run from site/:
#   npm run docs:pdf                                  (the content guide)
#   bash scripts/docs-pdf/build.sh <file.md> "<title>" "<subtitle>"
# The PDF is written next to the Markdown file, with the same name.
set -euo pipefail

cd "$(dirname "$0")/../.."
SRC="${1:-docs/content-guide.md}"
TITLE="${2:-Content guide}"
SUBTITLE="${3:-Everything you can edit in the Sanity Studio, and where it appears on the site}"
OUT="${SRC%.md}.pdf"
[ -f "$SRC" ] || { echo "No such file: $SRC" >&2; exit 1; }
HERE=scripts/docs-pdf
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

command -v pandoc >/dev/null || { echo "pandoc is not installed: brew install pandoc" >&2; exit 1; }
[ -x "$CHROME" ] || { echo "Google Chrome not found at $CHROME (set CHROME to its path)" >&2; exit 1; }

REF=$(git log -1 --format=%h -- "$SRC")
BRANCH=$(git branch --show-current)
DATE=$(LC_ALL=en_GB.UTF-8 date +"%-d %B %Y")
if [ -z "$REF" ]; then
  VERSION="local file, not in git"
  echo "Note: $SRC isn't committed, so the footer names no commit." >&2
elif ! git diff --quiet HEAD -- "$SRC"; then
  REF="$REF + uncommitted edits"
  echo "Warning: $SRC has uncommitted edits, so the PDF won't match commit ${REF%% *}." >&2
fi

VERSION="${VERSION:-commit $REF ($BRANCH)}"

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
fill() { sed -e "s|{{REF}}|$REF|g" -e "s|{{BRANCH}}|$BRANCH|g" -e "s|{{DATE}}|$DATE|g" \
  -e "s|{{VERSION}}|$VERSION|g" -e "s|{{TITLE}}|$TITLE|g" -e "s|{{SUBTITLE}}|$SUBTITLE|g" "$1"; }
fill "$HERE/guide.css" > "$TMP/guide.css"
fill "$HERE/title.html" > "$TMP/title.html"
cp src/assets/logo/hglogo2x.png "$TMP/"

(cd "$TMP" && pandoc "$OLDPWD/$SRC" -f gfm -t html5 -s --metadata pagetitle="$TITLE" \
  --css guide.css --include-before-body title.html --embed-resources -o guide.html)
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD/$OUT" "$TMP/guide.html" 2>/dev/null

echo "Wrote $OUT ($VERSION, $DATE)"
