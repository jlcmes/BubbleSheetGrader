#!/bin/sh
# Generated from linux/desinstalar.sh by herramientas/crear_instaladores_en.py - do not edit
DATA="${XDG_DATA_HOME:-$HOME/.local/share}/bubble-sheet-grader"
APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
ESC="$(xdg-user-dir DESKTOP 2>/dev/null)"
ask="Uninstall Bubble Sheet Grader? Your Excel files and scanned tests are not deleted."
if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then
  zenity --question --width=460 --text="$ask" 2>/dev/null || exit 0
else
  printf '%s [y/N] ' "$ask"; read -r r; case "$r" in y|Y|yes|Yes|YES) ;; *) exit 0;; esac
fi
for d in "$ESC" "$HOME/Escritorio" "$HOME/Desktop"; do
  [ -n "$d" ] && rm -f "$d/bubble-sheet-grader.desktop"
done
rm -f "$APPS/bubble-sheet-grader.desktop"
rm -rf "$DATA"
if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --info --text="Uninstalled." 2>/dev/null
else echo "Uninstalled."; fi
