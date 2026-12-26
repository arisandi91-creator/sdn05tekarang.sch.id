#!/usr/bin/env bash
# Build lima aplikasi tanpa mengakses Worker/D1 produksi.
set -euo pipefail
cd "$(dirname "$0")/.."
alat=$(mktemp -d)
trap 'rm -rf -- "$alat"' EXIT
npm install --prefix "$alat" --ignore-scripts --no-audit --no-fund --omit=optional --save-exact jszip@3.10.1 pdfjs-dist@6.5.438
node belutmetik/bangun.mjs
node operasional/bangun.mjs "$alat/node_modules/jszip/dist/jszip.min.js" "$alat/node_modules/pdfjs-dist/build"
cp "$alat/node_modules/jszip/LICENSE.markdown" dist/mutu/LICENSE-jszip.txt
for app in belutmetik humas bos mutu layanan; do
  test -s "dist/$app/index.html"
done
test -s dist/layanan/petugas.html
test -s dist/belutmetik/profil-admin.js
test -s dist/bos/pdf.min.mjs
test -s dist/bos/pdf.worker.min.mjs
test -s dist/mutu/jszip.min.js
test -s dist/mutu/form-visi-misi.mjs
printf 'Lima aplikasi berhasil dibangun.\n'
