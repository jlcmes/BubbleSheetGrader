# Tutorial: corregir un examen tipo test con las hojas de burbujas

*[Versió en valencià](TUTORIAL_va.md) · [English version](TUTORIAL_en.md)*

Guía para el profesorado, en dos partes:

- **[Parte 1 · Uso rápido con el móvil](#parte-1--uso-rápido-con-el-móvil-sin-instalar-nada)**: sin instalar nada. Un ejemplo completo, paso a paso, de imprimir las hojas a descargar el Excel.
- **[Parte 2 · Uso avanzado en el ordenador](#parte-2--uso-avanzado-en-el-ordenador)**: instalar el corrector en Windows o en LliureX/Linux para corregir lotes escaneados en PDF.

En ningún caso se envía nada a internet ni a ninguna IA: todo se procesa en tu móvil o en tu ordenador.

<p align="center"><img src="tutorial/qr_version_web.png" alt="QR de la versión web" width="220"><br>
<b>Versión web:</b> <a href="https://jlcmes.github.io/BubbleSheetGrader/">jlcmes.github.io/BubbleSheetGrader</a></p>

---

# Parte 1 · Uso rápido con el móvil (sin instalar nada)

**Ejemplo:** un examen de **20 preguntas**, con un solo modelo, para un grupo de 4 alumnos. Con más alumnos o más preguntas se hace exactamente igual.

**Qué necesitas:** el móvil (Chrome en Android o Safari en iPhone) y una impresora.

## Paso 1 · Imprime las hojas

Hay **dos tipos de hoja** y es importante no confundirlas:

![Hoja sin número para la clave y hoja numerada para los alumnos](tutorial/hojas_clave_vs_alumnos.png)

| Para quién | Qué archivo | Cómo se reconoce | Cuántas |
|---|---|---|---|
| **Tú: la clave** | `Hoja_respuestas_80.pdf` | Recuadros de número y de código de barras **vacíos** | 1 (una por modelo si hay varios) |
| **Los alumnos** | `Hojas_numeradas_ABCD_001-060.pdf` | Cada hoja con su **número** y su **código de barras** (bloques negros) al lado | una por alumno (mejor: la de **su número de lista**) + 2 o 3 de reserva. Trae 60: al imprimir, pon **solo las páginas que necesites** (por ejemplo, 1-28) |

En el ejemplo, para 4 alumnos imprimimos 1 hoja sin número y las hojas numeradas **1 a 6**. Si alguien se equivoca, le das otra; las que sobren no afectan a nada.

> Las hojas están en el repositorio, en la carpeta [util/castellano](util/castellano), y en la sección [Releases](https://github.com/jlcmes/BubbleSheetGrader/releases). Hay versiones en castellano, en [valenciano](util/valencia) y en [inglés](util/english), con 4 (A–D) o 5 (A–E) opciones. La clave y las de los alumnos tienen que tener **el mismo número de opciones**; el idioma da igual.

## Paso 2 · Rellena la clave

En la **hoja sin número**, rellena las respuestas correctas de tus 20 preguntas: es la hoja que sacaría un **10** (escribir el 10 en NOTA es opcional).

![Clave rellenada: hoja sin número, preguntas 1 a 20](tutorial/ej_clave.png)

- Las preguntas que dejes en blanco **no cuentan**: aquí, solo cuentan las 20 primeras.
- Con un solo modelo, **no marques nada en MODELO**.
- Si te equivocas al rellenar la clave, **tacha con una X** la burbuja equivocada y rellena la buena, igual que los alumnos.
- Si una pregunta tiene **varias respuestas correctas**, rellénalas todas. Marcarlas todas siempre es acierto; si el alumno marca **solo parte** de ellas, tú decides en **Más opciones** (paso 8) si es fallo, acierto, la parte proporcional o ni suma ni resta.
- Todas las preguntas valen lo mismo.

## Paso 3 · El examen

Reparte las hojas numeradas. Cada alumno/a escribe su nombre y rellena sus respuestas **rellenando la burbuja entera** (si rodea la letra con un círculo o pone un ✓, no se lee bien). Para cambiar una respuesta, tacha la marcada con una **X grande** y rellena la nueva. Con lápiz, que sea **2B** y bien marcado.

> 💡 **Truco para pasar las notas en un minuto:** da a cada alumno/a la hoja con **su número de lista** (el orden de ITACA o de Aules). El programa identifica cada hoja por su **número** (el nombre escrito a mano no lo lee). Si además pegas tu lista de clase en **Más opciones** (paso 8), verás el nombre junto a cada nota y el Excel saldrá con los nombres y en el orden de tu lista. Si falta alguien, su fila sale como **No presentado** y la lista no se descuadra.

El **NIA** y el **código de examen** son **opcionales**: si no los usas, di que los dejen en blanco.

![Hoja de la alumna nº 1 rellenada](tutorial/ej_alumno.png)

> Si no usas el truco del número de lista, apunta qué número de hoja recibe cada alumno/a.

## Paso 4 · Abre la versión web en el móvil

Escanea el QR o abre **[jlcmes.github.io/BubbleSheetGrader](https://jlcmes.github.io/BubbleSheetGrader/)**. No hay que instalar nada. La primera vez tarda unos segundos en preparar el lector (descarga unos 16 MB); cuando desaparece el aviso amarillo, ya está lista.

<p align="center"><img src="tutorial/web_01_inicio.png" alt="Pantalla inicial de la versión web" width="320"></p>

> **Opcional:** en el menú del navegador, **Instalar aplicación** o **Añadir a pantalla de inicio**. Así la tendrás como una app y funcionará sin conexión.

## Paso 5 · Escanea la clave

Pulsa **🎥 Escáner continuo** y permite el uso de la cámara. Pon la **clave** sobre la mesa y encuádrala con sus **cuatro esquinas negras** dentro de la pantalla. Cuando las ve, el recuadro se pone verde, pita y la lee sola:

<p align="center"><img src="tutorial/web_02_escaner_clave.png" alt="El escáner ha leído la clave" width="320"></p>

La app sabe que es la clave porque es una hoja **sin número**.

## Paso 6 · Pasa los exámenes

Retira la clave y ve poniendo los exámenes uno a uno. Con cada hoja suena un pitido y aparece **su número y su nota**:

<p align="center"><img src="tutorial/web_03_escaner_hoja.png" alt="El escáner ha leído la hoja 1: nota 9" width="320"></p>

Cuando acabes, pulsa **Terminar**. Si pasas una hoja dos veces, se queda la última lectura.

> **¿Prefieres fotos?** En lugar del escáner continuo puedes usar **📷 Hacer foto** (una hoja cada vez) o **📁 Fotos o PDF** (fotos que ya tengas o un PDF escaneado). El resultado es el mismo.

## Paso 7 · Mira los resultados

Arriba aparece la clave leída (aquí, 20 preguntas y examen único) y debajo la nota de cada hoja, con la media, los aprobados y los suspensos:

<p align="center"><img src="tutorial/web_04_clave.png" alt="Clave leída: 20 preguntas" width="380"></p>
<p align="center"><img src="tutorial/web_05_resultados.png" alt="Notas de las 4 hojas" width="380"></p>

## Paso 8 · Elige cómo se calcula la nota

Elige cuánto resta cada fallo. Las notas **se recalculan al momento**; aquí, con **un tercio**, la hoja 1 pasa de 9 a 8,67:

<p align="center"><img src="tutorial/web_06_penalizacion.png" alt="Opciones de penalización" width="380"></p>

| Opción | Qué significa |
|---|---|
| **No resta** | los fallos no restan |
| **1 fallo = −1 acierto** | cada fallo anula un acierto |
| **Medio** | cada fallo resta medio acierto |
| **Un tercio** | lo habitual con 4 opciones (A–D) |
| **Un cuarto** | lo habitual con 5 opciones (A–E) |
| **Otro…** | escribe tú cuánto resta, en positivo: `0,2` o `1/5` |

Debajo, en **Más opciones**, puedes cambiar:

- **Nota sobre:** 10 por defecto; pon 100, 20… si evalúas sobre otra nota.
- **Redondeo:** sin redondear, a 1 decimal, a cuartos, a medios puntos o a enteros.
- **Preguntas con varias correctas:** qué pasa si el alumno marca solo parte de ellas: es fallo (resta), es acierto, suma la parte proporcional sin restar, o ni suma ni resta.
- **Lista de clase:** pega los nombres, uno por línea, en el orden de los números de hoja (cópialos de ITACA o de Aules). Cada nota aparece con su nombre, y el Excel también.

<p align="center"><img src="tutorial/web_10_mas_opciones.png" alt="Más opciones con la lista de clase pegada" width="380"></p>
<p align="center"><img src="tutorial/web_11_resultados_nombres.png" alt="Notas con el nombre de cada alumno" width="380"></p>

## Paso 9 · Revisa una hoja

Toca una hoja de la lista para verla con las marcas en colores: **verde** bien, **rojo** mal, **amarillo** la correcta que no marcó, **gris** tachada y **naranja** dudosa. Los datos personales salen tapados.

<p align="center"><img src="tutorial/web_07_revision.png" alt="Revisión de la hoja 3" width="320"></p>

Si una hoja aparece con **⚠ revisar** (tachaduras, marcas flojas, letras rodeadas, modelo sin marcar…), compruébala aquí antes de dar la nota por buena. Para las preguntas dudosas aparecen unos botones **A B C D / En blanco**: mira la imagen, toca la respuesta que vale y la nota se recalcula sola (en el Excel queda anotado como *corregidas a mano*).

Debajo puedes corregir también:

- **Cualquier otra pregunta:** escribe su número en **Corregir otra pregunta** y pulsa **Corregir**; aparecen sus botones.
- **El nº de hoja**, si el código de barras (o el QR de las hojas antiguas) no se ha podido leer.
- **El modelo**, si el alumno no lo marcó o marcó uno equivocado.

<p align="center"><img src="tutorial/web_12_corregir.png" alt="Corregir a mano preguntas, nº de hoja y modelo" width="320"></p>

La imagen de cada hoja se guarda en el móvil: aunque recargues la página o cierres el navegador, podrás seguir revisándola.

## Paso 10 · Descarga el Excel

Abajo tienes **⬇ Excel** para descargarlo y **Compartir** para enviarlo por correo, Drive, etc.

<p align="center"><img src="tutorial/web_08_barra.png" alt="Botones Excel, Compartir y Nueva" width="320"></p>

![Excel de resultados del ejemplo](tutorial/web_09_excel.png)

- Una fila por hoja, ordenada por **nº de hoja**.
- Si falta algún número, aparece su fila como **No presentado**: así puedes copiar la columna **Nota** y pegarla junto a tu lista sin que se descuadre.
- La columna **Alumno/a** sale con los nombres si pegaste la lista de clase; si no, está vacía para que pegues tu lista.
- Una hoja **sin ninguna respuesta** sale con un 0 y el aviso *hoja en blanco (¿no presentado?)*, y no cuenta en la media.
- Cada pregunta está coloreada: **verde** bien, **rojo** mal, **gris** en blanco, **amarillo** revisar.
- Las pestañas **Claves** y **Leyenda** recogen la clave y cómo se calcula la nota.
- **Guarda el Excel:** es tu prueba si hay una reclamación (se ve cada respuesta del alumno y la clave usada).
- El Excel tiene datos personales y notas: guárdalo en el OneDrive o en el Aules del centro, **no lo envíes por WhatsApp** ni lo dejes en un Drive personal.

Para corregir otro grupo, pulsa **Nueva**. Si cierras el navegador a medias, la corrección se recupera al volver a abrir la página, con sus imágenes.

## Si hay varios modelos de examen

1. Rellena **una clave por modelo** (en hojas sin número) y marca en cada una su burbuja de **MODELO** (A, B, C o D).
2. Diles que marquen en su hoja el **MODELO** de su examen (la instrucción 4 de la hoja dice que solo lo hagan si se lo pides).
3. Escanea primero todas las claves y después los exámenes. Cada examen se corrige con la clave de su modelo.
4. Si te olvidas de una clave, las hojas de ese modelo salen con el aviso *no hay clave del modelo X* (o *modelo B, pero solo hay clave del modelo A*). Escanea la clave que falta y se corrigen solas.

---

# Parte 2 · Uso avanzado en el ordenador

Útil si escaneas los exámenes en lote con la fotocopiadora (un PDF con todas las hojas) o prefieres trabajar en el ordenador. Funciona igual que la versión web y genera el mismo Excel.

## Instalar en Windows

No hace falta saber de informática ni ser administrador del equipo.

1. Descarga **`CorrectorHojaBurbujas_Windows.zip`** desde [Releases](https://github.com/jlcmes/BubbleSheetGrader/releases).
2. Clic derecho sobre el ZIP → **Extraer todo…** → **Extraer**. Es importante descomprimirlo: si lo abres sin extraer, no funciona.
3. En la carpeta extraída, doble clic en **`Instalar_Windows.bat`**.
   - Si aparece *«Windows protegió su PC»*, pulsa **Más información** y luego **Ejecutar de todas formas**.
4. La ventana lo hace todo sola: instala Python si no lo tienes, descarga los componentes y crea el acceso directo. **No la cierres** hasta que ponga *Instalación terminada*.

![Instalador](tutorial/00_instalador.png)

Al terminar tendrás en el Escritorio y en el menú Inicio el acceso directo **Corrector Hoja de Burbujas**:

![Acceso directo en el Escritorio](tutorial/04_acceso_directo.png)

> - Necesita internet solo durante la instalación.
> - **Actualizar:** ejecuta el `Instalar_Windows.bat` de la versión nueva.
> - **Quitarlo:** menú Inicio → **Desinstalar Corrector Hoja de Burbujas**.

## Instalar en LliureX o Linux

1. Descarga **[`CorrectorHojaBurbujas_Linux.zip`](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Linux.zip)** y descomprímelo (clic derecho → **Extraer aquí**).
2. Entra en la carpeta y abre **`Instalar_Linux.sh`**: doble clic y, si pregunta, **Ejecutar**. Si se abre como texto, abre una terminal en la carpeta y escribe `sh Instalar_Linux.sh`.
3. Espera a que termine: la primera vez prepara sus componentes, tarda unos minutos y necesita internet. **No pide contraseña de administrador** ni toca el Python del sistema, así que funciona en LliureX 23 y Ubuntu 24.04, donde `pip install` está bloqueado.
4. Abre el corrector desde el menú de aplicaciones (**Educación → Corrector Hoja de Burbujas**) o con el icono del **Escritorio**. Si el icono pide confirmación la primera vez, elige **Confiar y ejecutar**.

Para desinstalarlo, ejecuta `~/.local/share/corrector-hoja-burbujas/app/desinstalar.sh`. Tus Excel y tus escaneos no se borran.

**Mac:** descarga el repositorio (**Code → Download ZIP**), descomprímelo y, en una terminal dentro de la carpeta, escribe `sh corregir.sh`. La primera vez prepara sus componentes.

## Usar el corrector del ordenador

Se abre en el navegador (sin internet: la página la sirve tu propio ordenador). Arriba eliges cómo has escaneado:

![Pantalla inicial del corrector de escritorio](tutorial/05_inicio.png)

**Clave y exámenes por separado**

1. Arrastra la clave (o una por modelo) al recuadro **1. Hoja(s) clave**. Se muestra el modelo detectado; puedes cambiarlo.

![Arrastrando la clave](tutorial/06_arrastrar_clave.png)
![Claves cargadas: modelo A y modelo B](tutorial/07_claves_cargadas.png)

2. Arrastra al recuadro **2. Exámenes de los alumnos** todos los escaneos a la vez (PDF de muchas páginas, fotos o una mezcla).

![Exámenes cargados](tutorial/08_examenes_cargados.png)

3. Elige la penalización y, si quieres, abre **Más opciones** (nota sobre, redondeo, varias correctas y lista de clase, igual que en el móvil). Pulsa **Corregir**. Después, **Descargar Excel** y, si quieres, **Imágenes de revisión** (.zip con cada hoja corregida).

![Más opciones en el corrector del ordenador](tutorial/14_mas_opciones.png)

![Resultados de la corrección](tutorial/09_resultados.png)
![Excel de resultados](tutorial/10_excel.png)
![Imagen de revisión](tutorial/11_revision.png)

**Todo junto en el mismo escaneo**

Mete la clave entre los exámenes y escanéalo todo en un único PDF. Pulsa **Todo junto en el mismo escaneo**, arrastra el PDF y corrige. El corrector separa solo las claves (las hojas sin número) y te dice en qué página las ha encontrado.

![Modo todo junto](tutorial/12_todo_junto.png)
![Claves encontradas dentro del escaneo](tutorial/13_todo_junto_resultados.png)

Cuando termines, cierra la pestaña: el corrector se cierra solo al cabo de un par de minutos.

**Desde la terminal**

```bash
python3 corrector_omr.py --consola                       # te pide que arrastres los archivos
python3 corrector_omr.py --claves clave.jpg --alumnos escaneos/ -o notas.xlsx --penalizacion 1/3
python3 corrector_omr.py --todo escaneo_completo.pdf -o notas.xlsx
python3 corrector_omr.py --claves clave.jpg --alumnos escaneos/ --lista lista.txt --sobre 10 --redondeo 0.5 --varias cualquiera
```

`--lista` admite un TXT o CSV con un nombre por línea, o un Excel (primera columna).

---

# Problemas frecuentes

| Qué pasa | Qué hacer |
|---|---|
| El escáner no detecta la hoja | Que se vean **las cuatro esquinas negras** dentro de la pantalla, con buena luz y la hoja plana. Aléjate un poco. |
| *no se encuentran las marcas de las esquinas* | Repite la foto o el escaneo con las cuatro esquinas visibles. |
| Un examen aparece como clave | Se ha usado una hoja sin número para un alumno. En la revisión, pulsa **Es un examen** y escribe su **Nº de hoja**. (Si el alumno rellenó el NIA, el programa ya lo trata como examen.) |
| *modelo sin marcar* | El alumno no marcó el modelo: elígelo en la revisión de su hoja (**Modelo**). |
| *no hay clave del modelo X* / *Hay dos claves del modelo X* | Falta la clave de ese modelo, o dos claves tienen el mismo MODELO marcado. |
| *ver preguntas …* | Tachaduras o marcas flojas: compruébalas en la revisión. |
| Nº de hoja vacío / *código de barras no leído* / *QR no leído* | El código de barras (bloques negros junto al número) está tapado o garabateado; en las hojas antiguas, el QR. La nota sí se calcula. En el móvil, escribe el número en la revisión (**Nº de hoja**); en el ordenador, en la columna del Excel. |
| *hay hojas de los modelos A y B, pero una sola clave sin modelo* | Hay exámenes de varios modelos y solo una clave sin el MODELO marcado. Escanea la clave de cada modelo con su burbuja de MODELO marcada. |
| Se ha quedado fuera una esquina de la hoja | Normalmente la lee igual, con las marcas negras de los lados (sale el aviso *faltan marcas de esquina*: revísala). Si avisa *preguntas … fuera de la foto*, repite la foto con la hoja entera. |
| *escaneo en blanco y negro* | Repite el escaneo **en escala de grises**: en blanco y negro se pierden las marcas flojas. |
| *modelo B, pero solo hay clave del modelo A* | Falta la clave del modelo B: escanéala y la hoja se corrige sola. |
| *hoja en blanco (¿no presentado?)* | La hoja no tiene ninguna respuesta. Si el alumno/a no hizo el examen, quítala. |
| Quiero **anular una pregunta** | Toca la clave, escribe el número de la pregunta en **Corregir otra pregunta** y pulsa **En blanco**: las notas se recalculan sobre una pregunta menos. (En el ordenador: escanea una clave igual dejando esa pregunta en blanco.) |
| Escaneo con la fotocopiadora | Escanea **en escala de grises** (no en blanco y negro): en blanco y negro se pierden las marcas a lápiz y en tinta clara. |
| Marcas a lápiz que salen en blanco | Pide lápiz **2B** bien marcado, o bolígrafo negro o azul oscuro. Revisa las hojas con ⚠. |
| *Windows protegió su PC* | **Más información → Ejecutar de todas formas**. |
| *Falta el archivo…* (instalador) | No has descomprimido el ZIP: clic derecho → **Extraer todo**. |
| *No se han podido descargar los componentes* | La red del centro puede bloquear las descargas. Prueba en otra red o usa la versión web. |

El instalador de Windows guarda un registro en `%TEMP%\CorrectorHojaBurbujas_instalacion.log`, útil si necesitas ayuda.
