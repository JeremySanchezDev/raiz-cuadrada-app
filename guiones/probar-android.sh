#!/usr/bin/env bash
# Instala la app en el celular virtual y la usa como en la tienda. Deja las capturas en capturas/.
set -uo pipefail
mkdir -p capturas
adb install -r "$APK"
adb shell settings put system screen_off_timeout 1800000
adb logcat -c
maestro test --test-output-dir capturas/maestro ".maestro/$PRUEBA.yaml"
R=$?
mv ./*.png capturas/ 2>/dev/null
adb exec-out screencap -p > capturas/final.png
adb logcat -d -v time > capturas/registro.txt
adb shell dumpsys meminfo dev.jeremysanchez.raizcuadrada > capturas/memoria.txt
adb shell dumpsys gfxinfo dev.jeremysanchez.raizcuadrada > capturas/cuadros.txt
grep -E "FATAL EXCEPTION|ReactNativeJS.*(Error|Unhandled)" -A12 capturas/registro.txt | head -60
grep -E "TOTAL PSS" capturas/memoria.txt
grep -E "Total frames|Janky frames:|percentile" capturas/cuadros.txt | head -8
exit $R
