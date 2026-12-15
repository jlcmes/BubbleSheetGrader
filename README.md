# Hojas de respuestas tipo test (OMR) · Fulls de respostes tipus test — v1.1

Hojas de respuestas para exámenes tipo test de **80 preguntas**, listas para imprimir en **A4**, y un **corrector automático** que las lee a partir de **fotos de móvil o escaneos** y devuelve un **Excel** con las notas. Todo funciona en tu ordenador: no se envía nada a internet ni a ninguna IA.

Hay versiones en **castellano** y **valenciano**, con **4 (A–D)** o **5 (A–E)** opciones por pregunta.

📘 **¿Primera vez?** Sigue el [tutorial paso a paso con capturas](TUTORIAL.md) (también en [PDF](Tutorial_corrector_OMR.pdf)).

## Archivos

| Archivo | Qué es |
|---|---|
| `Hoja_respuestas_80.pdf` | Hoja sin numerar en castellano, A–D (úsala para la **clave**) |
| `Hoja_respuestas_80_ABCDE.pdf` | Hoja sin numerar en castellano, A–E (úsala para la **clave**) |
| `Full_respostes_80_ABCD.pdf` | Full sense numerar en valencià, A–D (per a la **clau**) |
| `Full_respostes_80_ABCDE.pdf` | Full sense numerar en valencià, A–E (per a la **clau**) |
| `Hojas_numeradas_ABCD_001-030.pdf` | Pack de 30 hojas para el alumnado, castellano, A–D, numeradas 1–30 con QR |
| `Hojas_numeradas_ABCDE_001-030.pdf` | Pack de 30 hojas para el alumnado, castellano, A–E, numeradas 1–30 con QR |
| `Fulls_numerats_ABCD_001-030.pdf` | Pack de 30 fulls per a l'alumnat, valencià, A–D, numerats 1–30 amb QR |
| `Fulls_numerats_ABCDE_001-030.pdf` | Pack de 30 fulls per a l'alumnat, valencià, A–E, numerats 1–30 amb QR |
| `corrector_omr.py` | Corrector automático (ventana en el navegador o consola) |
| `Corregir.bat` / `corregir.sh` | Lanzadores del corrector con doble clic (Windows / Linux y macOS) |
| `layout_omr_v1.1_4.json`, `layout_omr_v1.1_5.json` | Posición exacta de cada burbuja; los usa el corrector |
| `bubblesheet.py`, `variants.py`, `numbered.py` | Generadores de las hojas |
| `ejemplo_resultados.xlsx` | Ejemplo del Excel que genera el corrector |
| `TUTORIAL.md`, `Tutorial_corrector_OMR.pdf`, `tutorial/` | Tutorial para el profesorado con capturas |

## La hoja

- **Datos personales** en un bloque propio (fácil de tapar para anonimizar): nombre y apellidos en cuadrícula (mayúsculas, una letra por casilla, con espacios), módulo/asignatura, grupo/curso y fecha.
- **Instrucciones** y ejemplos de marcas correctas (incluida la corrección con una X grande) e incorrectas.
- **Código de examen** (4 cifras) y **NIA** (8 cifras) con casillas y burbujas.
- Una **línea gruesa** separa la cabecera del bloque de respuestas.
- **Cabecera de respuestas**: nº de hoja, **MODELO** (A–D), RESPUESTAS y casilla de **NOTA**.
- **80 preguntas** en un único bloque de 4 columnas, con bandas sombreadas cada 5.
- **QR** abajo en el centro con el nº de hoja (solo en las hojas numeradas).
- **Marcas ArUco** en las cuatro esquinas: permiten enderezar la foto y saber su orientación, aunque la hoja se haya impreso con «ajustar a página».

### Formas de identificar al alumnado

| Modo | Datos personales | Nº de hoja / QR | NIA |
|---|:---:|:---:|:---:|
| **Completo** | ✔ | ✔ | ✔ |
| **Anónimo con hojas numeradas** | — | ✔ | opcional |
| **Anónimo con NIA** | — | — | ✔ |

Con las hojas numeradas, apunta qué número recibe cada alumno/a: el Excel tiene una columna *Alumno/a* para pegar esa correspondencia.

### Recomendaciones de impresión

- Mejor al 100 %, aunque «ajustar a página» también funciona.
- Papel blanco; evita fotocopias de fotocopias.
- Para las fotos: hoja plana, buena luz y las **cuatro esquinas visibles**.

## Corrector automático

### Instalación (una sola vez)

1. Instala Python 3 (en Windows, marca «Add Python to PATH»).
2. En la carpeta del repositorio:

```bash
pip install -r requirements.txt
```

### 1. La hoja clave

Rellena una **hoja sin numerar** (sin QR) con las respuestas correctas, la que tendría un **10**. Así la clave no gasta ningún número del pack de alumnos. Usa la misma variante que el alumnado (idioma da igual; 4 o 5 opciones, igual). Las preguntas que dejes en blanco en la clave no cuentan.

- **Examen único**: una sola clave; no hace falta marcar el modelo.
- **Varios modelos**: una clave por modelo, con su burbuja de **MODELO** (A, B, C o D) rellena. Cada alumno se corrige con la clave del modelo que marque.

### 2. Corregir con la ventana (recomendado)

Doble clic en `Corregir.bat` (Windows) o `corregir.sh` (Linux/macOS), o bien:

```bash
python3 corrector_omr.py
```

Se abre una página en el navegador (funciona sin internet, solo en tu ordenador):

1. Elige cómo has escaneado:
   - **Por separado:** arrastra la clave o las claves (el corrector detecta el modelo marcado; puedes cambiarlo) y, aparte, los exámenes.
   - **Todo junto:** arrastra un único escaneo con la clave mezclada entre los exámenes. Las hojas **sin número** se toman como clave.
2. Elige la **penalización por fallo**: no resta, 1, medio, un tercio, un cuarto u otro valor.
3. Pulsa **Corregir**, **descarga el Excel** y, si quieres, las imágenes de revisión.

### 3. Corregir desde la consola

Arrastrando los archivos a la ventana del terminal:

```bash
python3 corrector_omr.py --consola
```

O con parámetros, para automatizar:

```bash
python3 corrector_omr.py --claves clave.jpg --alumnos escaneos/ -o notas.xlsx
python3 corrector_omr.py --claves claveA.jpg claveB.pdf --alumnos lote.pdf -o notas.xlsx --penalizacion 1/3
python3 corrector_omr.py --todo escaneo_completo.pdf -o notas.xlsx --penalizacion 1/4   # clave mezclada
```

### Qué devuelve

- **Excel** con una fila por hoja: nº de hoja, *Alumno/a* (para rellenar), modelo, NIA, código de examen, aciertos, fallos, en blanco, **nota** sobre 10, avisos para revisar y la respuesta de cada pregunta coloreada (verde = bien, rojo = mal, gris = en blanco, amarillo = revisar). Incluye las pestañas *Claves* y *Leyenda*.
- **Imágenes de revisión** de cada hoja enderezada, con los datos personales tapados y las marcas coloreadas.

### Cómo corrige

- Detecta solo si la hoja es de 4 o 5 opciones (por el QR o por la posición de los óvalos impresos).
- Una burbuja rellena con una **X grande** encima se considera anulada.
- Si la clave tiene varias respuestas correctas en una pregunta, hay que marcar exactamente esas.
- Las marcas dudosas o tachadas se señalan en amarillo para que las revises.

> Versión de pruebas. Revisa siempre las hojas marcadas para revisar antes de dar las notas por buenas.

## Generar o modificar las hojas

```bash
python3 variants.py                    # las 4 hojas sin numerar
python3 numbered.py 30 1               # 30 hojas numeradas (castellano, A–D) desde la 1
python3 numbered.py 30 31              # siguiente pack: hojas 31 a 60
python3 numbered.py 30 31 va 5         # 30 fulls numerats (valencià, A–E) des del 31
python3 bubblesheet.py --help          # todas las opciones
```

Cada vez que se genera una hoja se actualiza su `layout_omr_v1.1_<n>.json`.

## Cambios en la v1.1

- Esquinas con marcas ArUco, nº de hoja con QR y modelos A–D.
- Datos personales en un bloque separado y línea de separación con las respuestas.
- Bloque de respuestas único con cabecera integrada (nº, modelo, nota).
- Corrector automático con ventana en el navegador, modo consola y Excel de resultados.

## Licencia

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Puedes usar, adaptar y compartir estas hojas citando la autoría y manteniendo la misma licencia.
