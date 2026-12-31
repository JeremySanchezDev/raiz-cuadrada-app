#!/usr/bin/env bash
# Instala la app en el celular virtual y la usa como en la tienda. Deja las capturas en capturas/.
set -uo pipefail
mkdir -p capturas
adb install -r "$APK"
adb shell settings put system screen_off_timeout 1800000
# que un tropiezo del propio Android virtual no tape la app; si la que cae es la app, se ve abajo
adb shell settings put global hide_error_dialogs 1
# Android solo lee ese ajuste cuando cambia algo de la pantalla: sin esto, el aviso de «no responde» de su lanzador salía igual
adb shell cmd uimode night yes
adb shell cmd uimode night no
sleep 15
# y si alguno salió antes, se quita
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null
adb logcat -c
maestro test --test-output-dir capturas/maestro ".maestro/$PRUEBA.yaml"
R=$?
if [ "$PRUEBA" = venta ]; then
  for P in cliente escribir; do
    # si se reabre mientras Android aún cierra la anterior, se lleva también a la nueva y no llega a cargar
    adb shell am force-stop dev.jeremysanchez.raizcuadrada
    sleep 6
    maestro test --test-output-dir "capturas/$P" ".maestro/$P.yaml" || R=1
  done
fi
mv ./*.png capturas/ 2>/dev/null
adb exec-out screencap -p > capturas/final.png
adb logcat -d -v time > capturas/registro.txt
adb shell dumpsys meminfo dev.jeremysanchez.raizcuadrada > capturas/memoria.txt
adb shell dumpsys gfxinfo dev.jeremysanchez.raizcuadrada > capturas/cuadros.txt
grep -E "FATAL EXCEPTION|ReactNativeJS.*(Error|Unhandled)" -A12 capturas/registro.txt | head -60
grep -E "TOTAL PSS" capturas/memoria.txt
grep -E "Total frames|Janky frames:|percentile" capturas/cuadros.txt | head -8
if grep -qE "Process: dev.jeremysanchez|ANR in dev.jeremysanchez" capturas/registro.txt; then
  echo "La app se cerró o se quedó sin responder"
  R=1
fi
exit $R
