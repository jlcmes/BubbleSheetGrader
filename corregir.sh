#!/bin/sh
# Abre el corrector (LliureX/Linux/Mac). Sin argumentos se cierra solo al cerrar la pestana del navegador.
cd "$(dirname "$0")" || exit 1
[ $# -eq 0 ] && set -- --auto-cerrar
if ! python3 -c "import cv2, numpy, openpyxl; cv2.aruco.ArucoDetector" 2>/dev/null; then
  MSG="Faltan componentes del corrector (o son antiguos). Abre una terminal en esta carpeta y ejecuta:
python3 -m pip install --user -U -r requirements-corrector.txt
(si responde externally-managed-environment, añade al final: --break-system-packages)"
  if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --error --width=480 --text="$MSG"
  else printf '%s\n' "$MSG"; fi
  exit 1
fi
exec python3 corrector_omr.py "$@"
