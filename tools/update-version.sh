#!/bin/bash
# Aggiorna src/version.js con la data dell'ultimo commit.
# Formato: v0.AAMMGG.HHMM
# Uso: bash tools/update-version.sh (o come pre-commit hook)

TS=$(git log -1 --format='%ci' 2>/dev/null)
if [ -z "$TS" ]; then
  echo "Nessun commit trovato" >&2
  exit 1
fi

VER="v0.$(date -j -f '%Y-%m-%d %H:%M:%S %z' "$TS" '+%y%m%d.%H%M' 2>/dev/null || date -d "$TS" '+%y%m%d.%H%M')"

cat > src/version.js << EOF
/** Versione del gioco — aggiornata da tools/update-version.sh */
export const VERSION = '${VER}';
EOF

echo "Version: ${VER}"
