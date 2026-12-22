# Bubble Sheet Grader · Corrector Hoja de Burbujas

**[English](#english) · [Castellano](#castellano) · [Valencià](#valencià)**

<p align="center"><a href="https://jlcmes.github.io/BubbleSheetGrader/"><img src="tutorial/qr_version_web.png" alt="QR code for the web version" width="210"></a><br>
<b><a href="https://jlcmes.github.io/BubbleSheetGrader/">jlcmes.github.io/BubbleSheetGrader</a></b></p>

---

## English

### What is it?

**Answer sheets** for multiple-choice tests on paper, and an **automatic grader**: give the test on paper, hold the sheets in front of your phone's camera, and get the grades in an **Excel** file.

- **Free**, with no sign-up.
- **Nothing to install:** it works in your phone's browser.
- **Private:** the photos never leave your phone; nothing is sent over the internet or to any AI.
- Up to **80 questions**, **4 or 5 options** and up to **4 versions** of the test (A, B, C, D).
- In **English, Spanish and Valencian**: the page opens in your browser's main language, and you can change it at the bottom.

### How to use it

1. **Print the sheets** (A4; printing with "fit to page" is fine). Get them all in one file: **[Bubble_Sheets_English.zip](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/Bubble_Sheets_English.zip)**, which also includes the tutorial in PDF. Or open them one by one:
   - For **the answer key** (your correct answers): the sheet **without a number** → [Answer_sheet_80_ABCD.pdf](util/english/Answer_sheet_80_ABCD.pdf)
   - For **the students**: the **numbered** sheets → [Numbered_sheets_ABCD_001-060.pdf](util/english/Numbered_sheets_ABCD_001-060.pdf) (one per student: ideally the one with **their number on your class list**, so the Excel file comes out in the same order as your list). The file has sheets 1 to 60: print only the pages you need
   - 5 options? Use [Answer_sheet_80_ABCDE.pdf](util/english/Answer_sheet_80_ABCDE.pdf) and [Numbered_sheets_ABCDE_001-060.pdf](util/english/Numbered_sheets_ABCDE_001-060.pdf).
2. **Fill in the answer key** with the correct answers and **give the test** to your students.
3. **Open the grader on your phone:** scan the QR code above. Tap **Continuous scanner**, point the camera at the answer key, and then place the tests one after another: each sheet is read automatically and you see its grade.
4. **Download the Excel file** with all the grades. If you paste your class list in "More options", it will include the names.

📘 **Step-by-step tutorial with pictures:** [read it here](TUTORIAL_en.md) or [download it as a PDF](Tutorial_bubble_sheet_grader_en.pdf).

### Would you rather grade on a computer?

You can open the same page on a computer and use **Photos or PDF** to upload the tests scanned with a photocopier. There is also a desktop program, in English and Spanish:

- **Windows:** download the [installer](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/BubbleSheetGrader_Windows.zip), unpack it (right-click → *Extract All*) and double-click **Install_Windows.bat**. It creates a **Bubble Sheet Grader** shortcut on the Desktop.
- **Linux:** download the [Linux installer](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/BubbleSheetGrader_Linux.zip), unpack it and open **Install_Linux.sh** (double-click → *Run*, or in a terminal `sh Install_Linux.sh`). It creates a **Bubble Sheet Grader** shortcut in the menu (Education) and on the Desktop. No administrator password is needed.
- **Mac:** with Python 3 installed, run `sh grade.sh` in a terminal from the program folder.

### Frequently asked questions

- **Does it cost anything?** No. It is free and you do not need an account.
- **Which phone do I need?** Any Android phone or iPhone with an up-to-date browser (Chrome or Safari).
- **Do I need the internet?** Only to open the page the first time. If you add it to your home screen, it works offline.
- **Are the photos stored anywhere?** Only on your own phone, so that you can check the sheets. "New" deletes them.
- **How does it know which sheet is the answer key?** It is the only one **without a number**. Students always use the numbered ones.
- **A student has made a mess of their sheet.** Give them another numbered sheet; the leftover ones do not affect anything.
- **Can I correct something by hand or cancel a question?** Yes: tap the sheet (or the answer key) in the list and change the answer, the version or the sheet number. The grade is recalculated automatically.

---

## Castellano

### ¿Qué es?

Unas **hojas de respuestas** para exámenes tipo test en papel y un **corrector automático**: haces el examen en papel, pasas las hojas por la cámara del móvil y obtienes las notas en un **Excel**.

- **Gratis** y sin registrarse.
- **Sin instalar nada:** funciona en el navegador del móvil.
- **Privado:** las fotos no salen de tu móvil; no se envía nada a internet ni a ninguna IA.
- En **castellano, valenciano e inglés**: la página se abre en el idioma principal de tu navegador y se puede cambiar abajo del todo.
- Hasta **80 preguntas**, **4 o 5 opciones** y hasta **4 modelos** de examen (A, B, C, D).

### Cómo se usa

1. **Imprime las hojas**
   - Para **la clave** (tus respuestas correctas): la hoja **sin número** → [Hoja_respuestas_80.pdf](util/castellano/Hoja_respuestas_80.pdf)
   - Para **los alumnos**: las hojas **numeradas** → [Hojas_numeradas_ABCD_001-060.pdf](util/castellano/Hojas_numeradas_ABCD_001-060.pdf) (una por alumno: mejor la de **su número de lista**, así el Excel sale en el orden de tu lista). El archivo trae de la 1 a la 60: imprime solo las páginas que necesites
   - ¿5 opciones? Están en la carpeta [util/castellano](util/castellano). También hay hojas [en valenciano](util/valencia) y [en inglés](util/english).
2. **Rellena la clave** con las respuestas correctas y **haz el examen** con los alumnos.
3. **Abre el corrector en el móvil:** escanea el QR de arriba. Pulsa **Escáner continuo**, enfoca la clave y después ve pasando los exámenes: cada hoja se lee sola y ves su nota.
4. **Descarga el Excel** con todas las notas. Si pegas tu lista de clase en «Más opciones», sale con los nombres.

### Tutorial paso a paso

Un ejemplo completo con capturas, de principio a fin: **[leer el tutorial](TUTORIAL.md)** o **[descargarlo en PDF](Tutorial_corrector_OMR.pdf)**.

### ¿Prefieres corregir en el ordenador?

Es útil si escaneas los exámenes con la fotocopiadora.

- **Windows:** descarga el [instalador](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Windows.zip), descomprímelo (clic derecho → *Extraer todo*) y haz doble clic en **Instalar_Windows.bat**. Te deja en el Escritorio el acceso directo **Corrector Hoja de Burbujas**.
- **LliureX / Linux:** descarga el [instalador para Linux](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Linux.zip), descomprímelo (clic derecho → *Extraer aquí*) y abre **Instalar_Linux.sh** (doble clic → *Ejecutar*, o en una terminal `sh Instalar_Linux.sh`). Te deja el acceso directo **Corrector Hoja de Burbujas** en el menú (Educación) y en el Escritorio. No pide contraseña de administrador.
- **Mac:** ver la [segunda parte del tutorial](TUTORIAL.md#parte-2--uso-avanzado-en-el-ordenador).

### Preguntas frecuentes

- **¿Cuesta algo?** No. Es gratuito y no hay que darse de alta.
- **¿Qué móvil necesito?** Cualquier Android o iPhone con el navegador actualizado (Chrome o Safari).
- **¿Necesito internet?** Solo para abrir la página la primera vez. Si la añades a la pantalla de inicio, funciona sin conexión.
- **¿Se guardan las fotos en algún sitio?** No. Todo se procesa en tu móvil.
- **¿Cómo sabe qué hoja es la clave?** Porque es la única **sin número**. Los alumnos usan siempre las numeradas.
- **Un alumno se ha equivocado de hoja.** Dale otra hoja numerada; las que sobran no afectan a nada.
- **¿Puedo corregir algo a mano o anular una pregunta?** Sí: toca la hoja (o la clave) en la lista y cambia la respuesta, el modelo o el nº de hoja. La nota se recalcula sola.

---

## Valencià

### Què és?

Uns **fulls de respostes** per a exàmens tipus test en paper i un **corrector automàtic**: fas l'examen en paper, passes els fulls per la càmera del mòbil i obtens les notes en un **Excel**.

- **Gratuït** i sense registrar-se.
- **Sense instal·lar res:** funciona en el navegador del mòbil.
- **Privat:** les fotos no ixen del teu mòbil; no s'envia res a internet ni a cap IA.
- En **valencià, castellà i anglés**: la pàgina s'obri en l'idioma principal del teu navegador i es pot canviar baix de tot.
- Fins a **80 preguntes**, **4 o 5 opcions** i fins a **4 models** d'examen (A, B, C, D).

### Com s'usa

1. **Imprimeix els fulls**
   - Per a **la clau** (les teues respostes correctes): el full **sense número** → [Full_respostes_80_ABCD.pdf](util/valencia/Full_respostes_80_ABCD.pdf)
   - Per a **l'alumnat**: els fulls **numerats** → [Fulls_numerats_ABCD_001-060.pdf](util/valencia/Fulls_numerats_ABCD_001-060.pdf) (un per alumne: millor el del **seu número de llista**, així l'Excel ix en l'ordre de la teua llista). El fitxer porta de l'1 al 60: imprimix només les pàgines que necessites
   - Vols 5 opcions? Estan en la carpeta [util/valencia](util/valencia). També hi ha fulls [en castellà](util/castellano) i [en anglés](util/english).
2. **Emplena la clau** amb les respostes correctes i **fes l'examen** amb l'alumnat.
3. **Obri el corrector al mòbil:** escaneja el QR de dalt. Prem **Escàner continu**, enfoca la clau i després ves passant els exàmens: cada full es llig tot sol i en veus la nota.
4. **Descarrega l'Excel** amb totes les notes. Si pegues la llista de classe en «Més opcions», ix amb els noms.

> La pàgina està en valencià. El programa d'escriptori està en castellà i en anglés.

### Tutorial pas a pas

Un exemple complet amb captures, de principi a fi: **[llegir el tutorial](TUTORIAL_va.md)** o **[descarregar-lo en PDF](Tutorial_corrector_OMR_va.pdf)**.

### Prefereixes corregir a l'ordinador?

És útil si escanejes els exàmens amb la fotocopiadora.

- **Windows:** descarrega l'[instal·lador](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Windows.zip), descomprimeix-lo (clic dret → *Extrau-ho tot*) i fes doble clic en **Instalar_Windows.bat**. Et deixa a l'Escriptori l'accés directe **Corrector Hoja de Burbujas**.
- **LliureX / Linux:** descarrega l'[instal·lador per a Linux](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Linux.zip), descomprimeix-lo (clic dret → *Extrau ací*) i obri **Instalar_Linux.sh** (doble clic → *Executar*, o en un terminal `sh Instalar_Linux.sh`). Et deixa l'accés directe **Corrector Hoja de Burbujas** al menú (Educació) i a l'Escriptori. No demana contrasenya d'administrador.
- **Mac:** mira la [segona part del tutorial](TUTORIAL_va.md#part-2--ús-avançat-a-lordinador).

### Preguntes freqüents

- **Costa alguna cosa?** No. És gratuït i no cal donar-se d'alta.
- **Quin mòbil necessite?** Qualsevol Android o iPhone amb el navegador actualitzat (Chrome o Safari).
- **Necessite internet?** Només per a obrir la pàgina la primera vegada. Si l'afiges a la pantalla d'inici, funciona sense connexió.
- **Es guarden les fotos en algun lloc?** No. Tot es processa al teu mòbil.
- **Com sap quin full és la clau?** Perquè és l'únic **sense número**. L'alumnat usa sempre els numerats.
- **Un alumne s'ha equivocat de full.** Dona-li un altre full numerat; els que sobren no afecten res.
- **Puc corregir alguna cosa a mà o anul·lar una pregunta?** Sí: toca el full (o la clau) en la llista i canvia la resposta, el model o el número de full. La nota es recalcula sola.

---

<details>
<summary><b>Technical information · Información técnica · Informació tècnica</b></summary>

### Archivos del repositorio

| Archivo | Qué es |
|---|---|
| `util/castellano/`, `util/valencia/`, `util/english/` | Hojas de respuestas en PDF, por idioma: sin numerar (para la clave) y packs de 60 numeradas, con 4 (A–D) y 5 opciones (A–E) |
| `TUTORIAL_en.md`, `Tutorial_bubble_sheet_grader_en.pdf` | English tutorial (the PDF is built with `herramientas/crear_pdf_tutoriales.py`) |
| `docs/` | Versión web (se publica con GitHub Pages). Un solo código en español; las traducciones están en `docs/textos.js` y `node pruebas/idiomas.mjs` avisa si falta alguna |
| `corrector_omr.py` | Corrector de escritorio (ventana en el navegador o consola) |
| `idioma.py`, `textos_en.py` | Idioma del corrector de escritorio y sus textos en inglés (`python3 pruebas/test_escritorio.py` avisa si falta alguno) |
| `Instalar_Windows.bat`, `windows/` | Instalador para Windows, desinstalador e icono |
| `Instalar_Linux.sh`, `linux/` | Instalador para LliureX/Linux (sin administrador), desinstalador e icono |
| `Corregir.bat`, `corregir.sh` | Abren el corrector sin instalador (para quien ya tiene Python) |
| `Install_*`, `Grade.bat`, `grade.sh`, `windows/install.ps1`… | Lo mismo en inglés. Se generan con `herramientas/crear_instaladores_en.py`: no se editan a mano |
| `herramientas/crear_releases.py` | Genera los ZIP de la release |
| `layout_omr_v1.1_4.json`, `layout_omr_v1.1_5.json` | Posición exacta de cada burbuja |
| `bubblesheet.py`, `variants.py`, `numbered.py` | Generadores de las hojas |
| `TUTORIAL.md`, `TUTORIAL_va.md`, `Tutorial_corrector_OMR*.pdf`, `tutorial/` | Tutoriales e imágenes |
| `ejemplo_resultados.xlsx` | Ejemplo del Excel de resultados |

### Cómo lee las hojas

Marcas ArUco en las esquinas para enderezar fotos torcidas o impresas con «ajustar a página», código de barras con el número de hoja (QR en las hojas antiguas), marcas laterales para hojas con alguna esquina fuera de la foto, detección automática de 4 o 5 opciones, modelos A–D, NIA y código de examen, y respuestas tachadas con una X grande. La versión web y la de escritorio usan el mismo método (OpenCV) y dan los mismos resultados.

### Corrector de escritorio desde la terminal

```bash
pip install -r requirements.txt
python3 corrector_omr.py                       # ventana en el navegador
python3 corrector_omr.py --consola             # arrastrando archivos al terminal
python3 corrector_omr.py --claves claveA.jpg claveB.pdf --alumnos escaneos/ -o notas.xlsx --penalizacion 1/3
python3 corrector_omr.py --todo escaneo_completo.pdf -o notas.xlsx --penalizacion 1/4
```

### Generar o modificar las hojas

```bash
python3 variants.py                    # las 6 hojas sin numerar
python3 numbered.py 60 1               # 60 hojas numeradas (castellano, A–D) desde la 1
python3 numbered.py 60 61              # siguiente pack: hojas 61 a 120
python3 numbered.py 60 1 va 5          # 60 fulls numerats (valencià, A–E)
python3 numbered.py 60 1 en 4          # 60 numbered sheets (English, A–D)
```

### Historial de versiones

**v1.8**: packs numerados de 60 hojas (1 a 60) en los tres idiomas, para clases de más de 30. Con listas de más de 30 nombres, el corrector pone bien los nombres aunque solo se corrijan hojas a partir de la 31. Las hojas ya impresas siguen sirviendo.
**v1.7**: la versión web está en castellano, valenciano e inglés, según el idioma del navegador, con el mismo código para los tres; hojas de respuestas en inglés. El corrector de escritorio también está en inglés, con sus instaladores. Las hojas pasan a `util/`, en una carpeta por idioma.
**v1.6**: hoja v1.2: código de barras del nº de hoja en la cabecera (sin QR), sin fondos grises, instrucciones nuevas (MODELO solo si lo pide el profesor/a, tachar con X); el programa lee las hojas nuevas y las antiguas. Lee fotos con esquinas fuera de la imagen (usa las marcas de los lados) y X dibujadas a mano; avisa de preguntas fuera de la foto. Varias correctas: si el alumno marca solo parte, se elige fallo, acierto, parte proporcional o ni suma ni resta. En la clave también se puede tachar con X.
**v1.5**: revisión a fondo (visión artificial, profesorado y usabilidad). Lee lápiz 2B y tinta azul clara, hojas con una esquina tapada, papel curvado y fotos movidas; avisa de letras rodeadas, hojas en blanco, NIA incompleto y modelo sin clave; filas «No presentado» en el Excel; corrección a mano de preguntas dudosas en la web; muchos arreglos del corrector de escritorio y del instalador; instrucciones de la hoja más claras (hasta qué pregunta contestar, NIA opcional, no rodear) y nº de hoja también en bloques negros gruesos bajo el QR (se lee aunque la foto salga movida o el QR esté garabateado; las hojas antiguas se siguen leyendo igual). Más opciones de nota (nota sobre, redondeo, varias correctas «vale cualquiera») y lista de clase con los nombres en el Excel; en el móvil se puede corregir cualquier pregunta, el modelo y el nº de hoja, anular preguntas y las imágenes se guardan al recargar. Instalador para LliureX/Linux con acceso directo en el menú y el Escritorio (`corregir.sh` se prepara solo en LliureX/Ubuntu 24.04).
**v1.4**: versión web para el móvil (`docs/`), con escáner continuo, fotos y PDF, Excel, instalable y sin conexión. Corregido el campo de penalización «Otro…». Tutoriales en castellano y valenciano.
**v1.2**: instalador para Windows con acceso directo y desinstalador; el corrector se cierra solo al cerrar la pestaña.
**v1.1**: esquinas ArUco, QR, modelos A–D, corrector con clave aparte o mezclada, penalizaciones y Excel; packs numerados en castellano y valenciano.

</details>

---

**License · Licencia · Llicència:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Free to use, adapt and share with attribution and under the same license · Se puede usar, adaptar y compartir citando la autoría y con la misma licencia · Es pot usar, adaptar i compartir citant l'autoria i amb la mateixa llicència.

> Beta version: always check the sheets marked in yellow before accepting the grades · Versión de pruebas: revisa siempre las hojas marcadas en amarillo antes de dar las notas por buenas · Versió de proves: revisa sempre els fulls marcats en groc abans de donar les notes per bones.
