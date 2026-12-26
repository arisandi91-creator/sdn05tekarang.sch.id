#!/usr/bin/env bash
# Jalankan seluruh pemeriksaan lokal tanpa mengakses aplikasi produksi.
set -euo pipefail
cd "$(dirname "$0")/.."
jszip=${1:?Berikan lokasi jszip.min.js versi 3.10.1}
tmp=$(mktemp -d)
trap 'rm -f "$tmp/web.css" "$tmp/surat.css"; rmdir "$tmp"' EXIT
failed=0
check() {
  printf '\n== %s ==\n' "$1"
  shift
  if ! "$@"; then
    echo "Gagal: $*" >&2
    failed=1
  fi
}
build() (
  cd "$1" &&
  tailwindcss -c tailwind.config.cjs -i tailwind.input.css -o "$tmp/$1.css" --minify &&
  test -s "$tmp/$1.css"
)
check Sintaks node tests/syntax.mjs
check Belutmetik node belutmetik/bangun.mjs
check Pusat python3 -B tests/pusat.py
check Panel node operasional/bangun.mjs "$jszip" "${2:-}"
if [[ -n "${2:-}" ]]; then check PDF python3 -B tests/pdf.py; fi
check Operasional python3 -B tests/operasional.py
check Perpindahan python3 -B tests/perpindahan.py
check SKM python3 -B tests/skm.py
check Regresi node --test tests/*.test.mjs
check Portal-CSS build web
check Surat-CSS build surat
check Konsistensi-CSS cmp "$tmp/surat.css" surat/tailwind-surat.css
check Beranda python3 -B tests/beranda.py
check Transparansi python3 -B tests/transparansi.py "$tmp/web.css"
check Kalender python3 -B tests/kalender.py
check Surat python3 -B tests/surat.py
check Simpan python3 -B tests/simpan.py
check Cetak python3 -B tests/internal.py
check Excel python3 -B tests/kib.py "$jszip"
exit "$failed"
