#!/usr/bin/env bash
# Cuelga el código QR frente a la cámara, dentro del cuarto que ve el celular virtual.
set -euo pipefail
R="$ANDROID_HOME/emulator/resources"
node guiones/cartel.mjs "${CARTEL:-https://jeremysanchezdev.github.io/tiendas-3d/raiz-cuadrada/?p=monstera}" "$R/etiqueta.png"
cat > "$R/Toren1BD.posters" <<'FIN'
poster etiqueta
size 0.7 0.7
position 0 0 -1.5
rotation 0 0 0
default etiqueta.png
FIN
