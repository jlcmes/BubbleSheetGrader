#!/bin/sh
# Abre el corrector (LliureX / Linux / Mac).
# La primera vez prepara sus componentes (unos minutos, necesita internet) en una carpeta propia:
#   ~/.local/share/corrector-hoja-burbujas
# sin tocar el Python del sistema (en LliureX/Ubuntu 24.04 "pip install" normal está bloqueado).
# Sin argumentos, el corrector se cierra solo al cerrar la pestaña del navegador.
# Con --preparar solo instala los componentes y termina (lo usa Instalar_Linux.sh).
cd "$(dirname "$0")" || exit 1
PREP=0
export CORRECTOR_IDIOMA=es
[ "$1" = "--preparar" ] && { PREP=1; shift; }
[ $# -eq 0 ] && set -- --auto-cerrar

DATA="${XDG_DATA_HOME:-$HOME/.local/share}/corrector-hoja-burbujas"
VENV="$DATA/venv"
LOG="$DATA/instalacion.log"
CHECK='import cv2, numpy, openpyxl, fitz; cv2.aruco.ArucoDetector'

avisa() {   # avisa "mensaje"  (ventana si se abrió con doble clic, si no en la terminal)
  if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --info --width=480 --text="$1" 2>/dev/null
  else printf '%s\n' "$1"; fi
}
error() {
  if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --error --width=520 --text="$1" 2>/dev/null
  else printf '\nERROR: %s\n' "$1"; fi
  exit 1
}

command -v python3 >/dev/null 2>&1 || error "No se encuentra Python 3. En LliureX viene instalado; en otros sistemas instálalo (python3) y vuelve a abrir corregir.sh."

# 1) ¿Ya está todo? (entorno propio o, si no, el Python del sistema)
if [ -x "$VENV/bin/python3" ] && "$VENV/bin/python3" -c "$CHECK" 2>/dev/null; then
  [ $PREP -eq 1 ] && exit 0
  exec "$VENV/bin/python3" corrector_omr.py "$@"
fi
if python3 -c "$CHECK" 2>/dev/null; then
  [ $PREP -eq 1 ] && exit 0
  exec python3 corrector_omr.py "$@"
fi

# 2) Primera vez: instalar los componentes en el entorno propio
mkdir -p "$DATA" || error "No se puede crear la carpeta $DATA"
[ $PREP -eq 1 ] || avisa "Primera vez: el corrector va a preparar sus componentes.
Tarda unos minutos y necesita internet. No cierres la ventana.
Cuando termine, se abrirá solo en el navegador."
{
  echo "== $(date)"
  if [ ! -x "$VENV/bin/python3" ]; then
    python3 -m venv "$VENV" 2>&1 || { rm -rf "$VENV"; echo "SIN_VENV"; }
  fi
} >"$LOG" 2>&1

if [ -x "$VENV/bin/python3" ]; then
  PY="$VENV/bin/python3"
  "$PY" -m pip install -q --upgrade pip >>"$LOG" 2>&1
  "$PY" -m pip install -q -r requirements-corrector.txt >>"$LOG" 2>&1
else
  # Sin el módulo venv (falta el paquete python3-venv): instalar solo para este usuario.
  PY=python3
  python3 -m pip install -q --user -r requirements-corrector.txt >>"$LOG" 2>&1 ||
    python3 -m pip install -q --user --break-system-packages -r requirements-corrector.txt >>"$LOG" 2>&1
fi

"$PY" -c "$CHECK" 2>>"$LOG" || error "No se han podido instalar los componentes del corrector.
¿Hay conexión a internet? Vuelve a abrir corregir.sh para reintentarlo.
Si sigue fallando, usa la versión del móvil (no necesita instalar nada):
https://jlcmes.github.io/BubbleSheetGrader/
Detalle del error: $LOG"

[ $PREP -eq 1 ] && exit 0
exec "$PY" corrector_omr.py "$@"
