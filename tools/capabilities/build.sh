#!/usr/bin/env bash
# Builds assets/downloads/artilier-trade-capabilities.pdf from capabilities.html (headless Chrome).
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p assets/downloads
google-chrome --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
  --print-to-pdf=assets/downloads/artilier-trade-capabilities.pdf "file://$PWD/tools/capabilities/capabilities.html" 2>/dev/null
ls -la assets/downloads/artilier-trade-capabilities.pdf
