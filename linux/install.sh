#!/bin/sh
# Generated from linux/instalar.sh by herramientas/crear_instaladores_en.py - do not edit
VERSION=1.7
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DATA="${XDG_DATA_HOME:-$HOME/.local/share}/bubble-sheet-grader"
APP="$DATA/app"
APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
NAME="Bubble Sheet Grader"

ventana=0
[ -t 1 ] || { command -v zenity >/dev/null 2>&1 && ventana=1; }
msg() { if [ $ventana -eq 1 ]; then zenity --info --width=520 --text="$1" 2>/dev/null; else printf '\n%s\n' "$1"; fi; }
fallo() {
  if [ $ventana -eq 1 ]; then zenity --error --width=560 --text="$1" 2>/dev/null; else printf '\nERROR: %s\n' "$1"; fi
  [ -t 0 ] && [ $ventana -eq 0 ] && { printf '\nPress Enter to close.'; read -r _; }
  exit 1
}

[ -f "$SRC/corrector_omr.py" ] || fallo "The program files were not found.
Unpack the whole ZIP (right-click → Extract here) and open Install_Linux.sh from the unpacked folder."
command -v python3 >/dev/null 2>&1 || fallo "Python 3 was not found. Ubuntu includes it; on other systems install the python3 package."

printf '== Installing %s %s ==\n' "$NAME" "$VERSION"
mkdir -p "$APP" "$APPS" || fallo "Cannot create the folder $APP"
rm -f "$APP"/layout_omr_v*_*.json
for f in corrector_omr.py idioma.py textos_en.py grade.sh requirements-corrector.txt layout_omr_v1.1_4.json layout_omr_v1.1_5.json layout_omr_v1.2_4.json layout_omr_v1.2_5.json; do
  cp -f "$SRC/$f" "$APP/" || fallo "Could not copy $f"
done
cp -f "$SRC/linux/corrector.png" "$SRC/linux/uninstall.sh" "$APP/" 2>/dev/null
chmod +x "$APP/grade.sh" "$APP/uninstall.sh" 2>/dev/null

printf 'Preparing the components (the first time takes a few minutes and needs the internet)...\n'
if [ $ventana -eq 1 ]; then
  ( sh "$APP/grade.sh" --prepare; echo $? > "$DATA/.preparar_rc" ) |
    zenity --progress --pulsate --auto-close --no-cancel --width=480 --title="$NAME" \
      --text="Preparing the grader components.\nIt takes a few minutes the first time and needs the internet." 2>/dev/null
  rc=$(cat "$DATA/.preparar_rc" 2>/dev/null || echo 1); rm -f "$DATA/.preparar_rc"
else
  sh "$APP/grade.sh" --prepare; rc=$?
fi
[ "$rc" = "0" ] || fallo "The grader components could not be prepared.
Is there an internet connection? Open Install_Linux.sh again to retry.
Details: $DATA/install.log
Meanwhile you can use the phone version: https://jlcmes.github.io/BubbleSheetGrader/"

DESK="$APPS/bubble-sheet-grader.desktop"
cat > "$DESK" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=$NAME
Comment=Grades multiple-choice tests from photos or scans of the answer sheets
Exec=sh "$APP/grade.sh"
Icon=$APP/corrector.png
Terminal=false
Categories=Education;Office;
StartupNotify=true
EOF
chmod +x "$DESK"

ESC="$(xdg-user-dir DESKTOP 2>/dev/null)"
[ -n "$ESC" ] && [ "$ESC" != "$HOME" ] || ESC="$HOME/Escritorio"
[ -d "$ESC" ] || ESC="$HOME/Desktop"
if [ -d "$ESC" ]; then
  cp -f "$DESK" "$ESC/" && chmod +x "$ESC/bubble-sheet-grader.desktop"
  gio set "$ESC/bubble-sheet-grader.desktop" metadata::trusted true 2>/dev/null
fi
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" 2>/dev/null

msg "Done: $NAME $VERSION installed.

Open it from the applications menu (Education) or with the Desktop icon.
If the Desktop icon asks for confirmation the first time, choose “Trust and Launch”.

To uninstall it: $APP/uninstall.sh"
[ -t 0 ] && [ $ventana -eq 0 ] && { printf '\nPress Enter to close.'; read -r _; }
exit 0
