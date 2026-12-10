# Hojas de respuestas tipo test (OMR) · Fulls de respostes tipus test

Hojas de respuestas para exámenes tipo test de **80 preguntas**, listas para imprimir en **A4** y pensadas para **corregirse con la cámara** (móvil, tablet o webcam) mediante lectura óptica de marcas (OMR). Su diseño sigue el de las hojas de respuestas de los exámenes oficiales estandarizados: burbujas ovaladas con la letra dentro, códigos rellenados en burbujas y marcas de referencia en las esquinas.

Hay versiones en **castellano** y **valenciano**, con **4 (A–D)** o **5 (A–E)** opciones por pregunta.

## Archivos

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

## Regenerar o modificar las hojas

Las hojas se generan con Python y [ReportLab](https://www.reportlab.com/):

```bash
pip install reportlab
python3 bubblesheet.py   # Hoja_respuestas_80.pdf (castellano, A–D)
python3 variants.py      # versiones A–E y en valenciano
```

- `bubblesheet.py` contiene la plantilla base: medidas, posiciones y textos. Todas las medidas están en milímetros.
- `variants.py` parte de esa plantilla y aplica las traducciones al valenciano y el cambio a 5 opciones.

## Próximos pasos

- Corrector por cámara que lea el código de examen, el NIA y las respuestas.
- Generación de exámenes únicos por alumno/a en Moodle a partir de varios modelos, con su plantilla de soluciones por código de examen.

## Licencia

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Puedes usar, adaptar y compartir estas hojas citando la autoría y manteniendo la misma licencia.
