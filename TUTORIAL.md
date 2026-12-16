# Tutorial: corregir un examen tipo test con las hojas de burbujas

Guía paso a paso para el profesorado. En unos 10 minutos tendrás el Excel con las notas de todo el grupo, sin pasar nada por internet.

**Qué necesitas**

- Un ordenador con **Windows** (para LliureX, Linux o Mac, ver el final).
- Las hojas del repositorio: una **sin numerar** para la clave y un **pack numerado** para el alumnado.
- Un escáner o el móvil (una app de escaneo a PDF va muy bien).

---

## Paso 0 · Instala el corrector (solo la primera vez)

No hace falta saber nada de informática ni ser administrador del equipo.

1. Descarga **`CorrectorHojaBurbujas_v1.4_Windows.zip`** desde la página de [Releases del repositorio](https://github.com/jlcmes/HojasTestBurbujas/releases).
2. Haz clic derecho sobre el ZIP → **Extraer todo…** → **Extraer**. Es importante descomprimirlo: si lo abres sin extraer, no funciona.
3. En la carpeta extraída, haz doble clic en **`Instalar_Windows.bat`**.
   - Si aparece un aviso azul *«Windows protegió su PC»*, pulsa **Más información** y luego **Ejecutar de todas formas**.
4. Se abre una ventana que lo hace todo sola: instala Python si no lo tienes, descarga los componentes y crea el acceso directo. Tarda unos minutos la primera vez. **No la cierres** hasta que ponga *Instalación terminada*.

![Instalador](tutorial/00_instalador.png)

Al terminar tendrás en el Escritorio (y en el menú Inicio) el acceso directo **Corrector Hoja de Burbujas**:

![Acceso directo en el Escritorio](tutorial/04_acceso_directo.png)

> - Necesita internet solo durante la instalación. Después funciona sin conexión.
> - **Actualizar:** ejecuta el `Instalar_Windows.bat` de la versión nueva; reemplaza el programa y conserva lo demás.
> - **Quitarlo:** menú Inicio → **Desinstalar Corrector Hoja de Burbujas**.

---

## ¿Sin ordenador? Corrige con el móvil

También puedes corregir con el móvil, **sin instalar nada**: abre **[jlcmes.github.io/HojasTestBurbujas](https://jlcmes.github.io/HojasTestBurbujas/)** en Chrome (Android) o Safari (iPhone). Fotografía la clave y ve pasando los exámenes con el **escáner continuo**: cada hoja se lee sola y ves la nota al momento. Al final descargas o compartes el mismo Excel. Las fotos no salen del móvil.

Los pasos 1 a 3 (imprimir, rellenar la clave y hacer el examen) son iguales.

---

## Paso 1 · Imprime las hojas

Las hojas están en la carpeta **Hojas para imprimir** del ZIP del corrector (y en el repositorio).

| Para quién | Qué hoja | Cuántas |
|---|---|---|
| Tú (la clave) | Hoja **sin numerar** (`Hoja_respuestas_80.pdf` o su variante) | 1 por modelo |
| Alumnado | Pack **numerado** (`Hojas_numeradas_…_001-030.pdf`) | alumnos + 2 o 3 de reserva |

Ejemplo: para un grupo de 23 alumnos, imprime las hojas **1 a 26**. Si alguien se equivoca, le das otra hoja; las que sobren no afectan a nada.

> Usa siempre la misma variante para la clave y para el alumnado: **4 opciones (A–D)** o **5 opciones (A–E)**. El idioma da igual.

Así es una hoja numerada; el número y el QR identifican la hoja, no al alumno:

![Hoja de respuestas numerada](tutorial/01_hoja_alumno.png)

## Paso 2 · Rellena la clave

Rellena la hoja sin numerar con las respuestas correctas: es la hoja que sacaría un **10**.

- **Un solo examen:** no marques nada en MODELO.
- **Varios modelos:** rellena una clave por modelo y marca su burbuja de **MODELO** (A, B, C o D).
- Las preguntas que dejes en blanco en la clave **no cuentan** para la nota. Si un examen tiene 40 preguntas, rellena solo esas 40.
- Si una pregunta tiene varias respuestas correctas, márcalas todas.

![Hoja clave del modelo A](tutorial/02_clave.png)

## Paso 3 · El examen

Reparte las hojas numeradas. Cada alumno/a:

- marca su **MODELO** si hay varios,
- escribe y rellena su **NIA** si se lo pides,
- rellena las burbujas de sus respuestas. Para cambiar una respuesta, tacha la marcada con una **X grande** y rellena la nueva.

![Hoja de un alumno: hoja nº 7, modelo B](tutorial/03_alumno.png)

> Si quieres corregir de forma anónima, apunta qué número de hoja recibe cada alumno/a (o pide el NIA) y deja en blanco los datos personales.

## Paso 4 · Escanea

Tienes dos formas, elige la que te resulte más cómoda:

- **Por separado:** la clave (o una por modelo) en un archivo y los exámenes en otro. Foto o PDF, varios PDF o fotos sueltas; todo vale.
- **Todo de golpe:** mete la clave entre los exámenes y escanéalo todo en un único PDF. El corrector reconoce la clave porque es la única hoja **sin número**. Puede ir en cualquier página.

Consejos: hoja plana, buena luz y que se vean **las cuatro esquinas** con sus marcas negras.

## Paso 5 · Abre el corrector

Haz **doble clic** en **Corrector Hoja de Burbujas** en el Escritorio. Se abre solo el navegador con el corrector. Funciona sin internet: la página la sirve tu propio ordenador y no se envía nada fuera. Arriba eliges cómo has escaneado: **por separado** (pasos 6 y 7) o **todo junto** (ver [Opción rápida](#opción-rápida-todo-junto-en-un-escaneo)).

![Pantalla inicial del corrector](tutorial/05_inicio.png)

## Paso 6 · Arrastra la clave o las claves

Arrastra el archivo de la clave desde la carpeta hasta el recuadro **1. Hoja(s) clave** (o haz clic en el recuadro para buscarlo).

![Arrastrando la clave](tutorial/06_arrastrar_clave.png)

El corrector lee cada clave y te muestra el **modelo** que tiene marcado, cuántas **preguntas** tiene y si es de 4 o 5 **opciones**. Si el modelo no es el correcto, cámbialo en el desplegable.

![Claves cargadas: modelo A y modelo B](tutorial/07_claves_cargadas.png)

## Paso 7 · Arrastra los exámenes

Arrastra al recuadro **2. Exámenes de los alumnos** todos los archivos escaneados a la vez (PDF con muchas páginas, fotos sueltas o una mezcla).

![Exámenes cargados](tutorial/08_examenes_cargados.png)

## Paso 8 · Corrige

Elige cuánto resta cada fallo:

| Opción | Qué significa |
|---|---|
| **No resta** | los fallos no restan |
| **1 fallo = −1 acierto** | cada fallo anula un acierto |
| **Medio** | cada fallo resta medio acierto |
| **Un tercio** | lo habitual con 4 opciones (A–D) |
| **Un cuarto** | lo habitual con 5 opciones (A–E) |
| **Otro…** | escribe tú el valor, por ejemplo `0,2` o `1/5` |

Pulsa **Corregir**. En unos segundos aparece la tabla con la nota de cada hoja y, encima, la penalización aplicada:

![Resultados de la corrección](tutorial/09_resultados.png)

Pulsa **Descargar Excel** para guardar los resultados. **Imágenes de revisión** descarga un .zip con cada hoja corregida.

## Paso 9 · El Excel

![Excel de resultados](tutorial/10_excel.png)

- Una fila por hoja, ordenada por **nº de hoja**.
- La columna **Alumno/a** está vacía para que pegues tu lista (nº de hoja → alumno).
- Cada pregunta está coloreada: **verde** bien, **rojo** mal, **gris** en blanco, **amarillo** revisar.
- La columna **Revisar** avisa de tachaduras, marcas dudosas, modelos sin marcar o hojas que no se han podido leer.
- Las pestañas **Claves** y **Leyenda** recogen las soluciones de cada modelo y cómo se calcula la nota.

## Paso 10 · Revisa lo marcado en amarillo

Antes de dar las notas por buenas, mira las filas con avisos. En el .zip de revisión cada hoja aparece enderezada, con los datos personales tapados y las marcas coloreadas:

- **verde:** marcada y correcta
- **rojo:** marcada e incorrecta
- **amarillo:** la correcta, que el alumno no marcó
- **tachada con X:** anulada (no cuenta)

![Imagen de revisión de la hoja 5](tutorial/11_revision.png)

Cuando termines, cierra la pestaña del navegador: el corrector se cierra solo al cabo de un par de minutos. También puedes pulsar **Cerrar el corrector** al final de la página.

---

## Opción rápida: todo junto en un escaneo

Si has escaneado la clave mezclada con los exámenes:

1. En **¿Cómo has escaneado?**, pulsa **Todo junto en el mismo escaneo**.
2. Arrastra el PDF (o los PDF y fotos) al recuadro.
3. Elige la penalización y pulsa **Corregir**.

![Modo todo junto](tutorial/12_todo_junto.png)

El corrector separa solo las claves (las hojas sin número), lee su modelo y te muestra en qué página las ha encontrado:

![Claves encontradas dentro del escaneo](tutorial/13_todo_junto_resultados.png)

> Para que funcione, la clave tiene que ir en una hoja **sin número** y los exámenes en hojas **numeradas**. Si una hoja numerada tiene el QR manchado, no se confunde con una clave: se corrige igual y aparece con el aviso *QR no leído*.

---

## Problemas frecuentes

| Aviso | Qué hacer |
|---|---|
| *no se encuentran las marcas de las esquinas* | Repite la foto o el escaneo con las cuatro esquinas visibles. |
| *modelo sin marcar* | El alumno no marcó el modelo: márcalo tú en la hoja y vuelve a escanearla, o corrígela a mano. |
| *no hay clave del modelo X* | Falta arrastrar la clave de ese modelo. |
| *No encuentro ninguna hoja sin número* | En el modo «todo junto», la clave debe ir en una hoja sin numerar. |
| *Hay dos claves del modelo X* | Dos claves tienen el mismo MODELO marcado: revisa las burbujas de MODELO. |
| *ver preguntas …* | Tachaduras o marcas flojas: compruébalas en la imagen de revisión. |
| Nº de hoja vacío | El QR no se ha leído (o es una hoja sin numerar); la nota sí se calcula. |

## Problemas con la instalación

| Qué pasa | Qué hacer |
|---|---|
| *Windows protegió su PC* | **Más información → Ejecutar de todas formas**. |
| *Falta el archivo…* | No has descomprimido el ZIP: clic derecho → **Extraer todo** y ejecuta el instalador desde la carpeta extraída. |
| *No se han podido descargar los componentes* | La red del centro puede bloquear las descargas. Prueba en otra red (casa, datos del móvil) o pide ayuda al coordinador TIC. |
| No se abre el navegador al usar el acceso directo | Espera unos segundos y vuelve a hacer doble clic. Si sigue sin abrirse, ejecuta otra vez `Instalar_Windows.bat`. |

El instalador guarda un registro en `%TEMP%\CorrectorHojaBurbujas_instalacion.log`, útil si necesitas ayuda.

## LliureX, Linux y Mac

1. Instala Python 3 (en LliureX ya viene) y los componentes, desde una terminal en la carpeta del repositorio:

```bash
pip install -r requirements.txt
```

En LliureX puede que tengas que usar `pip3` en lugar de `pip`.

2. Abre el corrector con doble clic en `corregir.sh` (o `python3 corrector_omr.py`). A partir de ahí, todo es igual que en Windows.

Si prefieres la terminal, `python3 corrector_omr.py --consola` te pide que arrastres los archivos a la ventana.
