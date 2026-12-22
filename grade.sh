#!/bin/sh
# Generated from corregir.sh by herramientas/crear_instaladores_en.py - do not edit
cd "$(dirname "$0")" || exit 1
PREP=0
export CORRECTOR_IDIOMA=en
[ "$1" = "--prepare" ] && { PREP=1; shift; }
[ $# -eq 0 ] && set -- --auto-cerrar

DATA="${XDG_DATA_HOME:-$HOME/.local/share}/bubble-sheet-grader"
VENV="$DATA/venv"
LOG="$DATA/install.log"
CHECK='import cv2, numpy, openpyxl, fitz; cv2.aruco.ArucoDetector'

avisa() {
  if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --info --width=480 --text="$1" 2>/dev/null
  else printf '%s\n' "$1"; fi
}
error() {
  if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --error --width=520 --text="$1" 2>/dev/null
  else printf '\nERROR: %s\n' "$1"; fi
  exit 1
}

command -v python3 >/dev/null 2>&1 || error "Python 3 was not found. Install it (python3 package) and open grade.sh again."

if [ -x "$VENV/bin/python3" ] && "$VENV/bin/python3" -c "$CHECK" 2>/dev/null; then
  [ $PREP -eq 1 ] && exit 0
  exec "$VENV/bin/python3" corrector_omr.py "$@"
fi
if python3 -c "$CHECK" 2>/dev/null; then
  [ $PREP -eq 1 ] && exit 0
  exec python3 corrector_omr.py "$@"
fi

mkdir -p "$DATA" || error "Cannot create the folder $DATA"
[ $PREP -eq 1 ] || avisa "First time: the grader is going to prepare its components.
It takes a few minutes and needs the internet. Do not close the window.
When it finishes, it will open in your browser."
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
  PY=python3
  python3 -m pip install -q --user -r requirements-corrector.txt >>"$LOG" 2>&1 ||
    python3 -m pip install -q --user --break-system-packages -r requirements-corrector.txt >>"$LOG" 2>&1
fi

"$PY" -c "$CHECK" 2>>"$LOG" || error "The grader components could not be installed.
Is there an internet connection? Open grade.sh again to retry.
If it still fails, use the phone version (nothing to install):
https://jlcmes.github.io/HojasTestBurbujas/
Error details: $LOG"

[ $PREP -eq 1 ] && exit 0
exec "$PY" corrector_omr.py "$@"
