#!/bin/sh
# Simpan ke GitHub (Netlify deploy otomatis jika repo tersambung)
set -e
git add -A && git commit -m "${1:-update situs}" || echo "Tidak ada perubahan untuk di-commit"
git push
