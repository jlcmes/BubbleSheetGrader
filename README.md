# Hojas de respuestas tipo test y corrector automático — v1.4

Hojas de respuestas para exámenes tipo test de **80 preguntas**, listas para imprimir en **A4**, y un **corrector automático** que las lee a partir de **fotos de móvil o escaneos** y devuelve un **Excel** con las notas. Todo se procesa en tu dispositivo: no se envía nada a internet ni a ninguna IA.

Hay versiones en **castellano** y **valenciano**, con **4 (A–D)** o **5 (A–E)** opciones por pregunta.

<table>
<tr>
<td width="50%" valign="top">

### 📱 Desde el móvil, sin instalar nada

Escanea el QR o abre **[jlcmes.github.io/HojasTestBurbujas](https://jlcmes.github.io/HojasTestBurbujas/)** en el navegador del móvil y corrige con la cámara.

<p align="center"><a href="https://jlcmes.github.io/HojasTestBurbujas/"><img src="tutorial/qr_version_web.png" alt="QR de la versión web" width="200"></a></p>

</td>
<td width="50%" valign="top">

### 💻 En el ordenador

**Windows:** descarga el instalador de [Releases](https://github.com/jlcmes/HojasTestBurbujas/releases), haz doble clic en `Instalar_Windows.bat` y arrastra los escaneos.

**LliureX / Linux / Mac:** ver [uso avanzado](TUTORIAL.md#parte-2--uso-avanzado-en-el-ordenador).

</td>
</tr>
</table>

📘 **¿Primera vez?** Sigue el [tutorial con un ejemplo completo paso a paso desde el móvil](TUTORIAL.md) (también en [PDF](Tutorial_corrector_OMR.pdf)).

📘 **Primera vegada?** Segueix el [tutorial en valencià](TUTORIAL_va.md) (també en [PDF](Tutorial_corrector_OMR_va.pdf)).

## Versión web para el móvil (nuevo en v1.4, beta)

👉 **[Abrir la versión web](https://jlcmes.github.io/HojasTestBurbujas/)** — no requiere instalación: basta con abrir el enlace en el navegador del móvil (Chrome en Android, Safari en iPhone).

Corrige con la **cámara del móvil**, sin instalar nada y sin enviar las fotos a ningún sitio: todo se procesa en el propio teléfono.

- **Escáner continuo:** apunta a la clave y ve pasando los exámenes; cada vez que la cámara ve las cuatro esquinas, lee la hoja sola, pita y muestra la nota.
- También admite **fotos sueltas y PDF** escaneados (y, en el ordenador, arrastrarlos a la página).
- Las hojas **sin número** se toman como clave; los modelos A–D se detectan solos.
- Penalización por fallo, revisión de cada hoja con las marcas coloreadas y **Excel** para descargar o compartir.
- Se puede **instalar como app** (menú del navegador → *Instalar aplicación* / *Añadir a pantalla de inicio*) y después funciona **sin conexión**.
- Funciona en Android y iPhone con un navegador actualizado. La primera vez descarga unos 16 MB.

El código de la versión web está en la carpeta `docs/`.

## Instalación en Windows (recomendada)

Pensada para cualquier docente, sin conocimientos técnicos ni permisos de administrador:

1. Descarga **`CorrectorHojaBurbujas_v1.4_Windows.zip`** de la sección [Releases](https://github.com/jlcmes/HojasTestBurbujas/releases).
2. Clic derecho → **Extraer todo**.
3. Doble clic en **`Instalar_Windows.bat`** (si sale *«Windows protegió su PC»*: **Más información → Ejecutar de todas formas**).

El instalador:

- instala **Python 3.13** solo para tu usuario si no tienes un Python compatible (3.10–3.13),
- descarga los componentes que necesita en un entorno propio, sin tocar nada más del equipo,
- crea el acceso directo **Corrector Hoja de Burbujas** en el Escritorio y en el menú Inicio,
- añade **Desinstalar Corrector Hoja de Burbujas** al menú Inicio.

El programa queda en `%LOCALAPPDATA%\CorrectorHojaBurbujas`. Para actualizar, basta con ejecutar el instalador de la versión nueva.

## Cómo se usa

1. Imprime una **hoja sin numerar** para la clave y el **pack numerado** para el alumnado (alumnos + 2 o 3 de reserva).
2. Rellena la clave con las respuestas correctas (la hoja del 10). Si hay varios modelos, una clave por modelo con su burbuja de **MODELO** marcada.
3. El alumnado hace el examen y marca su modelo.
4. Escanea o fotografía la clave y los exámenes: por separado o **todo junto en el mismo PDF**.
5. Abre **Corrector Hoja de Burbujas**, arrastra los archivos, elige la penalización y pulsa **Corregir**.
6. Descarga el **Excel** con las notas y revisa lo marcado en amarillo.

## Archivos

| Archivo | Qué es |
|---|---|
| `Hoja_respuestas_80.pdf`, `Hoja_respuestas_80_ABCDE.pdf` | Hojas sin numerar en castellano, A–D y A–E (para la **clave**) |
| `Full_respostes_80_ABCD.pdf`, `Full_respostes_80_ABCDE.pdf` | Fulls sense numerar en valencià, A–D i A–E (per a la **clau**) |
| `Hojas_numeradas_ABCD_001-030.pdf`, `Hojas_numeradas_ABCDE_001-030.pdf` | Packs de 30 hojas numeradas con QR, castellano |
| `Fulls_numerats_ABCD_001-030.pdf`, `Fulls_numerats_ABCDE_001-030.pdf` | Packs de 30 fulls numerats amb QR, valencià |
| `Instalar_Windows.bat`, `windows/` | Instalador para Windows, desinstalador e icono |
| `corrector_omr.py` | Corrector automático (ventana en el navegador o consola) |
| `layout_omr_v1.1_4.json`, `layout_omr_v1.1_5.json` | Posición exacta de cada burbuja; los usa el corrector |
| `Corregir.bat`, `corregir.sh` | Abren el corrector sin instalador (para quien ya tiene Python) |
| `bubblesheet.py`, `variants.py`, `numbered.py` | Generadores de las hojas |
| `TUTORIAL.md`, `Tutorial_corrector_OMR.pdf` | Tutorial para el profesorado con capturas (castellano) |
| `TUTORIAL_va.md`, `Tutorial_corrector_OMR_va.pdf` | Tutorial per al professorat (valencià) |
| `tutorial/` | Imágenes de los tutoriales |
| `ejemplo_resultados.xlsx` | Ejemplo del Excel que genera el corrector |

## La hoja

- **Datos personales** en un bloque propio (fácil de tapar para anonimizar): nombre y apellidos en cuadrícula, módulo/asignatura, grupo/curso y fecha.
- **Instrucciones** con ejemplos de marcas correctas (incluida la corrección con una X grande) e incorrectas.
- **Código de examen** (4 cifras) y **NIA** (8 cifras) con burbujas.
- Cabecera de respuestas con **nº de hoja**, **MODELO** (A–D), **RESPUESTAS** y **NOTA**.
- **80 preguntas** en un único bloque de 4 columnas.
- **QR** con el nº de hoja (solo en las hojas numeradas) y **marcas ArUco** en las esquinas para enderezar fotos torcidas o impresas con «ajustar a página».

Las hojas siguen siendo la **plantilla v1.1**: las que ya hayas impreso sirven con el corrector v1.4 (escritorio y web).

## El corrector

- **Dos formas de pasar la clave:** en un archivo aparte, o mezclada entre los exámenes en el mismo escaneo (las hojas sin número se toman como clave).
- **Varios modelos:** cada examen se corrige con la clave del modelo que marque el alumno.
- **Penalización por fallo:** no resta, 1, medio, un tercio, un cuarto u otro valor.
- Detecta solo si la hoja es de **4 o 5 opciones**.
- Una burbuja rellena con una **X grande** encima se considera anulada; las marcas dudosas se señalan para revisar.
- **Excel** con nº de hoja, columna *Alumno/a* para tu lista, modelo, NIA, código, aciertos, fallos, en blanco, nota y cada respuesta coloreada; pestañas *Claves* y *Leyenda*.
- **Imágenes de revisión** de cada hoja con los datos personales tapados.
- Abierto desde el acceso directo, **se cierra solo** al cerrar la pestaña del navegador.

### Uso avanzado (LliureX, Linux, Mac o consola)

```bash
pip install -r requirements.txt
python3 corrector_omr.py                       # ventana en el navegador
python3 corrector_omr.py --consola             # arrastrando archivos al terminal
python3 corrector_omr.py --claves claveA.jpg claveB.pdf --alumnos escaneos/ -o notas.xlsx --penalizacion 1/3
python3 corrector_omr.py --todo escaneo_completo.pdf -o notas.xlsx --penalizacion 1/4
```

En LliureX puede que tengas que usar `pip3`.

## Generar o modificar las hojas

```bash
python3 variants.py                    # las 4 hojas sin numerar
python3 numbered.py 30 1               # 30 hojas numeradas (castellano, A–D) desde la 1
python3 numbered.py 30 31              # siguiente pack: hojas 31 a 60
python3 numbered.py 30 1 va 5          # 30 fulls numerats (valencià, A–E)
python3 bubblesheet.py --help          # todas las opciones
```

## Historial de versiones

**v1.4**
- Corrección: el campo de penalización «Otro…» no se veía; ahora aparece y acepta el valor con o sin signo.
- Versión web para el móvil (PWA) en `docs/`: corrección con la cámara, escáner continuo, fotos y PDF, Excel, instalable y sin conexión. Usa el mismo método de lectura que el corrector de escritorio (OpenCV), con resultados idénticos en las pruebas.

**v1.2**
- Instalador para Windows: instala Python si hace falta, los componentes y el acceso directo **Corrector Hoja de Burbujas**; incluye desinstalador.
- El corrector se cierra solo al cerrar la pestaña del navegador.
- Tutorial actualizado con la instalación.

**v1.1**
- Esquinas ArUco, nº de hoja con QR, modelos A–D y bloque de datos personales separado.
- Corrector con ventana en el navegador, clave aparte o mezclada, penalizaciones prefijadas y Excel de resultados.
- Packs de 30 hojas numeradas en castellano y valenciano, A–D y A–E.

## Licencia

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Puedes usar, adaptar y compartir estas hojas y el programa citando la autoría y manteniendo la misma licencia.

> Versión de pruebas. Revisa siempre las hojas marcadas para revisar antes de dar las notas por buenas.
