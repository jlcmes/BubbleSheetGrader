<<<<<<< HEAD
# Hojas de respuestas tipo test (OMR) · Fulls de respostes tipus test — v1.1

Hojas de respuestas para exámenes tipo test de **80 preguntas**, listas para imprimir en **A4**, y un **corrector automático** que las lee a partir de **fotos de móvil o escaneos** y devuelve un **Excel** con las notas. Todo funciona en tu ordenador: no se envía nada a internet ni a ninguna IA.
=======
# Hojas de respuestas tipo test (OMR) · Fulls de respostes tipus test

Hojas de respuestas para exámenes tipo test de **80 preguntas**, listas para imprimir en **A4** y pensadas para **corregirse con la cámara** (móvil, tablet o webcam) mediante lectura óptica de marcas (OMR). Su diseño sigue el de las hojas de respuestas de los exámenes oficiales estandarizados: burbujas ovaladas con la letra dentro, códigos rellenados en burbujas y marcas de referencia en las esquinas.
>>>>>>> 90aac545e3b2073fbe3f2d341d350e3ef5b55ddf

Hay versiones en **castellano** y **valenciano**, con **4 (A–D)** o **5 (A–E)** opciones por pregunta.

## Archivos

<<<<<<< HEAD
| Archivo | Qué es |
|---|---|
| `Hoja_respuestas_80.pdf` | Hoja en castellano, A–D |
| `Hoja_respuestas_80_ABCDE.pdf` | Hoja en castellano, A–E |
| `Full_respostes_80_ABCD.pdf` | Full en valencià, A–D |
| `Full_respostes_80_ABCDE.pdf` | Full en valencià, A–E |
| `Hojas_numeradas_ABCD_001-030.pdf` | 30 hojas en castellano, A–D, numeradas del 1 al 30 con QR |
| `corrector_omr.py` | Corrector automático (ventana en el navegador o consola) |
| `Corregir.bat` / `corregir.sh` | Lanzadores del corrector con doble clic (Windows / Linux y macOS) |
| `layout_omr_v1.1_4.json`, `layout_omr_v1.1_5.json` | Posición exacta de cada burbuja; los usa el corrector |
| `bubblesheet.py`, `variants.py`, `numbered.py` | Generadores de las hojas |
| `ejemplo_resultados.xlsx` | Ejemplo del Excel que genera el corrector |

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

Rellena una hoja con las respuestas correctas, la que tendría un **10**. Las preguntas que dejes en blanco en la clave no cuentan.

- **Examen único**: una sola clave; no hace falta marcar el modelo.
- **Varios modelos**: una clave por modelo, con su burbuja de **MODELO** (A, B, C o D) rellena. Cada alumno se corrige con la clave del modelo que marque.

### 2. Corregir con la ventana (recomendado)

Doble clic en `Corregir.bat` (Windows) o `corregir.sh` (Linux/macOS), o bien:

```bash
python3 corrector_omr.py
```

Se abre una página en el navegador (funciona sin internet, solo en tu ordenador):

1. **Arrastra la clave o las claves.** El corrector detecta el modelo marcado en cada una; puedes cambiarlo en el desplegable.
2. **Arrastra los exámenes** de los alumnos: fotos o PDF (un PDF puede tener muchas páginas).
3. Indica si **restas por fallo** y pulsa **Corregir**.
4. **Descarga el Excel** y, si quieres, las imágenes de revisión.

### 3. Corregir desde la consola

Arrastrando los archivos a la ventana del terminal:

```bash
python3 corrector_omr.py --consola
```

O con parámetros, para automatizar:

```bash
python3 corrector_omr.py --claves clave.jpg --alumnos escaneos/ -o notas.xlsx
python3 corrector_omr.py --claves claveA.jpg claveB.pdf --alumnos lote.pdf -o notas.xlsx --penalizacion 0.33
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
python3 numbered.py 30 31 va 5         # 30 fulls numerats (valencià, A–E) des del 31
python3 bubblesheet.py --help          # todas las opciones
```

Cada vez que se genera una hoja se actualiza su `layout_omr_v1.1_<n>.json`.

## Cambios en la v1.1

- Esquinas con marcas ArUco, nº de hoja con QR y modelos A–D.
- Datos personales en un bloque separado y línea de separación con las respuestas.
- Bloque de respuestas único con cabecera integrada (nº, modelo, nota).
- Corrector automático con ventana en el navegador, modo consola y Excel de resultados.
=======
| Archivo | Idioma | Opciones |
|---|---|---|
| `Hoja_respuestas_80.pdf` | Castellano | A–D |
| `Hoja_respuestas_80_ABCDE.pdf` | Castellano | A–E |
| `Full_respostes_80_ABCD.pdf` | Valencià | A–D |
| `Full_respostes_80_ABCDE.pdf` | Valencià | A–E |

## Qué incluye cada hoja

- **Datos personales**: nombre y apellidos en cuadrícula (una letra en mayúscula por casilla), grupo/curso, módulo/asignatura y fecha.
- **Instrucciones** para el alumnado y ejemplos de marcas correctas e incorrectas.
- **Código de examen**: 4 cifras con casillas para escribirlas y burbujas del 0 al 9 (hasta 10 000 modelos distintos).
- **NIA**: 8 cifras con casillas y burbujas (número de identificación del alumno/a).
- **Respuestas**: 80 preguntas en 4 columnas de 20, con bandas sombreadas cada 5 preguntas.
- **Casilla de NOTA** junto a la cabecera de respuestas.
- **Marcas de lectura**:
  - 4 cuadrados negros en las esquinas para corregir la perspectiva de la foto.
  - Una marca pequeña de orientación arriba a la izquierda.
  - Marcas de sincronización a ambos lados de cada fila de respuestas.

## Formas de uso

La misma hoja sirve para tres formas de identificar al alumno/a, según lo que prefiera el profesor/a:

| Modo | Datos personales | Código de examen | NIA |
|---|:---:|:---:|:---:|
| **Completo** | ✔ | ✔ | ✔ |
| **Nominal** | ✔ | ✔ | — |
| **Anónimo** | — | ✔ | ✔ |

El **código de examen** se rellena siempre, porque es lo que indica qué plantilla de soluciones hay que aplicar cuando cada alumno/a tiene un modelo diferente. El **NIA** permite identificar al alumno/a sin tener que leer la letra a mano, así que es útil para corregir de forma anónima o asociar las notas automáticamente.

Las hojas no limitan el número de marcas por pregunta. Si un examen tiene preguntas con varias respuestas correctas, se pueden marcar varias burbujas.

## Recomendaciones de impresión

- Imprime al **100 %** (sin "ajustar a página") y a una sola cara.
- Usa papel blanco y **no fotocopies una fotocopia**: los bordes de las marcas se degradan.
- Se puede imprimir en blanco y negro. Las burbujas están en gris claro para que las marcas del alumnado contrasten.
- Para escanear, la hoja debe estar plana, bien iluminada y con las **cuatro esquinas negras visibles**.

## Instrucciones para el alumnado (resumen)

1. No doblar, no arrugar y no escribir fuera de los espacios indicados.
2. Usar bolígrafo negro/azul o lápiz HB/2B para rellenar las respuestas.
3. Rellenar **completamente** el óvalo de la respuesta.
4. Escribir el código del examen y el NIA, y rellenar las burbujas correspondientes.
>>>>>>> 90aac545e3b2073fbe3f2d341d350e3ef5b55ddf

## Licencia

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Puedes usar, adaptar y compartir estas hojas citando la autoría y manteniendo la misma licencia.
