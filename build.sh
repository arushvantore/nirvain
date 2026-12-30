#!/usr/bin/env bash
# Builds everything from source/: the website (site/) and the Mac app page (desktop/index.html).
set -euo pipefail
cd "$(dirname "$0")/source"
mkdir -p app
python3 patch3.py && python3 patch4.py && python3 mk.py
cp app/index.html ../desktop/index.html
python3 site.py
rm -f nv.js nv_head.html reuse.js
echo "Built site/ and desktop/index.html"
