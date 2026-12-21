#!/bin/sh
# Desinstala el Corrector Hoja de Burbujas de este usuario (programa, componentes y accesos directos).
DATA="${XDG_DATA_HOME:-$HOME/.local/share}/corrector-hoja-burbujas"
APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
ESC="$(xdg-user-dir DESKTOP 2>/dev/null)"
ask="¿Desinstalar el Corrector Hoja de Burbujas? Tus Excel y tus exámenes escaneados no se borran."
if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then
  zenity --question --width=460 --text="$ask" 2>/dev/null || exit 0
else
  printf '%s [s/N] ' "$ask"; read -r r; case "$r" in s|S|si|sí|Sí|SI) ;; *) exit 0;; esac
fi
for d in "$ESC" "$HOME/Escritorio" "$HOME/Desktop"; do
  [ -n "$d" ] && rm -f "$d/corrector-hoja-burbujas.desktop"
done
rm -f "$APPS/corrector-hoja-burbujas.desktop"
rm -rf "$DATA"
if [ ! -t 1 ] && command -v zenity >/dev/null 2>&1; then zenity --info --text="Desinstalado." 2>/dev/null
else echo "Desinstalado."; fi
