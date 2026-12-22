/* Textos en inglés (en) y valenciano (va): {texto en español: traducción}. Los {} son los datos, en el
   mismo orden. Si cambias un texto en español, cámbialo también aquí: «node pruebas/idiomas.mjs» avisa. */
const TEXTOS = {
  en: {
   // textos T`...` de app.js
   ui: {
    "Hay una versión nueva del corrector. Se usará al recargar la página (no se pierde la corrección).":
      "A new version of the grader is available. It will be used when you reload the page (your grading is kept).",
    "Recuperada la corrección anterior ({} hojas)":
      "Previous session recovered ({} sheets)",
    "⚠ revisar · ":
      "⚠ check · ",
    "<span class=\"big\">Hoja {} · {}</span>{}Retírala y pon la siguiente":
      "<span class=\"big\">Sheet {} · {}</span>{}Take it away and place the next one",
    " · modelo ":
      " · version ",
    "<span class=\"big\">Clave{}</span>Retírala y pon el primer examen":
      "<span class=\"big\">Answer key{}</span>Take it away and place the first test",
    "{} leídas":
      "{} read",
    "No se ha podido leer: {}<br>Vuelve a encuadrarla":
      "Could not be read: {}<br>Frame it again",
    "Cámara ":
      "Camera ",
    "Leyendo…":
      "Reading…",
    "Encuadra la hoja entera con sus 4 esquinas negras":
      "Fit the whole sheet in the frame, with its 4 black corners",
    "Se ven {} de las 4 esquinas":
      "{} of the 4 corners visible",
    "Quieto…":
      "Hold still…",
    "Pon la siguiente hoja":
      "Place the next sheet",
    "No se ha podido abrir la cámara. Usa «Hacer foto» o «Fotos o PDF».":
      "The camera could not be opened. Use “Take photo” or “Photos or PDF”.",
    "La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.":
      "The camera is being used by another app. Close it and try again.",
    "No se encuentra ninguna cámara. Usa «Fotos o PDF».":
      "No camera found. Use “Photos or PDF”.",
    "No hay permiso para usar la cámara. Actívalo en los ajustes del navegador (icono del candado › Permisos › Cámara) y vuelve a intentarlo, o usa «Hacer foto».":
      "No permission to use the camera. Allow it in your browser settings (padlock icon › Permissions › Camera) and try again, or use “Take photo”.",
    "Este navegador no permite usar la cámara aquí. Usa «Hacer foto».":
      "This browser cannot use the camera here. Use “Take photo”.",
    "¿Empezar una corrección nueva? Se borrarán las hojas leídas (descarga antes el Excel si lo necesitas).":
      "Start a new grading session? The sheets already read will be deleted (download the Excel file first if you need it).",
    "No se ha podido compartir: ":
      "Could not share: ",
    "Este navegador no permite compartir archivos: lo descargo.":
      "This browser cannot share files: downloading it instead.",
    "Resultados del test":
      "Test results",
    "Preparando el Excel…":
      "Preparing the Excel file…",
    "Aún quedan {} hojas por leer y no saldrán en el Excel. ¿Compartirlo ya?":
      "{} sheets still to be read will not be in the Excel file. Share it now?",
    "No se ha podido crear el Excel: ":
      "The Excel file could not be created: ",
    "Aún quedan {} hojas por leer y no saldrán en el Excel. ¿Descargarlo ya?":
      "{} sheets still to be read will not be in the Excel file. Download it now?",
    "resultados_test_{}-{}-{}.xlsx":
      "test_results_{}-{}-{}.xlsx",
    "Corrector Hoja de Burbujas (web) v":
      "Bubble Sheet Grader (web) v",
    "Versión":
      "Program",
    "sin ninguna respuesta: nota 0, avisada y fuera de la media, por si el alumno/a no se presentó":
      "no answers at all: grade 0, flagged and left out of the average, in case the student was absent",
    "Hoja en blanco":
      "Blank sheet",
    "nº de hoja que falta entre los leídos: se deja la fila para que la lista no se descuadre":
      "sheet number missing among those read: the row is kept so the list stays aligned",
    "No presentado":
      "Absent",
    "si marca solo parte, ni suma ni resta":
      "marking only some neither adds nor subtracts",
    "si marca solo parte, suma la parte proporcional (sin restar)":
      "marking only some earns partial credit (no penalty)",
    "si marca solo parte, cuenta como acierto":
      "marking only some counts as right",
    "hay que marcarlas todas (si marca solo parte, es fallo y resta)":
      "all must be marked (marking only some is wrong and is penalized)",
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
    "Amarillo":
      "Yellow",
    "solo parte de las correctas (según la opción elegida)":
      "only some of the correct answers (depending on the option chosen)",
    "Azul":
      "Blue",
    "en blanco":
      "blank",
    "Gris":
      "Gray",
    "respuesta incorrecta":
      "wrong answer",
    "Rojo":
      "Red",
    "respuesta correcta":
      "correct answer",
    "Verde":
      "Green",
    "Penalización":
      "Penalty",
    "(aciertos − penalización × fallos) / nº de preguntas de la clave × {} (mínimo 0), redondeada {}":
      "(right − penalty × wrong) / no. of questions in the key × {} (minimum 0); rounding: {}",
    "Nota":
      "Grade",
    "a múltiplos de ":
      "to multiples of ",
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
    "corregidas a mano: ":
      "corrected by hand: ",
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
    "Corrector Hoja de Burbujas ":
      "Bubble Sheet Grader ",
    "Ya hay otra hoja con el nº {}. ¿Ponerlo igualmente?":
      "There is already another sheet with number {}. Use it anyway?",
    "El nº de hoja tiene que ser un número entre 1 y 999.":
      "The sheet number must be between 1 and 999.",
    "Escribe un número de pregunta de la hoja, por ejemplo 12.":
      "Type a question number from the sheet, for example 12.",
    "<label>Nº de hoja<input id=\"edHoja\" inputmode=\"numeric\" value=\"{}\" placeholder=\"sin número\"></label>\n    <label>Modelo<select id=\"edModelo\">{}</select></label>":
      "<label>Sheet no.<input id=\"edHoja\" inputmode=\"numeric\" value=\"{}\" placeholder=\"no number\"></label>\n    <label>Version<select id=\"edModelo\">{}</select></label>",
    "<div class=\"edit\">\n    {}\n    <div class=\"full\"><label>Corregir otra pregunta<input id=\"edQ\" inputmode=\"numeric\" placeholder=\"nº de pregunta (1–{})\"></label><button type=\"button\" class=\"sec\" id=\"edQgo\">Corregir</button></div>\n  </div>":
      "<div class=\"edit\">\n    {}\n    <div class=\"full\"><label>Correct another question<input id=\"edQ\" inputmode=\"numeric\" placeholder=\"question no. (1–{})\"></label><button type=\"button\" class=\"sec\" id=\"edQgo\">Correct</button></div>\n  </div>",
    "Sin modelo":
      "No version",
    "Modelo ":
      "Version ",
    "<div class=\"q\"><b>P{}</b>{}\n        <button type=\"button\" data-fix=\"{}\" data-l=\"\" style=\"min-width:auto;padding:8px 10px\" class=\"{}\" aria-pressed=\"{}\">En blanco</button>\n        <span class=\"hint\" style=\"margin:0\">{}</span></div>":
      "<div class=\"q\"><b>Q{}</b>{}\n        <button type=\"button\" data-fix=\"{}\" data-l=\"\" style=\"min-width:auto;padding:8px 10px\" class=\"{}\" aria-pressed=\"{}\">Blank</button>\n        <span class=\"hint\" style=\"margin:0\">{}</span></div>",
    "<div class=\"fix\"><b>Revisa estas preguntas</b><div class=\"hint\" style=\"margin:2px 0 0\">Mira la imagen de abajo y toca la respuesta que vale para cada pregunta. La nota se recalcula sola.</div>":
      "<div class=\"fix\"><b>Check these questions</b><div class=\"hint\" style=\"margin:2px 0 0\">Look at the image below and tap the answer that counts for each question. The grade is recalculated automatically.</div>",
    "· {} bien, {} mal, {} en blanco":
      "· {} right, {} wrong, {} blank",
    "Usar como clave":
      "Use as answer key",
    "Es un examen":
      "This is a test",
    "(sin número)":
      "(no number)",
    "Hoja {}":
      "Sheet {}",
    "Clave":
      "Answer key",
    "<div><b>{}</b>corregidos</div><div><b>{}</b>media</div><div><b>{}</b>aprobados</div><div><b>{}</b>suspensos</div>":
      "<div><b>{}</b>graded</div><div><b>{}</b>average</div><div><b>{}</b>passed</div><div><b>{}</b>failed</div>",
    "<div class=\"row\"><div class=\"num e\">!</div><div class=\"main\"><div class=\"t\">No se ha podido leer</div><div class=\"s\">{}: {}</div></div><button class=\"ghost\" data-del=\"{}\">Quitar</button></div>":
      "<div class=\"row\"><div class=\"num e\">!</div><div class=\"main\"><div class=\"t\">Could not be read</div><div class=\"s\">{}: {}</div></div><button class=\"ghost\" data-del=\"{}\">Remove</button></div>",
    "<div class=\"empty\">Clave lista. Ahora añade los exámenes (hojas numeradas).</div>":
      "<div class=\"empty\">Answer key ready. Now add the tests (numbered sheets).</div>",
    "<div class=\"empty\">Cuando añadas exámenes, aquí aparecerán las notas. Toca una hoja para revisarla.</div>":
      "<div class=\"empty\">Grades will appear here as you add tests. Tap a sheet to check it.</div>",
    "<span class=\"badge\">NIA ":
      "<span class=\"badge\">ID ",
    "<span class=\"badge\">Modelo ":
      "<span class=\"badge\">Version ",
    "sin número":
      "without a number",
    "{} bien · {} mal · {} en blanco":
      "{} right · {} wrong · {} blank",
    "sin nota: falta la clave (la hoja sin número)":
      "no grade: the answer key is missing (the sheet without a number)",
    "sin nota: revisa el aviso rojo de la clave":
      "no grade: check the red notice about the answer key",
    "sin clave para este modelo: añade la clave de ese modelo":
      "no answer key for this version: add the key for that version",
    ". Cambia el modelo de una de ellas en su desplegable o quita la que sobra.":
      ". Change the version of one of them in its drop-down list, or remove the extra one.",
    ". Elige su modelo en el desplegable de la clave o quita la que sobra (tócala y «Quitar»).":
      ". Choose its version in the answer key’s drop-down list, or remove the extra one (tap it, then “Remove”).",
    "<div class=\"empty\">Aún no hay ninguna clave. Fotografía la hoja sin número con las respuestas correctas.</div>":
      "<div class=\"empty\">No answer key yet. Take a photo of the sheet without a number, with the correct answers.</div>",
    "<div class=\"row\" data-id=\"{}\" tabindex=\"0\" role=\"button\" aria-label=\"Ver clave {}\"><div class=\"num k\">✓</div><div class=\"main\"><div class=\"t\">{} preguntas</div><div class=\"s\">{} opciones · {}</div></div>\n      <select data-model=\"{}\" aria-label=\"Modelo de esta clave\">{}</select></div>":
      "<div class=\"row\" data-id=\"{}\" tabindex=\"0\" role=\"button\" aria-label=\"View answer key {}\"><div class=\"num k\">✓</div><div class=\"main\"><div class=\"t\">{} questions</div><div class=\"s\">{} options · {}</div></div>\n      <select data-model=\"{}\" aria-label=\"Version of this answer key\">{}</select></div>",
    "Único / sin modelo":
      "Single / no version",
    "Hoja {} quitada.":
      "Sheet {} removed.",
    "Aviso quitado.":
      "Notice removed.",
    "Clave quitada.":
      "Answer key removed.",
    "Clave añadida{}":
      "Answer key added{}",
    "Clave actualizada":
      "Answer key updated",
    "Clave del modelo {} actualizada":
      "Answer key for version {} updated",
    "Hoja {} repetida: me quedo con la última lectura":
      "Sheet {} repeated: keeping the latest reading",
    "Abriendo PDF…":
      "Opening PDF…",
    "Leyendo hojas… quedan {}":
      "Reading sheets… {} left",
    "Preparando el lector…":
      "Getting the reader ready…",
    "Deshacer":
      "Undo",
    "). Recarga la página con conexión a internet; si sigue fallando, actualiza Chrome o Safari.":
      "). Reload the page with an internet connection; if it still fails, update Chrome or Safari.",
    "No se ha podido cargar el lector (":
      "The reader could not be loaded (",
    "Alumno/a":
      "Student",
    "NIA":
      "Student ID",
    "P":
      "Q",
    "Revisar hoja {}, nota {}":
      "Check sheet {}, grade {}",
   },
   // mensajes del lector (omr.js) y avisos guardados: se traducen al mostrarlos, con tr()
   msg: {
    "no es una foto ni un PDF que se pueda abrir. Usa JPG, PNG o PDF (en iPhone: Ajustes › Cámara › Formatos › Más compatible).":
      "not a photo or PDF that can be opened. Use JPG, PNG or PDF (on iPhone: Settings › Camera › Formats › Most Compatible).",
    "el PDF está dañado o protegido con contraseña. Vuelve a escanearlo o expórtalo de nuevo.":
      "the PDF is damaged or password-protected. Scan it or export it again.",
    "{}. Repite la foto con las 4 esquinas negras dentro, buena luz y la hoja plana.":
      "{}. Take the photo again with the 4 black corners in the frame, good light and the sheet flat.",
    "hoja sin número con NIA: se corrige como examen (pon el nº de hoja al revisarla)":
      "sheet without a number but with a student ID: graded as a test (add the sheet number when you check it)",
    "modelo puesto a mano":
      "version set by hand",
    "nº de hoja puesto a mano":
      "sheet number set by hand",
    "corregida a mano":
      "corrected by hand",
    "No presentado":
      "Absent",
    "error al leer la hoja: {}":
      "error reading the sheet: {}",
    "no se encuentran las marcas de las esquinas":
      "the corner marks were not found",
    "falta una marca de esquina (leída con las otras tres)":
      "one corner mark is missing (read using the other three)",
    "solo se ven {} de las 4 marcas de las esquinas: saca la hoja entera en la foto":
      "only {} of the 4 corner marks are visible: get the whole sheet in the photo",
    "faltan {} marcas de esquina (leída con las marcas de los lados): revisa la lectura":
      "{} corner marks are missing (read using the side marks): check the reading",
    "no se puede enderezar la hoja":
      "the sheet cannot be straightened",
    "escaneo en blanco y negro: las marcas flojas pueden perderse (escanea en gris)":
      "black-and-white scan: faint marks may be lost (scan in grayscale)",
    "el QR dice hoja {} y el código de bloques {}: comprueba el nº":
      "the QR says sheet {} and the block code {}: check the number",
    "código de barras no leído":
      "barcode not read",
    "QR no leído":
      "QR not read",
    "hoja muy curvada o deformada: revisa la lectura":
      "sheet very curved or distorted: check the reading",
    "varios modelos marcados":
      "several versions marked",
    "NIA: columna con varias marcas":
      "ID: column with several marks",
    "CODIGO: columna con varias marcas":
      "EXAM CODE: column with several marks",
    "NIA: faltan cifras":
      "ID: digits missing",
    "tachada {}, marca dudosa {}":
      "{} crossed out, unclear mark {}",
    "tachada {}":
      "{} crossed out",
    "marca dudosa {}":
      "unclear mark {}",
    "preguntas {} fuera de la foto: no se han podido leer":
      "questions {} outside the photo: could not be read",
    "No resta ({})":
      "No penalty ({})",
    "1 fallo resta 1 acierto ({})":
      "each wrong answer costs 1 right answer ({})",
    "1 fallo resta medio acierto ({})":
      "each wrong answer costs half a right answer ({})",
    "1 fallo resta un tercio ({})":
      "each wrong answer costs a third ({})",
    "1 fallo resta un cuarto ({})":
      "each wrong answer costs a quarter ({})",
    "cada fallo resta {}":
      "each wrong answer costs {}",
    "No hay ninguna clave válida":
      "There is no valid answer key",
    "La clave «{}» no tiene marcado el MODELO (A, B, C o D)":
      "Answer key “{}” has no VERSION marked (A, B, C or D)",
    "Hay dos claves del modelo {}":
      "There are two answer keys for version {}",
    "modelo sin marcar":
      "version not marked",
    "no hay clave del modelo {}":
      "no answer key for version {}",
    "modelo {}, pero solo hay clave del modelo {}":
      "version {}, but the only answer key is for version {}",
    "hoja en blanco (¿no presentado?)":
      "blank sheet (absent?)",
    "{} y {}":
      "{} and {}",
    "hay hojas de los modelos {}, pero una sola clave sin modelo: ¿falta alguna clave?":
      "there are sheets for versions {}, but only one answer key with no version: is a key missing?",
    "varias marcas en {}":
      "several marks in {}",
    "ver preguntas {}":
      "see questions {}",
   },
   // elementos data-t de index.html (clave: su HTML en español)
   html: {
    "Corrector Hoja de Burbujas":
      "Bubble Sheet Grader",
    "Corrector Hoja de Burbujas<small>v1.7 · todo se procesa en tu dispositivo</small>":
      "Bubble Sheet Grader<small>v1.7 · everything is processed on your device</small>",
    "Preparando el lector… la primera vez tarda unos segundos (después funciona sin conexión). Puedes ir añadiendo hojas: se leerán en cuanto esté listo.":
      "Getting the reader ready… the first time takes a few seconds (after that it works offline). You can start adding sheets: they will be read as soon as it is ready.",
    "1. Añade las hojas":
      "1. Add the sheets",
    "Empieza por la <b>clave</b> (hoja sin número, con las respuestas correctas) y sigue con los exámenes. Las hojas sin número se toman como clave.":
      "Start with the <b>answer key</b> (the sheet without a number, with the correct answers) and continue with the tests. Sheets without a number are treated as answer keys.",
    "📷 Hacer foto":
      "📷 Take photo",
    "📁 Fotos o PDF":
      "📁 Photos or PDF",
    "🎥 Escáner continuo: ir pasando hojas":
      "🎥 Continuous scanner: one sheet after another",
    "2. Clave<span id=\"keyCount\"></span>":
      "2. Answer key<span id=\"keyCount\"></span>",
    "Si hay varios modelos, una clave por modelo con su burbuja de MODELO marcada. Puedes cambiar el modelo detectado.":
      "If there are several versions, use one answer key per version with its VERSION bubble marked. You can change the detected version.",
    "3. ¿Cómo se calcula la nota?":
      "3. How is the grade calculated?",
    "¿Cuánto resta cada fallo? Lo habitual: un tercio con 4 opciones y un cuarto con 5. Puedes cambiarlo cuando quieras: las notas se recalculan solas.":
      "How much does each wrong answer cost? Typically a third with 4 options and a quarter with 5. You can change it at any time: grades are recalculated automatically.",
    "<input type=\"radio\" name=\"p\" value=\"0\" checked>No resta":
      "<input type=\"radio\" name=\"p\" value=\"0\" checked>No penalty",
    "<input type=\"radio\" name=\"p\" value=\"1\">1 fallo = −1 acierto":
      "<input type=\"radio\" name=\"p\" value=\"1\">1 wrong = −1 right",
    "<input type=\"radio\" name=\"p\" value=\"1/2\">Medio":
      "<input type=\"radio\" name=\"p\" value=\"1/2\">Half",
    "<input type=\"radio\" name=\"p\" value=\"1/3\">Un tercio":
      "<input type=\"radio\" name=\"p\" value=\"1/3\">A third",
    "<input type=\"radio\" name=\"p\" value=\"1/4\">Un cuarto":
      "<input type=\"radio\" name=\"p\" value=\"1/4\">A quarter",
    "<input type=\"radio\" name=\"p\" value=\"otro\">Otro…":
      "<input type=\"radio\" name=\"p\" value=\"otro\">Other…",
    "<label for=\"pother\" style=\"display:inline\">Cada fallo resta</label> <input id=\"pother\" placeholder=\"0,2 o 1/5\" inputmode=\"decimal\" style=\"width:110px\" aria-describedby=\"potherErr\"> aciertos <span class=\"hint\">(en positivo)</span><span id=\"potherErr\" role=\"alert\" hidden>Escribe un número, por ejemplo 0,25 o 1/5.</span>":
      "<label for=\"pother\" style=\"display:inline\">Each wrong answer costs</label> <input id=\"pother\" placeholder=\"0.2 or 1/5\" inputmode=\"decimal\" style=\"width:110px\" aria-describedby=\"potherErr\"> right answers <span class=\"hint\">(as a positive number)</span><span id=\"potherErr\" role=\"alert\" hidden>Type a number, for example 0.25 or 1/5.</span>",
    "Más opciones: nota sobre, redondeo, varias correctas, lista de clase":
      "More options: grade out of, rounding, several correct answers, class list",
    "<label>Nota sobre<input id=\"osobre\" value=\"10\" inputmode=\"decimal\"></label> <label>Redondeo<select id=\"opaso\"><option value=\"0.01\">Sin redondear</option><option value=\"0.1\">A 1 decimal</option><option value=\"0.25\">A cuartos (0,25)</option><option value=\"0.5\">A medios puntos (0,5)</option><option value=\"1\">A enteros</option></select></label> <label class=\"full\">Preguntas con varias correctas: si el alumno marca solo parte de ellas<select id=\"ovarias\"><option value=\"exactas\">Es fallo (resta)</option><option value=\"cualquiera\">Es acierto</option><option value=\"proporcional\">Suma la parte proporcional, sin restar</option><option value=\"neutra\">Ni suma ni resta</option></select></label> <label class=\"full\">Lista de clase (opcional)<span class=\"hint\" style=\"margin:0\">Pega los nombres, uno por línea, en el orden de los números de hoja (copiados de ITACA o Aules). Saldrán junto a cada nota y en el Excel.</span> <textarea id=\"olista\" rows=\"5\" placeholder=\"GARCÍA LÓPEZ, Ana&#10;MARTÍNEZ PÉREZ, Luis&#10;…\"></textarea></label>":
      "<label>Grade out of<input id=\"osobre\" value=\"10\" inputmode=\"decimal\"></label> <label>Rounding<select id=\"opaso\"><option value=\"0.01\">No rounding</option><option value=\"0.1\">To 1 decimal</option><option value=\"0.25\">To quarters (0.25)</option><option value=\"0.5\">To half points (0.5)</option><option value=\"1\">To whole numbers</option></select></label> <label class=\"full\">Questions with several correct answers: if the student marks only some of them<select id=\"ovarias\"><option value=\"exactas\">Counts as wrong (penalized)</option><option value=\"cualquiera\">Counts as right</option><option value=\"proporcional\">Partial credit, no penalty</option><option value=\"neutra\">Neither adds nor subtracts</option></select></label> <label class=\"full\">Class list (optional)<span class=\"hint\" style=\"margin:0\">Paste the names, one per line, in sheet-number order (copied from Moodle, for example). They will appear next to each grade and in the Excel file.</span> <textarea id=\"olista\" rows=\"5\" placeholder=\"GARCÍA LÓPEZ, Ana&#10;MARTÍNEZ PÉREZ, Luis&#10;…\"></textarea></label>",
    "4. Resultados<span id=\"resCount\"></span>":
      "4. Results<span id=\"resCount\"></span>",
    "Corrector Hoja de Burbujas · <a href=\"https://github.com/jlcmes/HojasTestBurbujas\" target=\"_blank\" rel=\"noopener\">hojas y tutorial</a><br>Las fotos no salen de tu dispositivo.":
      "Bubble Sheet Grader · <a href=\"https://github.com/jlcmes/HojasTestBurbujas\" target=\"_blank\" rel=\"noopener\">sheets and instructions</a><br>Photos never leave your device.",
    "Compartir":
      "Share",
    "Nueva":
      "New",
    "Hoja":
      "Sheet",
    "Usar como clave":
      "Use as answer key",
    "Quitar":
      "Remove",
    "Cerrar":
      "Close",
    "<i style=\"background:#1f8a4c\"></i>bien<i style=\"background:#c0392b\"></i>mal<i style=\"background:#e6a700\"></i>correcta no marcada<i style=\"background:#999\"></i>tachada<i style=\"background:#ff7a00\"></i>dudosa":
      "<i style=\"background:#1f8a4c\"></i>right<i style=\"background:#c0392b\"></i>wrong<i style=\"background:#e6a700\"></i>correct, not marked<i style=\"background:#999\"></i>crossed out<i style=\"background:#ff7a00\"></i>unclear",
    "La imagen de esta hoja ya no está guardada en el móvil (por ejemplo, si el navegador liberó espacio). Los resultados sí se conservan.":
      "The image of this sheet is no longer stored on this device (for example, because the browser freed up space). The results are kept.",
    "Cómo se usa":
      "How to use it",
    "<li>Rellena una <b>hoja sin numerar</b> con las respuestas correctas (la del 10). Si hay varios modelos, una por modelo con su burbuja de MODELO marcada.</li> <li>Pulsa <b>Hacer foto</b> y fotografía la clave. Después fotografía los exámenes (hojas numeradas), o usa el <b>escáner continuo</b> y ve pasando hojas: cada vez que la cámara ve las cuatro esquinas, la lee sola.</li> <li>También puedes subir <b>fotos o PDF</b> escaneados, con la clave mezclada o aparte.</li> <li>Elige cuánto restan los fallos y descarga el <b>Excel</b>.</li>":
      "<li>Fill in an <b>unnumbered sheet</b> with the correct answers (a perfect test). If there are several versions, fill in one per version with its VERSION bubble marked.</li> <li>Tap <b>Take photo</b> and photograph the answer key. Then photograph the tests (numbered sheets), or use the <b>continuous scanner</b> and place one sheet after another: whenever the camera sees all four corners, it reads the sheet automatically.</li> <li>You can also upload scanned <b>photos or PDFs</b>, with the answer key mixed in or separate.</li> <li>Choose how much wrong answers cost and download the <b>Excel</b> file.</li>",
    "Consejos: buena luz, hoja plana y las cuatro esquinas negras dentro de la foto. Si una hoja se fotografía dos veces, se queda la última. Toca una hoja para ver cómo se ha leído, elegir tú la respuesta de las marcas dudosas o corregir cualquier pregunta, el modelo o el nº de hoja.":
      "Tips: good light, a flat sheet and all four black corners in the photo. If a sheet is photographed twice, the last one is kept. Tap a sheet to see how it was read, choose the answer yourself for unclear marks, or correct any question, the version or the sheet number.",
    "Truco: da a cada alumno/a la hoja con su número de lista y pega la lista de clase en «Más opciones». El Excel saldrá con los nombres y en el orden de tu lista.":
      "Trick: give each student the sheet with their number on the class list, and paste the class list in “More options”. The Excel file will have the names, in the order of your list.",
    "Para instalarla como una app: en el menú del navegador, <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>. Funciona sin conexión.":
      "To install it as an app: in the browser menu, <b>Install app</b> or <b>Add to Home Screen</b>. It works offline.",
    "Escáner continuo":
      "Continuous scanner",
    "Terminar":
      "Finish",
    "Encuadra la hoja entera con sus 4 esquinas negras":
      "Fit the whole sheet in the frame, with its 4 black corners",
   },
  },
  va: {
   // textos T`...` de app.js
   ui: {
    "No se ha podido cargar el lector (":
      "No s'ha pogut carregar el lector (",
    "). Recarga la página con conexión a internet; si sigue fallando, actualiza Chrome o Safari.":
      "). Recarrega la pàgina amb connexió a internet; si continua fallant, actualitza Chrome o Safari.",
    "Deshacer":
      "Desfer",
    "Leyendo hojas… quedan {}":
      "Llegint fulls… en queden {}",
    "Preparando el lector…":
      "Preparant el lector…",
    "Abriendo PDF…":
      "Obrint el PDF…",
    "Hoja {} repetida: me quedo con la última lectura":
      "Full {} repetit: em quede amb l'última lectura",
    "Clave del modelo {} actualizada":
      "Clau del model {} actualitzada",
    "Clave actualizada":
      "Clau actualitzada",
    "Clave añadida{}":
      "Clau afegida{}",
    " · modelo ":
      " · model ",
    "Clave quitada.":
      "Clau llevada.",
    "Aviso quitado.":
      "Avís llevat.",
    "Hoja {} quitada.":
      "Full {} llevat.",
    "Modelo ":
      "Model ",
    "Único / sin modelo":
      "Únic / sense model",
    "<div class=\"row\" data-id=\"{}\" tabindex=\"0\" role=\"button\" aria-label=\"Ver clave {}\"><div class=\"num k\">✓</div><div class=\"main\"><div class=\"t\">{} preguntas</div><div class=\"s\">{} opciones · {}</div></div>\n      <select data-model=\"{}\" aria-label=\"Modelo de esta clave\">{}</select></div>":
      "<div class=\"row\" data-id=\"{}\" tabindex=\"0\" role=\"button\" aria-label=\"Veure la clau {}\"><div class=\"num k\">✓</div><div class=\"main\"><div class=\"t\">{} preguntes</div><div class=\"s\">{} opcions · {}</div></div>\n      <select data-model=\"{}\" aria-label=\"Model d'esta clau\">{}</select></div>",
    "<div class=\"empty\">Aún no hay ninguna clave. Fotografía la hoja sin número con las respuestas correctas.</div>":
      "<div class=\"empty\">Encara no hi ha cap clau. Fotografia el full sense número amb les respostes correctes.</div>",
    ". Elige su modelo en el desplegable de la clave o quita la que sobra (tócala y «Quitar»).":
      ". Tria el seu model en el desplegable de la clau o lleva la que sobra (toca-la i «Llevar»).",
    ". Cambia el modelo de una de ellas en su desplegable o quita la que sobra.":
      ". Canvia el model d'una d'elles en el seu desplegable o lleva la que sobra.",
    "sin clave para este modelo: añade la clave de ese modelo":
      "sense clau per a este model: afig la clau d'eixe model",
    "sin nota: revisa el aviso rojo de la clave":
      "sense nota: revisa l'avís roig de la clau",
    "sin nota: falta la clave (la hoja sin número)":
      "sense nota: falta la clau (el full sense número)",
    "{} bien · {} mal · {} en blanco":
      "{} bé · {} mal · {} en blanc",
    "sin número":
      "sense número",
    "<span class=\"badge\">Modelo ":
      "<span class=\"badge\">Model ",
    "<span class=\"badge\">NIA ":
      "<span class=\"badge\">NIA ",
    "<div class=\"empty\">Cuando añadas exámenes, aquí aparecerán las notas. Toca una hoja para revisarla.</div>":
      "<div class=\"empty\">Quan afiges exàmens, ací apareixeran les notes. Toca un full per a revisar-lo.</div>",
    "<div class=\"empty\">Clave lista. Ahora añade los exámenes (hojas numeradas).</div>":
      "<div class=\"empty\">Clau preparada. Ara afig els exàmens (fulls numerats).</div>",
    "<div class=\"row\"><div class=\"num e\">!</div><div class=\"main\"><div class=\"t\">No se ha podido leer</div><div class=\"s\">{}: {}</div></div><button class=\"ghost\" data-del=\"{}\">Quitar</button></div>":
      "<div class=\"row\"><div class=\"num e\">!</div><div class=\"main\"><div class=\"t\">No s'ha pogut llegir</div><div class=\"s\">{}: {}</div></div><button class=\"ghost\" data-del=\"{}\">Llevar</button></div>",
    "<div><b>{}</b>corregidos</div><div><b>{}</b>media</div><div><b>{}</b>aprobados</div><div><b>{}</b>suspensos</div>":
      "<div><b>{}</b>corregits</div><div><b>{}</b>mitjana</div><div><b>{}</b>aprovats</div><div><b>{}</b>suspesos</div>",
    "Clave":
      "Clau",
    "Hoja {}":
      "Full {}",
    "(sin número)":
      "(sense número)",
    "Es un examen":
      "És un examen",
    "Usar como clave":
      "Usar com a clau",
    "· {} bien, {} mal, {} en blanco":
      "· {} bé, {} mal, {} en blanc",
    "<div class=\"fix\"><b>Revisa estas preguntas</b><div class=\"hint\" style=\"margin:2px 0 0\">Mira la imagen de abajo y toca la respuesta que vale para cada pregunta. La nota se recalcula sola.</div>":
      "<div class=\"fix\"><b>Revisa estes preguntes</b><div class=\"hint\" style=\"margin:2px 0 0\">Mira la imatge de baix i toca la resposta que val per a cada pregunta. La nota es recalcula sola.</div>",
    "<div class=\"q\"><b>P{}</b>{}\n        <button type=\"button\" data-fix=\"{}\" data-l=\"\" style=\"min-width:auto;padding:8px 10px\" class=\"{}\" aria-pressed=\"{}\">En blanco</button>\n        <span class=\"hint\" style=\"margin:0\">{}</span></div>":
      "<div class=\"q\"><b>P{}</b>{}\n        <button type=\"button\" data-fix=\"{}\" data-l=\"\" style=\"min-width:auto;padding:8px 10px\" class=\"{}\" aria-pressed=\"{}\">En blanc</button>\n        <span class=\"hint\" style=\"margin:0\">{}</span></div>",
    "Sin modelo":
      "Sense model",
    "<div class=\"edit\">\n    {}\n    <div class=\"full\"><label>Corregir otra pregunta<input id=\"edQ\" inputmode=\"numeric\" placeholder=\"nº de pregunta (1–{})\"></label><button type=\"button\" class=\"sec\" id=\"edQgo\">Corregir</button></div>\n  </div>":
      "<div class=\"edit\">\n    {}\n    <div class=\"full\"><label>Corregir una altra pregunta<input id=\"edQ\" inputmode=\"numeric\" placeholder=\"núm. de pregunta (1–{})\"></label><button type=\"button\" class=\"sec\" id=\"edQgo\">Corregir</button></div>\n  </div>",
    "<label>Nº de hoja<input id=\"edHoja\" inputmode=\"numeric\" value=\"{}\" placeholder=\"sin número\"></label>\n    <label>Modelo<select id=\"edModelo\">{}</select></label>":
      "<label>Núm. de full<input id=\"edHoja\" inputmode=\"numeric\" value=\"{}\" placeholder=\"sense número\"></label>\n    <label>Model<select id=\"edModelo\">{}</select></label>",
    "Escribe un número de pregunta de la hoja, por ejemplo 12.":
      "Escriu un número de pregunta del full, per exemple 12.",
    "El nº de hoja tiene que ser un número entre 1 y 999.":
      "El núm. de full ha de ser un número entre 1 i 999.",
    "Ya hay otra hoja con el nº {}. ¿Ponerlo igualmente?":
      "Ja hi ha un altre full amb el núm. {}. Vols posar-lo igualment?",
    "Corrector Hoja de Burbujas ":
      "Corrector Hoja de Burbujas ",
    "Resultados":
      "Resultats",
    "Nº hoja":
      "Núm. full",
    "Modelo":
      "Model",
    "Código examen":
      "Codi examen",
    "Aciertos":
      "Encerts",
    "Fallos":
      "Errors",
    "En blanco":
      "En blanc",
    "Nota":
      "Nota",
    "Revisar":
      "Revisar",
    "Archivo":
      "Fitxer",
    "corregidas a mano: ":
      "corregides a mà: ",
    "Claves":
      "Claus",
    "Nº preguntas":
      "Núm. preguntes",
    "Único":
      "Únic",
    "Leyenda":
      "Llegenda",
    "sin redondear (2 decimales)":
      "cap (2 decimals)",
    "a 1 decimal":
      "a 1 decimal",
    "a cuartos (0,25)":
      "a quarts (0,25)",
    "a medios puntos (0,5)":
      "a mitjos punts (0,5)",
    "a enteros":
      "a enters",
    "a múltiplos de ":
      "a múltiples de ",
    "(aciertos − penalización × fallos) / nº de preguntas de la clave × {} (mínimo 0), redondeada {}":
      "(encerts − penalització × errors) / núm. de preguntes de la clau × {} (mínim 0); arredoniment: {}",
    "Penalización":
      "Penalització",
    "Verde":
      "Verd",
    "respuesta correcta":
      "resposta correcta",
    "Rojo":
      "Roig",
    "respuesta incorrecta":
      "resposta incorrecta",
    "Gris":
      "Gris",
    "en blanco":
      "en blanc",
    "Azul":
      "Blau",
    "solo parte de las correctas (según la opción elegida)":
      "només part de les correctes (segons l'opció triada)",
    "Amarillo":
      "Groc",
    "revisar a mano: marca dudosa, tachadura o aviso":
      "revisar a mà: marca dubtosa, ratllada o avís",
    "sale de la lista de clase (línea 1 = hoja 1); si no la pusiste, rellénala tú":
      "ix de la llista de classe (línia 1 = full 1); si no la vas posar, emplena-la tu",
    "Tachadas":
      "Ratllades",
    "una burbuja rellena con una X grande encima no cuenta":
      "una bombolla plena amb una X gran damunt no compta",
    "Varias correctas":
      "Diverses correctes",
    "marcarlas todas es acierto; marcar alguna incorrecta es fallo; ":
      "marcar-les totes és encert; marcar-ne alguna d'incorrecta és error; ",
    "hay que marcarlas todas (si marca solo parte, es fallo y resta)":
      "cal marcar-les totes (si només en marca part, és error i resta)",
    "si marca solo parte, cuenta como acierto":
      "si només en marca part, compta com a encert",
    "si marca solo parte, suma la parte proporcional (sin restar)":
      "si només en marca part, suma la part proporcional (sense restar)",
    "si marca solo parte, ni suma ni resta":
      "si només en marca part, ni suma ni resta",
    "No presentado":
      "No presentat",
    "nº de hoja que falta entre los leídos: se deja la fila para que la lista no se descuadre":
      "núm. de full que falta entre els llegits: es deixa la fila perquè la llista no es desquadre",
    "Hoja en blanco":
      "Full en blanc",
    "sin ninguna respuesta: nota 0, avisada y fuera de la media, por si el alumno/a no se presentó":
      "sense cap resposta: nota 0, avisada i fora de la mitjana, per si l'alumne/a no es va presentar",
    "Versión":
      "Versió",
    "Corrector Hoja de Burbujas (web) v":
      "Corrector Hoja de Burbujas (web) v",
    "resultados_test_{}-{}-{}.xlsx":
      "resultats_test_{}-{}-{}.xlsx",
    "Aún quedan {} hojas por leer y no saldrán en el Excel. ¿Descargarlo ya?":
      "Encara queden {} fulls per llegir i no eixiran en l'Excel. Vols descarregar-lo ja?",
    "Preparando el Excel…":
      "Preparant l'Excel…",
    "No se ha podido crear el Excel: ":
      "No s'ha pogut crear l'Excel: ",
    "Aún quedan {} hojas por leer y no saldrán en el Excel. ¿Compartirlo ya?":
      "Encara queden {} fulls per llegir i no eixiran en l'Excel. Vols compartir-lo ja?",
    "Resultados del test":
      "Resultats del test",
    "Este navegador no permite compartir archivos: lo descargo.":
      "Este navegador no permet compartir fitxers: el descarregue.",
    "No se ha podido compartir: ":
      "No s'ha pogut compartir: ",
    "¿Empezar una corrección nueva? Se borrarán las hojas leídas (descarga antes el Excel si lo necesitas).":
      "Vols començar una correcció nova? S'esborraran els fulls llegits (descarrega abans l'Excel si el necessites).",
    "Este navegador no permite usar la cámara aquí. Usa «Hacer foto».":
      "Este navegador no permet usar la càmera ací. Usa «Fer foto».",
    "No hay permiso para usar la cámara. Actívalo en los ajustes del navegador (icono del candado › Permisos › Cámara) y vuelve a intentarlo, o usa «Hacer foto».":
      "No hi ha permís per a usar la càmera. Activa'l en els ajustos del navegador (icona del cadenat › Permisos › Càmera) i torna a intentar-ho, o usa «Fer foto».",
    "No se encuentra ninguna cámara. Usa «Fotos o PDF».":
      "No es troba cap càmera. Usa «Fotos o PDF».",
    "La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.":
      "La càmera està ocupada per una altra aplicació. Tanca-la i torna a intentar-ho.",
    "No se ha podido abrir la cámara. Usa «Hacer foto» o «Fotos o PDF».":
      "No s'ha pogut obrir la càmera. Usa «Fer foto» o «Fotos o PDF».",
    "Encuadra la hoja entera con sus 4 esquinas negras":
      "Enquadra el full sencer amb els seus 4 cantons negres",
    "Pon la siguiente hoja":
      "Posa el full següent",
    "Quieto…":
      "Quiet…",
    "Se ven {} de las 4 esquinas":
      "Es veuen {} dels 4 cantons",
    "Leyendo…":
      "Llegint…",
    "Cámara ":
      "Càmera ",
    "No se ha podido leer: {}<br>Vuelve a encuadrarla":
      "No s'ha pogut llegir: {}<br>Torna a enquadrar-lo",
    "{} leídas":
      "{} llegits",
    "<span class=\"big\">Clave{}</span>Retírala y pon el primer examen":
      "<span class=\"big\">Clau{}</span>Retira-la i posa el primer examen",
    "<span class=\"big\">Hoja {} · {}</span>{}Retírala y pon la siguiente":
      "<span class=\"big\">Full {} · {}</span>{}Retira'l i posa el següent",
    "⚠ revisar · ":
      "⚠ revisar · ",
    "Recuperada la corrección anterior ({} hojas)":
      "Recuperada la correcció anterior ({} fulls)",
    "Hay una versión nueva del corrector. Se usará al recargar la página (no se pierde la corrección).":
      "Hi ha una versió nova del corrector. S'usarà en recarregar la pàgina (no es perd la correcció).",
    "Alumno/a":
      "Alumne/a",
    "NIA":
      "NIA",
    "P":
      "P",
    "Revisar hoja {}, nota {}":
      "Revisar full {}, nota {}",
   },
   // mensajes del lector (omr.js) y avisos guardados: se traducen al mostrarlos, con tr()
   msg: {
    "no es una foto ni un PDF que se pueda abrir. Usa JPG, PNG o PDF (en iPhone: Ajustes › Cámara › Formatos › Más compatible).":
      "no és una foto ni un PDF que es puga obrir. Usa JPG, PNG o PDF (en iPhone: Ajustos › Càmera › Formats › Més compatible).",
    "el PDF está dañado o protegido con contraseña. Vuelve a escanearlo o expórtalo de nuevo.":
      "el PDF està danyat o protegit amb contrasenya. Torna a escanejar-lo o exporta'l de nou.",
    "{}. Repite la foto con las 4 esquinas negras dentro, buena luz y la hoja plana.":
      "{}. Repetix la foto amb els 4 cantons negres dins, bona llum i el full pla.",
    "hoja sin número con NIA: se corrige como examen (pon el nº de hoja al revisarla)":
      "full sense número amb NIA: es corregix com a examen (posa el núm. de full en revisar-lo)",
    "modelo puesto a mano":
      "model posat a mà",
    "nº de hoja puesto a mano":
      "núm. de full posat a mà",
    "corregida a mano":
      "corregida a mà",
    "No presentado":
      "No presentat",
    "error al leer la hoja: {}":
      "error en llegir el full: {}",
    "no se encuentran las marcas de las esquinas":
      "no es troben les marques dels cantons",
    "falta una marca de esquina (leída con las otras tres)":
      "falta una marca de cantó (llegit amb les altres tres)",
    "solo se ven {} de las 4 marcas de las esquinas: saca la hoja entera en la foto":
      "només es veuen {} de les 4 marques dels cantons: trau el full sencer en la foto",
    "faltan {} marcas de esquina (leída con las marcas de los lados): revisa la lectura":
      "falten {} marques de cantó (llegit amb les marques dels costats): revisa la lectura",
    "no se puede enderezar la hoja":
      "no es pot redreçar el full",
    "escaneo en blanco y negro: las marcas flojas pueden perderse (escanea en gris)":
      "escaneig en blanc i negre: les marques fluixes es poden perdre (escaneja en gris)",
    "el QR dice hoja {} y el código de bloques {}: comprueba el nº":
      "el QR diu full {} i el codi de blocs {}: comprova el núm.",
    "código de barras no leído":
      "codi de barres no llegit",
    "QR no leído":
      "QR no llegit",
    "hoja muy curvada o deformada: revisa la lectura":
      "full molt corbat o deformat: revisa la lectura",
    "varios modelos marcados":
      "diversos models marcats",
    "NIA: columna con varias marcas":
      "NIA: columna amb diverses marques",
    "CODIGO: columna con varias marcas":
      "CODI: columna amb diverses marques",
    "NIA: faltan cifras":
      "NIA: falten xifres",
    "tachada {}, marca dudosa {}":
      "ratllada {}, marca dubtosa {}",
    "tachada {}":
      "ratllada {}",
    "marca dudosa {}":
      "marca dubtosa {}",
    "preguntas {} fuera de la foto: no se han podido leer":
      "preguntes {} fora de la foto: no s'han pogut llegir",
    "No resta ({})":
      "No resta ({})",
    "1 fallo resta 1 acierto ({})":
      "1 error resta 1 encert ({})",
    "1 fallo resta medio acierto ({})":
      "1 error resta mig encert ({})",
    "1 fallo resta un tercio ({})":
      "1 error resta un terç ({})",
    "1 fallo resta un cuarto ({})":
      "1 error resta un quart ({})",
    "cada fallo resta {}":
      "cada error resta {}",
    "No hay ninguna clave válida":
      "No hi ha cap clau vàlida",
    "La clave «{}» no tiene marcado el MODELO (A, B, C o D)":
      "La clau «{}» no té marcat el MODEL (A, B, C o D)",
    "Hay dos claves del modelo {}":
      "Hi ha dos claus del model {}",
    "modelo sin marcar":
      "model sense marcar",
    "no hay clave del modelo {}":
      "no hi ha clau del model {}",
    "modelo {}, pero solo hay clave del modelo {}":
      "model {}, però només hi ha clau del model {}",
    "hoja en blanco (¿no presentado?)":
      "full en blanc (no presentat?)",
    "{} y {}":
      "{} i {}",
    "hay hojas de los modelos {}, pero una sola clave sin modelo: ¿falta alguna clave?":
      "hi ha fulls dels models {}, però una sola clau sense model: falta alguna clau?",
    "varias marcas en {}":
      "diverses marques en {}",
    "ver preguntas {}":
      "veure preguntes {}",
   },
   // elementos data-t de index.html (clave: su HTML en español)
   html: {
    "Corrector Hoja de Burbujas":
      "Corrector Hoja de Burbujas",
    "Corrector Hoja de Burbujas<small>v1.7 · todo se procesa en tu dispositivo</small>":
      "Corrector Hoja de Burbujas<small>v1.7 · tot es processa en el teu dispositiu</small>",
    "Preparando el lector… la primera vez tarda unos segundos (después funciona sin conexión). Puedes ir añadiendo hojas: se leerán en cuanto esté listo.":
      "Preparant el lector… la primera vegada tarda uns segons (després funciona sense connexió). Pots anar afegint fulls: es llegiran quan estiga a punt.",
    "1. Añade las hojas":
      "1. Afig els fulls",
    "Empieza por la <b>clave</b> (hoja sin número, con las respuestas correctas) y sigue con los exámenes. Las hojas sin número se toman como clave.":
      "Comença per la <b>clau</b> (full sense número, amb les respostes correctes) i continua amb els exàmens. Els fulls sense número es prenen com a clau.",
    "📷 Hacer foto":
      "📷 Fer foto",
    "📁 Fotos o PDF":
      "📁 Fotos o PDF",
    "🎥 Escáner continuo: ir pasando hojas":
      "🎥 Escàner continu: anar passant fulls",
    "2. Clave<span id=\"keyCount\"></span>":
      "2. Clau<span id=\"keyCount\"></span>",
    "Si hay varios modelos, una clave por modelo con su burbuja de MODELO marcada. Puedes cambiar el modelo detectado.":
      "Si hi ha diversos models, una clau per model amb la seua bombolla de MODEL marcada. Pots canviar el model detectat.",
    "3. ¿Cómo se calcula la nota?":
      "3. Com es calcula la nota?",
    "¿Cuánto resta cada fallo? Lo habitual: un tercio con 4 opciones y un cuarto con 5. Puedes cambiarlo cuando quieras: las notas se recalculan solas.":
      "Quant resta cada error? L'habitual: un terç amb 4 opcions i un quart amb 5. Pots canviar-ho quan vulgues: les notes es recalculen soles.",
    "<input type=\"radio\" name=\"p\" value=\"0\" checked>No resta":
      "<input type=\"radio\" name=\"p\" value=\"0\" checked>No resta",
    "<input type=\"radio\" name=\"p\" value=\"1\">1 fallo = −1 acierto":
      "<input type=\"radio\" name=\"p\" value=\"1\">1 error = −1 encert",
    "<input type=\"radio\" name=\"p\" value=\"1/2\">Medio":
      "<input type=\"radio\" name=\"p\" value=\"1/2\">Mig",
    "<input type=\"radio\" name=\"p\" value=\"1/3\">Un tercio":
      "<input type=\"radio\" name=\"p\" value=\"1/3\">Un terç",
    "<input type=\"radio\" name=\"p\" value=\"1/4\">Un cuarto":
      "<input type=\"radio\" name=\"p\" value=\"1/4\">Un quart",
    "<input type=\"radio\" name=\"p\" value=\"otro\">Otro…":
      "<input type=\"radio\" name=\"p\" value=\"otro\">Un altre…",
    "<label for=\"pother\" style=\"display:inline\">Cada fallo resta</label> <input id=\"pother\" placeholder=\"0,2 o 1/5\" inputmode=\"decimal\" style=\"width:110px\" aria-describedby=\"potherErr\"> aciertos <span class=\"hint\">(en positivo)</span><span id=\"potherErr\" role=\"alert\" hidden>Escribe un número, por ejemplo 0,25 o 1/5.</span>":
      "<label for=\"pother\" style=\"display:inline\">Cada error resta</label> <input id=\"pother\" placeholder=\"0,2 o 1/5\" inputmode=\"decimal\" style=\"width:110px\" aria-describedby=\"potherErr\"> encerts <span class=\"hint\">(en positiu)</span><span id=\"potherErr\" role=\"alert\" hidden>Escriu un número, per exemple 0,25 o 1/5.</span>",
    "Más opciones: nota sobre, redondeo, varias correctas, lista de clase":
      "Més opcions: nota sobre, arredoniment, diverses correctes, llista de classe",
    "<label>Nota sobre<input id=\"osobre\" value=\"10\" inputmode=\"decimal\"></label> <label>Redondeo<select id=\"opaso\"><option value=\"0.01\">Sin redondear</option><option value=\"0.1\">A 1 decimal</option><option value=\"0.25\">A cuartos (0,25)</option><option value=\"0.5\">A medios puntos (0,5)</option><option value=\"1\">A enteros</option></select></label> <label class=\"full\">Preguntas con varias correctas: si el alumno marca solo parte de ellas<select id=\"ovarias\"><option value=\"exactas\">Es fallo (resta)</option><option value=\"cualquiera\">Es acierto</option><option value=\"proporcional\">Suma la parte proporcional, sin restar</option><option value=\"neutra\">Ni suma ni resta</option></select></label> <label class=\"full\">Lista de clase (opcional)<span class=\"hint\" style=\"margin:0\">Pega los nombres, uno por línea, en el orden de los números de hoja (copiados de ITACA o Aules). Saldrán junto a cada nota y en el Excel.</span> <textarea id=\"olista\" rows=\"5\" placeholder=\"GARCÍA LÓPEZ, Ana&#10;MARTÍNEZ PÉREZ, Luis&#10;…\"></textarea></label>":
      "<label>Nota sobre<input id=\"osobre\" value=\"10\" inputmode=\"decimal\"></label> <label>Arredoniment<select id=\"opaso\"><option value=\"0.01\">Sense arredonir</option><option value=\"0.1\">A 1 decimal</option><option value=\"0.25\">A quarts (0,25)</option><option value=\"0.5\">A mitjos punts (0,5)</option><option value=\"1\">A enters</option></select></label> <label class=\"full\">Preguntes amb diverses correctes: si l'alumne només en marca part<select id=\"ovarias\"><option value=\"exactas\">És error (resta)</option><option value=\"cualquiera\">És encert</option><option value=\"proporcional\">Suma la part proporcional, sense restar</option><option value=\"neutra\">Ni suma ni resta</option></select></label> <label class=\"full\">Llista de classe (opcional)<span class=\"hint\" style=\"margin:0\">Apega els noms, un per línia, en l'ordre dels números de full (copiats d'ITACA o Aules). Eixiran al costat de cada nota i en l'Excel.</span> <textarea id=\"olista\" rows=\"5\" placeholder=\"GARCÍA LÓPEZ, Ana&#10;MARTÍNEZ PÉREZ, Luis&#10;…\"></textarea></label>",
    "4. Resultados<span id=\"resCount\"></span>":
      "4. Resultats<span id=\"resCount\"></span>",
    "Corrector Hoja de Burbujas · <a href=\"https://github.com/jlcmes/HojasTestBurbujas\" target=\"_blank\" rel=\"noopener\">hojas y tutorial</a><br>Las fotos no salen de tu dispositivo.":
      "Corrector Hoja de Burbujas · <a href=\"https://github.com/jlcmes/HojasTestBurbujas\" target=\"_blank\" rel=\"noopener\">fulls i tutorial</a><br>Les fotos no ixen del teu dispositiu.",
    "Compartir":
      "Compartir",
    "Nueva":
      "Nova",
    "Hoja":
      "Full",
    "Usar como clave":
      "Usar com a clau",
    "Quitar":
      "Llevar",
    "Cerrar":
      "Tancar",
    "<i style=\"background:#1f8a4c\"></i>bien<i style=\"background:#c0392b\"></i>mal<i style=\"background:#e6a700\"></i>correcta no marcada<i style=\"background:#999\"></i>tachada<i style=\"background:#ff7a00\"></i>dudosa":
      "<i style=\"background:#1f8a4c\"></i>bé<i style=\"background:#c0392b\"></i>mal<i style=\"background:#e6a700\"></i>correcta no marcada<i style=\"background:#999\"></i>ratllada<i style=\"background:#ff7a00\"></i>dubtosa",
    "La imagen de esta hoja ya no está guardada en el móvil (por ejemplo, si el navegador liberó espacio). Los resultados sí se conservan.":
      "La imatge d'este full ja no està guardada en el mòbil (per exemple, si el navegador ha alliberat espai). Els resultats sí que es conserven.",
    "Cómo se usa":
      "Com s'usa",
    "<li>Rellena una <b>hoja sin numerar</b> con las respuestas correctas (la del 10). Si hay varios modelos, una por modelo con su burbuja de MODELO marcada.</li> <li>Pulsa <b>Hacer foto</b> y fotografía la clave. Después fotografía los exámenes (hojas numeradas), o usa el <b>escáner continuo</b> y ve pasando hojas: cada vez que la cámara ve las cuatro esquinas, la lee sola.</li> <li>También puedes subir <b>fotos o PDF</b> escaneados, con la clave mezclada o aparte.</li> <li>Elige cuánto restan los fallos y descarga el <b>Excel</b>.</li>":
      "<li>Emplena un <b>full sense numerar</b> amb les respostes correctes (el del 10). Si hi ha diversos models, un per model amb la seua bombolla de MODEL marcada.</li> <li>Prem <b>Fer foto</b> i fotografia la clau. Després fotografia els exàmens (fulls numerats), o usa l'<b>escàner continu</b> i ves passant fulls: cada vegada que la càmera veu els quatre cantons, el llig tot sol.</li> <li>També pots pujar <b>fotos o PDF</b> escanejats, amb la clau mesclada o a banda.</li> <li>Tria quant resten els errors i descarrega l'<b>Excel</b>.</li>",
    "Consejos: buena luz, hoja plana y las cuatro esquinas negras dentro de la foto. Si una hoja se fotografía dos veces, se queda la última. Toca una hoja para ver cómo se ha leído, elegir tú la respuesta de las marcas dudosas o corregir cualquier pregunta, el modelo o el nº de hoja.":
      "Consells: bona llum, full pla i els quatre cantons negres dins de la foto. Si un full es fotografia dos vegades, es queda l'última. Toca un full per a veure com s'ha llegit, triar tu la resposta de les marques dubtoses o corregir qualsevol pregunta, el model o el núm. de full.",
    "Truco: da a cada alumno/a la hoja con su número de lista y pega la lista de clase en «Más opciones». El Excel saldrá con los nombres y en el orden de tu lista.":
      "Truc: dona a cada alumne/a el full amb el seu número de llista i apega la llista de classe en «Més opcions». L'Excel eixirà amb els noms i en l'ordre de la teua llista.",
    "Para instalarla como una app: en el menú del navegador, <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>. Funciona sin conexión.":
      "Per a instal·lar-la com una aplicació: en el menú del navegador, <b>Instal·lar aplicació</b> o <b>Afegir a la pantalla d'inici</b>. Funciona sense connexió.",
    "Escáner continuo":
      "Escàner continu",
    "Terminar":
      "Acabar",
    "Encuadra la hoja entera con sus 4 esquinas negras":
      "Enquadra el full sencer amb els seus 4 cantons negres",
   },
  },
};
