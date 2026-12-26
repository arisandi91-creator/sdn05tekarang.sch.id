#!/usr/bin/env bash
# Bangun delapan proyek Pages tanpa mengakses Worker/D1 produksi.
set -euo pipefail
cd "$(dirname "$0")/.."
# Bersihkan hanya output yang dikelola build ini agar artefak lama tidak ikut dirilis.
for app in web surat bmd belutmetik humas bos mutu layanan worker; do
  rm -rf -- "dist/$app"
done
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

# Samakan direktori hasil rilis portal, Surat, dan BMD dengan panel lain.
for app in web surat bmd; do
  mkdir -p "dist/$app"
  cp -R "$app/." "dist/$app/"
done
for app in web surat; do
  css=tailwind-portal.css
  if [ "$app" = surat ]; then css=tailwind-surat.css; fi
  (cd "dist/$app" && npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i tailwind.input.css -o "$css" --minify)
  rm -f "dist/$app/tailwind.config.cjs" "dist/$app/tailwind.input.css"
done
for app in web surat bmd belutmetik humas bos mutu layanan; do
  test -s "dist/$app/index.html"
done

printf 'Delapan proyek Pages berhasil dibangun.\n'

node worker/paket-rilis.mjs
