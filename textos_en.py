# -*- coding: utf-8 -*-
"""Textos en inglés del corrector de escritorio. Los {} son los datos, en el mismo orden.
Si cambias un texto en corrector_omr.py, cámbialo también aquí: «python3 pruebas/test_escritorio.py» avisa."""

EN = {
    "nada":
        "none",
    "\nERROR: {}":
        "\nERROR: {}",
    "indica --claves y --alumnos (o --todo si van juntos)":
        "give --claves and --alumnos (or --todo if they are together)",
    "--sobre y --redondeo tienen que ser números mayores que 0 (por ejemplo --sobre 10 --redondeo 0.5)":
        "--sobre and --redondeo must be numbers greater than 0 (for example --sobre 10 --redondeo 0.5)",
    ". Para corregir archivos indica --claves y --alumnos (o --todo si la clave va mezclada); sin nada se abre la ventana en el navegador":
        ". To grade files, give --claves and --alumnos (or --todo if the answer key is mixed in); with no arguments, the window opens in the browser",
    "no entiendo ":
        "not understood: ",
    "puerto de la página local (por defecto, uno libre)":
        "port for the local page (by default, any free one)",
    "terminar solo al cerrar la pestaña del navegador":
        "stop when the browser tab is closed",
    "no abrir el navegador automáticamente":
        "do not open the browser automatically",
    "modo consola: arrastrar archivos al terminal":
        "console mode: drag files onto the terminal",
    "lista de clase (TXT, CSV o XLSX): un nombre por línea en el orden de los números de hoja":
        "class list (TXT, CSV or XLSX): one name per line, in sheet-number order",
    "preguntas con varias correctas, si se marca solo parte: exactas = fallo; cualquiera = acierto; proporcional = parte proporcional sin restar; neutra = ni suma ni resta":
        "questions with several correct answers, if only some are marked: exactas = wrong; cualquiera = right; proporcional = partial credit, no penalty; neutra = neither adds nor subtracts",
    "redondear la nota a múltiplos de: 0.01 (sin redondear), 0.1, 0.25, 0.5 o 1":
        "round the grade to multiples of: 0.01 (no rounding), 0.1, 0.25, 0.5 or 1",
    "nota máxima (por defecto 10)":
        "maximum grade (default 10)",
    "lo que resta cada fallo: 0, 1, 1/2, 1/3, 1/4 o un número":
        "cost of each wrong answer: 0, 1, 1/2, 1/3, 1/4 or a number",
    "Excel de resultados":
        "Excel results file",
    "exámenes de los alumnos: archivos o carpetas":
        "student tests: files or folders",
    "clave(s) y exámenes juntos: las hojas sin número se usan como clave":
        "answer key(s) and tests together: sheets without a number are used as answer keys",
    "hoja(s) clave (foto o PDF); con varios modelos, una por modelo":
        "answer key sheet(s) (photo or PDF); with several versions, one per version",
    "Corrector de hojas de respuestas OMR v{}":
        "OMR answer sheet grader v{}",
    "Corrector cerrado.":
        "Grader closed.",
    "Si no se abre solo, copia esa dirección en el navegador. Para terminar, cierra desde la página o pulsa Ctrl+C.":
        "If it does not open automatically, copy that address into your browser. To finish, close it from the page or press Ctrl+C.",
    "Corrector OMR v{} en marcha: {}":
        "OMR grader v{} running: {}",
    "no encontrado":
        "not found",
    "Espera a que termine la corrección.":
        "Wait until grading finishes.",
    "Ya hay una corrección en marcha.":
        "Grading is already in progress.",
    "No encuentro ninguna hoja sin número para usar como clave":
        "No sheet without a number was found to use as the answer key",
    "Arrastra primero el escaneo con la clave y los exámenes":
        "First drag in the scan with the answer key and the tests",
    "\nPulsa Enter para salir.":
        "\nPress Enter to exit.",
    "4) Guardar el Excel en [{}]\n   (Enter para aceptar, o escribe/arrastra otra carpeta o nombre): ":
        "4) Save the Excel file in [{}]\n   (Enter to accept, or type/drag another folder or name): ",
    "2) Exámenes de los alumnos (archivos o carpeta): ":
        "2) Student tests (files or folder): ",
    "1) Hoja(s) CLAVE con las respuestas correctas: ":
        "1) ANSWER KEY sheet(s) with the correct answers: ",
    "1-2) Archivos con la clave y los exámenes: ":
        "1-2) Files with the answer key and the tests: ",
    "   La clave debe ser una hoja SIN número; el resto, hojas numeradas.":
        "   The answer key must be a sheet WITHOUT a number; the rest, numbered sheets.",
    "¿La clave va en el mismo escaneo que los exámenes? (s/N): ":
        "Is the answer key in the same scan as the tests? (y/N): ",
    "Arrastra los archivos a esta ventana y pulsa Enter.\n":
        "Drag the files onto this window and press Enter.\n",
    "\n=== Corrector OMR v{} (modo consola) ===":
        "\n=== OMR grader v{} (console mode) ===",
    "   No encuentro esos archivos. Prueba otra vez.":
        "   Those files were not found. Try again.",
    "   Escribe un número del 1 al {}.":
        "   Type a number from 1 to {}.",
    "   Escribe cuánto resta (por ejemplo 0,2 o 1/5): ":
        "   Type how much it costs (for example 0.2 or 1/5): ",
    "   Elige [1]: ":
        "   Choose [1]: ",
    "     {}. Otro valor":
        "     {}. Another value",
    "3) ¿Cuánto resta cada fallo?":
        "3) How much does each wrong answer cost?",
    ".\nExcel guardado en: {}\nImágenes de revisión: {}":
        ".\nExcel file saved in: {}\nReview images: {}",
    "; {} para revisar (en amarillo en el Excel)":
        "; {} to check (in yellow in the Excel file)",
    "\n{} hoja(s) corregida(s)":
        "\n{} sheet(s) graded",
    "Clave ":
        "Answer key ",
    "No hay ninguna hoja sin número: no encuentro la clave":
        "There is no sheet without a number: the answer key was not found",
    "Leyendo todas las hojas…":
        "Reading all the sheets…",
    "No puedo crear la carpeta {}. Elige otra carpeta para el Excel (por ejemplo, Documentos).":
        "Cannot create the folder {}. Choose another folder for the Excel file (for example, Documents).",
    "No hay ningún examen de alumno (foto o PDF) que corregir.":
        "There are no student tests (photos or PDF) to grade.",
    "No hay ningún examen (foto o PDF) que corregir.":
        "There are no tests (photos or PDF) to grade.",
    "No hay ninguna hoja clave (foto o PDF) que se pueda usar.":
        "There is no usable answer key sheet (photo or PDF).",
    "No puedo guardar el Excel en {}. Ciérralo si está abierto en Excel o elige otra carpeta (por ejemplo, Documentos).":
        "Cannot save the Excel file in {}. Close it if it is open in Excel, or choose another folder (for example, Documents).",
    "\nAviso: no puedo escribir {}: seguramente está abierto en Excel o la carpeta es de solo lectura. Pruebo con otro nombre…":
        "\nNotice: cannot write {}: it is probably open in Excel, or the folder is read-only. Trying another name…",
    "Amarillo":
        "Yellow",
    "Azul":
        "Blue",
    "Gris":
        "Gray",
    "Rojo":
        "Red",
    "Verde":
        "Green",
    "corrector OMR v{}":
        "OMR grader v{}",
    "Versión":
        "Program",
    "sin ninguna respuesta: nota 0, avisada para que compruebes si el alumno/a no se presentó":
        "no answers at all: grade 0, flagged so you can check whether the student was absent",
    "Hoja en blanco":
        "Blank sheet",
    "nº de hoja que falta entre los leídos: se deja la fila para que la lista no se descuadre":
        "sheet number missing among those read: the row is kept so the list stays aligned",
    "No presentado":
        "Absent",
    "marcarlas todas es acierto; marcar alguna incorrecta es fallo; ":
        "marking all of them is right; marking any wrong one is wrong; ",
    "Varias correctas":
        "Several correct",
    "una burbuja rellena con una X grande encima no cuenta":
        "a filled bubble with a large X over it does not count",
    "Tachadas":
        "Crossed out",
    "sale de la lista de clase (línea 1 = hoja 1); si no la pusiste, rellénala tú":
        "comes from the class list (line 1 = sheet 1); if you did not add one, fill it in yourself",
    "revisar a mano: marca dudosa, tachadura o aviso":
        "check by hand: unclear mark, crossed-out answer or notice",
    "solo parte de las correctas (según la opción elegida)":
        "only some of the correct answers (depending on the option chosen)",
    "en blanco":
        "blank",
    "respuesta incorrecta":
        "wrong answer",
    "respuesta correcta":
        "correct answer",
    "Penalización":
        "Penalty",
    "(aciertos − penalización × fallos) / nº de preguntas de la clave × {} (mínimo 0), redondeada {}":
        "(right − penalty × wrong) / no. of questions in the key × {} (minimum 0); rounding: {}",
    "Nota":
        "Grade",
    "Leyenda":
        "Legend",
    "Único":
        "Single",
    "Nº preguntas":
        "No. of questions",
    "Modelo":
        "Version",
    "Claves":
        "Answer keys",
    "Archivo":
        "File",
    "Revisar":
        "Check",
    "En blanco":
        "Blank",
    "Fallos":
        "Wrong",
    "Aciertos":
        "Right",
    "Código examen":
        "Exam code",
    "Nº hoja":
        "Sheet no.",
    "Resultados":
        "Results",
    "modelo {}, {} preguntas, {} opciones":
        "version {}, {} questions, {} options",
    "  {}: hoja {} · modelo {} · nota {}":
        "  {}: sheet {} · version {} · grade {}",
    "ver preguntas ":
        "see questions ",
    "varias marcas en ":
        "several marks in ",
    "hay hojas de los modelos {}, pero una sola clave sin modelo: ¿falta alguna clave?":
        "there are sheets for versions {}, but only one answer key with no version: is a key missing?",
    "hoja en blanco (¿no presentado?)":
        "blank sheet (absent?)",
    "modelo {}, pero solo hay clave del modelo {}":
        "version {}, but the only answer key is for version {}",
    "no hay clave del modelo {}":
        "no answer key for version {}",
    "modelo sin marcar":
        "version not marked",
    "la hoja nº {} aparece {} veces":
        "sheet number {} appears {} times",
    "hoja sin número y sin respuestas":
        "sheet without a number and without answers",
    "hoja sin número con NIA: se corrige como examen (¿hoja de clave fotocopiada?)":
        "sheet without a number but with a student ID: graded as a test (photocopied answer key?)",
    "archivo ilegible":
        "unreadable file",
    "  {}: no se puede abrir ({})":
        "  {}: cannot be opened ({})",
    "archivo dañado o ilegible":
        "file damaged or unreadable",
    "Penalización: {} · nota sobre {} · redondeo {} · varias correctas: {}":
        "Penalty: {} · grade out of {} · rounding: {} · several correct answers: {}",
    "a múltiplos de {}":
        "to multiples of {}",
    "si marca solo parte, ni suma ni resta":
        "marking only some neither adds nor subtracts",
    "si marca solo parte, suma la parte proporcional (sin restar)":
        "marking only some earns partial credit (no penalty)",
    "si marca solo parte, cuenta como acierto":
        "marking only some counts as right",
    "hay que marcarlas todas (si marca solo parte, es fallo y resta)":
        "all must be marked (marking only some is wrong and is penalized)",
    "a enteros":
        "to whole numbers",
    "a medios puntos (0,5)":
        "to half points (0.5)",
    "a cuartos (0,25)":
        "to quarters (0.25)",
    "a 1 decimal":
        "to 1 decimal",
    "sin redondear (2 decimales)":
        "none (2 decimals)",
    "cada fallo resta {}":
        "each wrong answer costs {}",
    "La penalización «{}» no es razonable: cada fallo puede restar entre 0 y 1 acierto (por ejemplo 0,25 o 1/3).":
        "The penalty “{}” is not reasonable: each wrong answer can cost between 0 and 1 right answers (for example 0.25 or 1/3).",
    "No entiendo la penalización «{}». Escribe un número como 0,25 o una fracción como 1/3.":
        "The penalty “{}” is not valid. Type a number such as 0.25 or a fraction such as 1/3.",
    "1 fallo resta un cuarto":
        "each wrong answer costs a quarter",
    "1 fallo resta un tercio":
        "each wrong answer costs a third",
    "1 fallo resta medio acierto":
        "each wrong answer costs half a right answer",
    "1 fallo resta 1 acierto":
        "each wrong answer costs 1 right answer",
    "No resta":
        "No penalty",
    "Hay dos claves del modelo {} ({} y {}): quita una. Si la clave va mezclada con los exámenes, usa el modo «Todo junto»":
        "There are two answer keys for version {} ({} and {}): remove one. If the answer key is mixed in with the tests, use the “All together” mode",
    "Hay {} claves y la de {} no tiene marcado el MODELO (A, B, C o D): elígelo en la lista o quita las claves que sobran":
        "There are {} answer keys and the one in {} has no VERSION marked (A, B, C or D): choose it in the list or remove the extra keys",
    "No hay ninguna clave válida":
        "There is no valid answer key",
    "no hay ninguna respuesta marcada":
        "no answers are marked",
    "no se puede abrir: {}":
        "cannot be opened: {}",
    "DATOS PERSONALES OCULTOS":
        "PERSONAL DATA HIDDEN",
    "preguntas {} fuera de la foto: no se han podido leer":
        "questions {} outside the photo: could not be read",
    "marca dudosa {}":
        "unclear mark {}",
    "tachada {}":
        "{} crossed out",
    "NIA: faltan cifras":
        "ID: digits missing",
    "{}: columna con varias marcas":
        "{}: column with several marks",
    "varios modelos marcados":
        "several versions marked",
    "hoja muy curvada o deformada: revisa la lectura":
        "sheet very curved or distorted: check the reading",
    "QR no leído":
        "QR not read",
    "código de barras no leído":
        "barcode not read",
    "el QR dice hoja {} y el código de bloques {}: comprueba el nº":
        "the QR says sheet {} and the block code {}: check the number",
    "escaneo en blanco y negro: las marcas flojas pueden perderse (escanea en gris)":
        "black-and-white scan: faint marks may be lost (scan in grayscale)",
    "no se puede enderezar la hoja":
        "the sheet cannot be straightened",
    "faltan {} marcas de esquina (leída con las marcas de los lados): revisa la lectura":
        "{} corner marks are missing (read using the side marks): check the reading",
    "solo se ven {} de las 4 marcas de las esquinas: saca la hoja entera en la foto":
        "only {} of the 4 corner marks are visible: get the whole sheet in the photo",
    "falta una marca de esquina (leída con las otras tres)":
        "one corner mark is missing (read using the other three)",
    "no se encuentran las marcas de las esquinas":
        "the corner marks were not found",
    "No se encuentran los archivos layout_omr_v*.json junto al corrector":
        "The layout_omr_v*.json files were not found next to the grader",
    "  Aviso: {}: {}.":
        "  Notice: {}: {}.",
    "  Aviso: no encuentro {}.":
        "  Notice: cannot find {}.",
    "  Aviso: en la carpeta {} no hay fotos ni PDF.":
        "  Notice: there are no photos or PDFs in the folder {}.",
    "no se puede abrir la imagen":
        "the image cannot be opened",
    "falta el componente PyMuPDF para leer PDF (vuelve a ejecutar el instalador o: pip install pymupdf)":
        "the PyMuPDF component needed to read PDFs is missing (run the installer again or: pip install pymupdf)",
    "formato no admitido (usa fotos JPG/PNG o PDF; las fotos HEIC del iPhone no valen)":
        "unsupported format (use JPG/PNG photos or PDF; iPhone HEIC photos do not work)",
    "Pulsa Enter para salir.":
        "Press Enter to exit.",
    ").\n  En Windows: vuelve a ejecutar Instalar_Windows.bat.\n  En LliureX/Linux: python3 -m pip install --user -U -r requirements-corrector.txt\n":
        ").\n  On Windows: run Install_Windows.bat again.\n  On Linux: python3 -m pip install --user -U -r requirements-corrector.txt\n",
    "\nFalta un componente del corrector o es demasiado antiguo (":
        "\nA component of the grader is missing or too old (",
    "Alumno/a":
        "Student",
    "NIA":
        "Student ID",
    "P{}":
        "Q{}",
    "Penalización: ":
        "Penalty: ",
    " y ":
        " and ",
    "resultados_test.xlsx":
        "test_results.xlsx",
    "resultados_test":
        "test_results",
    "revision":
        "review",
    "_revision":
        "_review",
    "hoja_{}":
        "sheet_{}",
    "sin_numero_{}":
        "no_number_{}",
    "idioma del programa: es o en (por defecto, el del ordenador)":
        "program language: es or en (by default, your computer's)",
}

# Ventana del navegador (PAGE): fragmentos (español, inglés)
PAGINA = [
    ("<html lang=\"es\">",
     "<html lang=\"en\">"),
    ("<title>Corrector OMR</title>",
     "<title>Bubble Sheet Grader</title>"),
    ("Corrector de hojas de respuestas</h1>",
     "Bubble Sheet Grader</h1>"),
    ("todo se procesa en este ordenador",
     "everything is processed on this computer"),
    ("El corrector se ha cerrado",
     "The grader has closed"),
    ("Esta página ya no está conectada al programa (se cierra solo poco después de cerrar la pestaña, o si el ordenador se suspende). Vuelve a abrirlo con el acceso directo <b>Corrector Hoja de Burbujas</b> del Escritorio (o con <code>corregir.sh</code> / <code>Corregir.bat</code>). Los archivos que habías subido hay que volver a arrastrarlos.",
     "This page is no longer connected to the program (it closes by itself shortly after the tab is closed, or if the computer goes to sleep). Open it again with the <b>Bubble Sheet Grader</b> shortcut on the Desktop (or with <code>grade.sh</code> / <code>Grade.bat</code>). You will need to drag in the files you had uploaded again."),
    ("¿Cómo has escaneado?",
     "How did you scan?"),
    ("Puedes pasar la clave en un archivo aparte o escanearlo todo de golpe, con la clave mezclada entre los exámenes.",
     "You can provide the answer key in a separate file or scan everything at once, with the answer key mixed in with the tests."),
    ("Clave y exámenes por separado",
     "Answer key and tests separately"),
    ("Todo junto en el mismo escaneo",
     "All together in the same scan"),
    ("1. Hoja(s) clave",
     "1. Answer key(s)"),
    ("Arrastra la hoja rellenada con las respuestas correctas (la del 10). Si hay varios modelos, una por modelo con su burbuja de MODELO marcada; puedes cambiar el modelo detectado.",
     "Drag in the sheet filled in with the correct answers (a perfect test). If there are several versions, one per version with its VERSION bubble marked; you can change the detected version."),
    ("Arrastra aquí las claves (foto o PDF) o haz clic para elegirlas",
     "Drag the answer keys here (photo or PDF) or click to choose them"),
    ("<th>Archivo</th><th>Modelo</th><th>Preguntas</th><th>Opciones</th>",
     "<th>File</th><th>Version</th><th>Questions</th><th>Options</th>"),
    ("2. Exámenes de los alumnos",
     "2. Student tests"),
    ("Fotos o PDF escaneados (un PDF puede tener muchas páginas). Puedes arrastrar varios a la vez o una carpeta entera.",
     "Scanned photos or PDFs (a PDF can have many pages). You can drag in several at once or a whole folder."),
    ("Arrastra aquí los exámenes (archivos o carpeta) o haz clic para elegirlos",
     "Drag the tests here (files or folder) or click to choose them"),
    ("Quitar todos",
     "Remove all"),
    ("3. Corregir",
     "3. Grade"),
    ("¿Cuánto resta cada fallo? Lo habitual: un tercio con 4 opciones y un cuarto con 5.",
     "How much does each wrong answer cost? Typically a third with 4 options and a quarter with 5."),
    (">No resta<",
     ">No penalty<"),
    ("1 fallo = −1 acierto",
     "1 wrong = −1 right"),
    (">Medio<",
     ">Half<"),
    (">Un tercio<",
     ">A third<"),
    (">Un cuarto<",
     ">A quarter<"),
    (">Otro…<",
     ">Other…<"),
    ("Cada fallo resta <input",
     "Each wrong answer costs <input"),
    ("placeholder=\"0,2 o 1/5\"",
     "placeholder=\"0.2 or 1/5\""),
    ("> aciertos <",
     "> right answers <"),
    ("(en positivo)",
     "(as a positive number)"),
    ("Más opciones: nota sobre, redondeo, varias correctas, lista de clase",
     "More options: grade out of, rounding, several correct answers, class list"),
    ("<label>Nota sobre",
     "<label>Grade out of"),
    ("<label>Redondeo",
     "<label>Rounding"),
    (">sin redondear (2 decimales)<",
     ">no rounding (2 decimals)<"),
    (">a 1 decimal<",
     ">to 1 decimal<"),
    (">a cuartos (0,25)<",
     ">to quarters (0.25)<"),
    (">a medios puntos (0,5)<",
     ">to half points (0.5)<"),
    (">a enteros<",
     ">to whole numbers<"),
    ("Preguntas con varias correctas: si el alumno marca solo parte de ellas",
     "Questions with several correct answers: if the student marks only some of them"),
    (">es fallo (resta)<",
     ">counts as wrong (penalized)<"),
    (">es acierto<",
     ">counts as right<"),
    (">suma la parte proporcional, sin restar<",
     ">partial credit, no penalty<"),
    (">ni suma ni resta<",
     ">neither adds nor subtracts<"),
    ("Lista de clase (opcional): pega los nombres, uno por línea, en el orden de los números de hoja. Saldrán en la columna Alumno/a del Excel.",
     "Class list (optional): paste the names, one per line, in sheet-number order. They will appear in the Student column of the Excel file."),
    ("<button id=\"go\" disabled>Corregir</button>",
     "<button id=\"go\" disabled>Grade</button>"),
    ("Empezar de nuevo",
     "Start over"),
    ("Descargar Excel",
     "Download Excel"),
    ("Imágenes de revisión (.zip)",
     "Review images (.zip)"),
    ("<th>Nº hoja</th><th>Alumno/a</th><th>Modelo</th><th>NIA</th><th>Aciertos</th><th>Fallos</th><th>Blanco</th><th>Nota</th><th>Revisar</th>",
     "<th>Sheet no.</th><th>Student</th><th>Version</th><th>Student ID</th><th>Right</th><th>Wrong</th><th>Blank</th><th>Grade</th><th>Check</th>"),
    (">Cerrar el corrector<",
     ">Close the grader<"),
    ("toLocaleString('es-ES'",
     "toLocaleString('en-US'"),
    ("No hay conexión con el corrector",
     "No connection to the grader"),
    ("'Subiendo '+(files.length>1?i+' de '+",
     "'Uploading '+(files.length>1?i+' of '+"),
    (": no se ha podido leer (¿es una carpeta?)",
     ": could not be read (is it a folder?)"),
    ("1. Escaneo con la clave y los exámenes",
     "1. Scan with the answer key and the tests"),
    ("2. Corregir",
     "2. Grade"),
    ("Arrastra todo junto. La clave tiene que ser una hoja SIN número (sin código de barras) y puede ir en cualquier página; si hay varios modelos, una clave por modelo con su MODELO marcado. Los exámenes, en hojas numeradas.",
     "Drag everything in together. The answer key must be a sheet WITHOUT a number (no barcode) and can be on any page; if there are several versions, one answer key per version with its VERSION marked. The tests must be on numbered sheets."),
    ("Arrastra aquí el escaneo completo (clave + exámenes) o haz clic para elegirlo",
     "Drag the complete scan here (answer key + tests) or click to choose it"),
    ("Único / sin modelo",
     "Single / no version"),
    ("title=\"Quitar\"",
     "title=\"Remove\""),
    (" archivo(s) cargado(s): ",
     " file(s) loaded: "),
    ("' y '+(names.length-6)+' más'",
     "' and '+(names.length-6)+' more'"),
    ("Escribe cuánto resta cada fallo en «Otro…» (por ejemplo 0,2 o 1/5).",
     "Type how much each wrong answer costs in “Other…” (for example 0.2 or 1/5)."),
    ("«Nota sobre» tiene que ser un número mayor que 0, por ejemplo 10.",
     "“Grade out of” must be a number greater than 0, for example 10."),
    ("'Leyendo hoja '+e.hecho+' de '+e.total:'Preparando…'",
     "'Reading sheet '+e.hecho+' of '+e.total:'Getting ready…'"),
    ("<br>Claves encontradas: ",
     "<br>Answer keys found: "),
    (" hoja(s) corregida(s)",
     " sheet(s) graded"),
    (" · nota media ",
     " · average grade "),
    (" para revisar</span>",
     " to check</span>"),
    ("Claves encontradas en el escaneo:",
     "Answer keys found in the scan:"),
    ("<b>Penalización:</b>",
     "<b>Penalty:</b>"),
    ("'Terminado'",
     "'Done'"),
    ("Corrector cerrado",
     "Grader closed"),
    ("Ya puedes cerrar esta pestaña.",
     "You can now close this tab."),
]
