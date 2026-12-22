#!/bin/sh
# Instala el Corrector Hoja de Burbujas para este usuario (LliureX / Ubuntu / Debian / otros Linux).
# No necesita contraseña de administrador ni toca el Python del sistema.
#   Programa:      ~/.local/share/corrector-hoja-burbujas/app
#   Componentes:   ~/.local/share/corrector-hoja-burbujas/venv
#   Accesos:       menú de aplicaciones (Educación) y Escritorio
VERSION=1.7
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DATA="${XDG_DATA_HOME:-$HOME/.local/share}/corrector-hoja-burbujas"
APP="$DATA/app"
APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
NAME="Corrector Hoja de Burbujas"

ventana=0
[ -t 1 ] || { command -v zenity >/dev/null 2>&1 && ventana=1; }
msg() { if [ $ventana -eq 1 ]; then zenity --info --width=520 --text="$1" 2>/dev/null; else printf '\n%s\n' "$1"; fi; }
fallo() {
  if [ $ventana -eq 1 ]; then zenity --error --width=560 --text="$1" 2>/dev/null; else printf '\nERROR: %s\n' "$1"; fi
  [ -t 0 ] && [ $ventana -eq 0 ] && { printf '\nPulsa Intro para cerrar.'; read -r _; }
  exit 1
}

[ -f "$SRC/corrector_omr.py" ] || fallo "No encuentro los archivos del programa.
Descomprime el ZIP entero (clic derecho → Extraer aquí) y abre Instalar_Linux.sh desde la carpeta descomprimida."
command -v python3 >/dev/null 2>&1 || fallo "No se encuentra Python 3. En LliureX y Ubuntu viene instalado; en otros sistemas instala el paquete python3."

printf '== Instalando %s %s ==\n' "$NAME" "$VERSION"
mkdir -p "$APP" "$APPS" || fallo "No se puede crear la carpeta $APP"
rm -f "$APP"/layout_omr_v*_*.json
for f in corrector_omr.py idioma.py textos_en.py corregir.sh requirements-corrector.txt layout_omr_v1.1_4.json layout_omr_v1.1_5.json layout_omr_v1.2_4.json layout_omr_v1.2_5.json; do
  cp -f "$SRC/$f" "$APP/" || fallo "No se ha podido copiar $f"
done
cp -f "$SRC/linux/corrector.png" "$SRC/linux/desinstalar.sh" "$APP/" 2>/dev/null
chmod +x "$APP/corregir.sh" "$APP/desinstalar.sh" 2>/dev/null

printf 'Preparando los componentes (la primera vez tarda unos minutos y necesita internet)...\n'
if [ $ventana -eq 1 ]; then
  ( sh "$APP/corregir.sh" --preparar; echo $? > "$DATA/.preparar_rc" ) |
    zenity --progress --pulsate --auto-close --no-cancel --width=480 --title="$NAME" \
      --text="Preparando los componentes del corrector.\nTarda unos minutos la primera vez y necesita internet." 2>/dev/null
  rc=$(cat "$DATA/.preparar_rc" 2>/dev/null || echo 1); rm -f "$DATA/.preparar_rc"
else
  sh "$APP/corregir.sh" --preparar; rc=$?
fi
[ "$rc" = "0" ] || fallo "No se han podido preparar los componentes del corrector.
¿Hay conexión a internet? Vuelve a abrir Instalar_Linux.sh para reintentarlo.
Detalle: $DATA/instalacion.log
Mientras tanto puedes usar la versión del móvil: https://jlcmes.github.io/BubbleSheetGrader/"

DESK="$APPS/corrector-hoja-burbujas.desktop"
cat > "$DESK" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=$NAME
Comment=Corrige exámenes tipo test a partir de fotos o escaneos de las hojas de respuestas
Exec=sh "$APP/corregir.sh"
Icon=$APP/corrector.png
Terminal=false
Categories=Education;Office;
StartupNotify=true
EOF
chmod +x "$DESK"

# Acceso directo en el Escritorio (sea cual sea su nombre: Escritorio, Desktop…)
ESC="$(xdg-user-dir DESKTOP 2>/dev/null)"
[ -n "$ESC" ] && [ "$ESC" != "$HOME" ] || ESC="$HOME/Escritorio"
[ -d "$ESC" ] || ESC="$HOME/Desktop"
if [ -d "$ESC" ]; then
  cp -f "$DESK" "$ESC/" && chmod +x "$ESC/corrector-hoja-burbujas.desktop"
  # GNOME / Cinnamon / MATE piden marcarlo como de confianza para abrirlo con doble clic
  gio set "$ESC/corrector-hoja-burbujas.desktop" metadata::trusted true 2>/dev/null
fi
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" 2>/dev/null

msg "Listo: $NAME $VERSION instalado.

Ábrelo desde el menú de aplicaciones (Educación) o con el icono del Escritorio.
Si el icono del Escritorio pide confirmación la primera vez, elige «Confiar y ejecutar».

Para desinstalarlo: $APP/desinstalar.sh"
[ -t 0 ] && [ $ventana -eq 0 ] && { printf '\nPulsa Intro para cerrar.'; read -r _; }
exit 0
