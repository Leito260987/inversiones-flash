#!/usr/bin/env bash
# Equivalente del .bat para Git Bash, WSL o Linux/macOS.
# Uso:  bash verificar.sh
set -o pipefail
cd "$(dirname "$0")"
LOG="$PWD/verificacion.log"
: > "$LOG"

echo "[0/3] Comprobando herramientas..."
for cmd in java mvn mysql; do
  command -v "$cmd" >/dev/null || { echo "   ERROR: $cmd no esta en el PATH"; exit 1; }
done
{ java -version; mvn -version; mysql --version; } >> "$LOG" 2>&1
echo "   OK"

echo "[1/3] Cargando database/01_schema.sql ..."
mysql -u root -p --default-character-set=utf8mb4 < database/01_schema.sql >> "$LOG" 2>&1 \
  && echo "   OK" || { echo "   FALLO - revise verificacion.log"; exit 1; }

echo "[2/3] Cargando database/02_seed.sql ..."
mysql -u root -p --default-character-set=utf8mb4 < database/02_seed.sql >> "$LOG" 2>&1 \
  && echo "   OK" || { echo "   FALLO - revise verificacion.log"; exit 1; }

echo "[3/3] Ejecutando mvn -q test ..."
( cd backend && mvn -q test ) >> "$LOG" 2>&1 \
  && echo "   OK - todas las pruebas pasaron" \
  || echo "   FALLO - revise verificacion.log"

echo
echo "Resultado completo en: $LOG"
