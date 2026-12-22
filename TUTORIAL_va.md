# Tutorial: corregir un examen tipus test amb els fulls de bombolles

*[Versión en castellano](TUTORIAL.md) · [English version](TUTORIAL_en.md)*

Guia per al professorat, en dues parts:

- **[Part 1 · Ús ràpid amb el mòbil](#part-1--ús-ràpid-amb-el-mòbil-sense-installar-res)**: sense instal·lar res. Un exemple complet, pas a pas, des d'imprimir els fulls fins a descarregar l'Excel.
- **[Part 2 · Ús avançat a l'ordinador](#part-2--ús-avançat-a-lordinador)**: instal·lar el corrector a Windows o a LliureX/Linux per a corregir lots escanejats en PDF.

En cap cas s'envia res a internet ni a cap IA: tot es processa al mòbil o a l'ordinador.

> La interfície de l'aplicació està en castellà; per això les captures i el nom dels botons apareixen en castellà.

<p align="center"><img src="tutorial/qr_versio_web_va.png" alt="QR de la versió web" width="220"><br>
<b>Versió web:</b> <a href="https://jlcmes.github.io/BubbleSheetGrader/">jlcmes.github.io/BubbleSheetGrader</a></p>

---

# Part 1 · Ús ràpid amb el mòbil (sense instal·lar res)

**Exemple:** un examen de **20 preguntes**, amb un sol model, per a un grup de 4 alumnes. Amb més alumnes o més preguntes es fa exactament igual.

**Què necessites:** el mòbil (Chrome en Android o Safari en iPhone) i una impressora.

## Pas 1 · Imprimeix els fulls

Hi ha **dos tipus de full** i és important no confondre'ls:

![Full sense número per a la clau i full numerat per a l'alumnat](tutorial/fulls_clau_vs_alumnat.png)

| Per a qui | Quin arxiu | Com es reconeix | Quants |
|---|---|---|---|
| **Tu: la clau** | `Full_respostes_80_ABCD.pdf` | Requadres de número i de codi de barres **buits** | 1 (un per model si n'hi ha diversos) |
| **L'alumnat** | `Fulls_numerats_ABCD_001-060.pdf` | Cada full amb el seu **número** i el seu **codi de barres** (blocs negres) al costat | un per alumne (millor: el del **seu número de llista**) + 2 o 3 de reserva. En porta 60: en imprimir, posa **només les pàgines que necessites** (per exemple, 1-28) |

En l'exemple, per a 4 alumnes imprimim 1 full sense número i els fulls numerats **de l'1 al 6**. Si algú s'equivoca, li dones un altre; els que sobren no afecten res.

> Els fulls són al repositori, en la carpeta [util/valencia](util/valencia), i a la secció [Releases](https://github.com/jlcmes/BubbleSheetGrader/releases). N'hi ha en valencià, en [castellà](util/castellano) i en [anglés](util/english), amb 4 (A–D) o 5 (A–E) opcions. La clau i els fulls de l'alumnat han de tindre **el mateix nombre d'opcions**; l'idioma tant se val.

## Pas 2 · Emplena la clau

En el **full sense número**, emplena les respostes correctes de les 20 preguntes: és el full que trauria un **10** (escriure el 10 a NOTA és opcional).

![Clau emplenada: full sense número, preguntes de l'1 al 20](tutorial/ej_clau_va.png)

- Les preguntes que deixes en blanc **no compten**: ací, només compten les 20 primeres.
- Amb un sol model, **no marques res a MODEL**.
- Si t'equivoques en emplenar la clau, **ratlla amb una X** la bombolla equivocada i emplena la bona, igual que l'alumnat.
- Si una pregunta té **diverses respostes correctes**, emplena-les totes. Marcar-les totes sempre és encert; si l'alumne en marca **només una part**, tu decideixes en **Más opciones** (pas 8) si és errada, encert, la part proporcional o ni suma ni resta.
- Totes les preguntes valen el mateix.

## Pas 3 · L'examen

Reparteix els fulls numerats. Cada alumne escriu el seu nom i respon **emplenant la bombolla sencera** (si encercla la lletra o posa un ✓, no es llig bé). Per a canviar una resposta, ha de ratllar la marcada amb una **X gran** i emplenar la nova. Amb llapis, que siga **2B** i ben marcat.

> 💡 **Truc per a passar les notes en un minut:** dona a cada alumne el full amb **el seu número de llista** (l'ordre d'ITACA o d'Aules). El programa identifica cada full pel seu **número** (el nom escrit a mà no el llig). Si a més pegues la teua llista de classe en **Más opciones** (pas 8), veuràs el nom al costat de cada nota i l'Excel eixirà amb els noms i en l'ordre de la teua llista. Si falta algú, la seua fila ix com a **No presentado** i la llista no es descuadra.

El **NIA** i el **codi d'examen** són **opcionals**: si no els uses, digues que els deixen en blanc.

![Full de l'alumna núm. 1 emplenat](tutorial/ej_alumne_va.png)

> Si no uses el truc del número de llista, apunta quin número de full rep cada alumne.

## Pas 4 · Obri la versió web al mòbil

Escaneja el QR o obri **[jlcmes.github.io/BubbleSheetGrader](https://jlcmes.github.io/BubbleSheetGrader/)**. No cal instal·lar res. La primera vegada tarda uns segons a preparar el lector (descarrega uns 16 MB); quan desapareix l'avís groc, ja està llesta.

<p align="center"><img src="tutorial/web_01_inicio.png" alt="Pantalla inicial de la versió web" width="320"></p>

> **Opcional:** al menú del navegador, **Instal·lar aplicació** o **Afegir a la pantalla d'inici**. Així la tindràs com una app i funcionarà sense connexió.

## Pas 5 · Escaneja la clau

Prem **🎥 Escáner continuo** i permet l'ús de la càmera. Posa la **clau** damunt de la taula i enquadra-la amb les **quatre cantonades negres** dins de la pantalla. Quan les veu, el requadre es posa verd, fa un xiulet i la llig tota sola:

<p align="center"><img src="tutorial/web_02_escaner_clave.png" alt="L'escàner ha llegit la clau" width="320"></p>

L'aplicació sap que és la clau perquè és un full **sense número**.

## Pas 6 · Passa els exàmens

Retira la clau i ves posant els exàmens un a un. Amb cada full sona un xiulet i apareixen **el seu número i la seua nota**:

<p align="center"><img src="tutorial/web_03_escaner_hoja.png" alt="L'escàner ha llegit el full 1: nota 9" width="320"></p>

Quan acabes, prem **Terminar**. Si passes un full dues vegades, es queda l'última lectura.

> **Prefereixes fotos?** En lloc de l'escàner continu pots usar **📷 Hacer foto** (un full cada vegada) o **📁 Fotos o PDF** (fotos que ja tingues o un PDF escanejat). El resultat és el mateix.

## Pas 7 · Mira els resultats

Dalt apareix la clau llegida (ací, 20 preguntes i examen únic) i davall la nota de cada full, amb la mitjana, els aprovats i els suspesos:

<p align="center"><img src="tutorial/web_04_clave.png" alt="Clau llegida: 20 preguntes" width="380"></p>
<p align="center"><img src="tutorial/web_05_resultados.png" alt="Notes dels 4 fulls" width="380"></p>

## Pas 8 · Tria com es calcula la nota

Tria quant resta cada error. Les notes **es recalculen al moment**; ací, amb **un terç** («Un tercio»), el full 1 passa de 9 a 8,67:

<p align="center"><img src="tutorial/web_06_penalizacion.png" alt="Opcions de penalització" width="380"></p>

| Opció | Què significa |
|---|---|
| **No resta** | els errors no resten |
| **1 fallo = −1 acierto** | cada error anul·la un encert |
| **Medio** | cada error resta mig encert |
| **Un tercio** | el més habitual amb 4 opcions (A–D) |
| **Un cuarto** | el més habitual amb 5 opcions (A–E) |
| **Otro…** | escriu tu quant resta, en positiu: `0,2` o `1/5` |

Davall, en **Más opciones**, pots canviar:

- **Nota sobre:** 10 per defecte; posa 100, 20… si avalues sobre una altra nota.
- **Redondeo:** sense arredonir, a 1 decimal, a quarts, a mitjos punts o a enters.
- **Preguntes amb diverses correctes:** què passa si l'alumne en marca només una part: és errada (resta), és encert, suma la part proporcional sense restar, o ni suma ni resta.
- **Lista de clase:** pega els noms, un per línia, en l'ordre dels números de full (copia'ls d'ITACA o d'Aules). Cada nota apareix amb el seu nom, i l'Excel també.

<p align="center"><img src="tutorial/web_10_mas_opciones.png" alt="Más opciones amb la llista de classe pegada" width="380"></p>
<p align="center"><img src="tutorial/web_11_resultados_nombres.png" alt="Notes amb el nom de cada alumne" width="380"></p>

## Pas 9 · Revisa un full

Toca un full de la llista per a veure'l amb les marques en colors: **verd** bé, **roig** malament, **groc** la correcta que no va marcar, **gris** ratllada i **taronja** dubtosa. Les dades personals ixen tapades.

<p align="center"><img src="tutorial/web_07_revision.png" alt="Revisió del full 3" width="320"></p>

Si un full apareix amb **⚠ revisar** (ratllades, marques fluixes, lletres encerclades, model sense marcar…), comprova'l ací abans de donar la nota per bona. Per a les preguntes dubtoses apareixen uns botons **A B C D / En blanco**: mira la imatge, toca la resposta que val i la nota es recalcula sola (en l'Excel queda anotat com a *corregidas a mano*).

Davall també pots corregir:

- **Qualsevol altra pregunta:** escriu el seu número en **Corregir otra pregunta** i prem **Corregir**; apareixen els seus botons.
- **El número de full**, si no s'ha pogut llegir el codi de barres (o el QR dels fulls antics).
- **El model**, si l'alumne no el va marcar o en va marcar un d'equivocat.

<p align="center"><img src="tutorial/web_12_corregir.png" alt="Corregir a mà preguntes, número de full i model" width="320"></p>

La imatge de cada full es guarda al mòbil: encara que recarregues la pàgina o tanques el navegador, podràs continuar revisant-la.

## Pas 10 · Descarrega l'Excel

Baix tens **⬇ Excel** per a descarregar-lo i **Compartir** per a enviar-lo per correu, Drive, etc.

<p align="center"><img src="tutorial/web_08_barra.png" alt="Botons Excel, Compartir i Nueva" width="320"></p>

![Excel de resultats de l'exemple](tutorial/web_09_excel.png)

- Una fila per full, ordenada per **número de full**.
- Si falta algun número, ix la seua fila com a **No presentado**: així pots copiar la columna **Nota** i pegar-la al costat de la teua llista sense que es descuadre.
- La columna **Alumno/a** ix amb els noms si vas pegar la llista de classe; si no, està buida perquè hi pegues la teua llista.
- Un full **sense cap resposta** ix amb un 0 i l'avís *hoja en blanco (¿no presentado?)*, i no compta en la mitjana.
- Cada pregunta està acolorida: **verd** bé, **roig** malament, **gris** en blanc, **groc** revisar.
- Les pestanyes **Claves** i **Leyenda** recullen la clau i com es calcula la nota.
- **Guarda l'Excel:** és la teua prova si hi ha una reclamació (es veu cada resposta de l'alumne i la clau usada).
- L'Excel té dades personals i notes: guarda'l en el OneDrive o en l'Aules del centre, **no l'envies per WhatsApp** ni el deixes en un Drive personal.

Per a corregir un altre grup, prem **Nueva**. Si tanques el navegador a mitjan correcció, es recupera quan tornes a obrir la pàgina, amb les seues imatges.

## Si hi ha diversos models d'examen

1. Emplena **una clau per model** (en fulls sense número) i marca en cadascuna la seua bombolla de **MODEL** (A, B, C o D).
2. Digues a l'alumnat que marque en el seu full el **MODEL** del seu examen (la instrucció 4 del full diu que només ho facen si els ho demanes).
3. Escaneja primer totes les claus i després els exàmens. Cada examen es corregeix amb la clau del seu model.
4. Si t'oblides d'una clau, els fulls d'eixe model ixen amb l'avís *no hay clave del modelo X* (o *modelo B, pero solo hay clave del modelo A*). Escaneja la clau que falta i es corregeixen sols.

---

# Part 2 · Ús avançat a l'ordinador

Útil si escanejes els exàmens en lot amb la fotocopiadora (un PDF amb tots els fulls) o prefereixes treballar a l'ordinador. Funciona igual que la versió web i genera el mateix Excel.

## Instal·lar a Windows

No cal saber d'informàtica ni ser administrador de l'equip.

1. Descarrega **`CorrectorHojaBurbujas_Windows.zip`** des de [Releases](https://github.com/jlcmes/BubbleSheetGrader/releases).
2. Clic dret sobre el ZIP → **Extrau-ho tot…** → **Extrau**. És important descomprimir-lo: si l'obris sense extraure'l, no funciona.
3. En la carpeta extreta, fes doble clic en **`Instalar_Windows.bat`**.
   - Si apareix «Windows ha protegit l'equip» (*Windows protegió su PC*), prem **Més informació** i després **Executa igualment**.
4. La finestra ho fa tot sola: instal·la Python si no el tens, descarrega els components i crea l'accés directe. **No la tanques** fins que pose *Instalación terminada*.

![Instal·lador](tutorial/00_instalador.png)

En acabar tindràs a l'Escriptori i al menú Inici l'accés directe **Corrector Hoja de Burbujas**:

![Accés directe a l'Escriptori](tutorial/04_acceso_directo.png)

> - Necessita internet només durant la instal·lació.
> - **Actualitzar:** executa l'`Instalar_Windows.bat` de la versió nova.
> - **Desinstal·lar-lo:** menú Inici → **Desinstalar Corrector Hoja de Burbujas**.

## Instal·lar a LliureX o Linux

1. Descarrega **[`CorrectorHojaBurbujas_Linux.zip`](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/CorrectorHojaBurbujas_Linux.zip)** i descomprimeix-lo (clic dret → **Extrau ací**).
2. Entra en la carpeta i obri **`Instalar_Linux.sh`**: doble clic i, si pregunta, **Executar**. Si s'obri com a text, obri un terminal en la carpeta i escriu `sh Instalar_Linux.sh`.
3. Espera que acabe: la primera vegada prepara els seus components, tarda uns minuts i necessita internet. **No demana contrasenya d'administrador** ni toca el Python del sistema, així que funciona a LliureX 23 i Ubuntu 24.04, on `pip install` està blocat.
4. Obri el corrector des del menú d'aplicacions (**Educació → Corrector Hoja de Burbujas**) o amb la icona de l'**Escriptori**. Si la icona demana confirmació la primera vegada, tria **Confiar i executar**.

Per a desinstal·lar-lo, executa `~/.local/share/corrector-hoja-burbujas/app/desinstalar.sh`. Els teus Excel i els teus escanejos no s'esborren.

**Mac:** descarrega el repositori (**Code → Download ZIP**), descomprimeix-lo i, en un terminal dins de la carpeta, escriu `sh corregir.sh`. La primera vegada prepara els seus components.

## Usar el corrector de l'ordinador

S'obri en el navegador (sense internet: la pàgina la servix el teu propi ordinador). Dalt tries com has escanejat:

![Pantalla inicial del corrector d'escriptori](tutorial/05_inicio.png)

**Clau i exàmens per separat**

1. Arrossega la clau (o una per model) al requadre **1. Hoja(s) clave**. Es mostra el model detectat; el pots canviar.

![Arrossegant la clau](tutorial/06_arrastrar_clave.png)
![Claus carregades: model A i model B](tutorial/07_claves_cargadas.png)

2. Arrossega al requadre **2. Exámenes de los alumnos** tots els escanejos alhora (PDF de moltes pàgines, fotos o una mescla).

![Exàmens carregats](tutorial/08_examenes_cargados.png)

3. Tria la penalització i, si vols, obri **Más opciones** (nota sobre, arredoniment, diverses correctes i llista de classe, igual que al mòbil). Prem **Corregir**. Després, **Descargar Excel** i, si vols, **Imágenes de revisión** (.zip amb cada full corregit).

![Más opciones en el corrector de l'ordinador](tutorial/14_mas_opciones.png)

![Resultats de la correcció](tutorial/09_resultados.png)
![Excel de resultats](tutorial/10_excel.png)
![Imatge de revisió](tutorial/11_revision.png)

**Tot junt en el mateix escaneig**

Posa la clau entre els exàmens i escaneja-ho tot en un únic PDF. Prem **Todo junto en el mismo escaneo**, arrossega el PDF i corregeix. El corrector separa soles les claus (els fulls sense número) i et diu en quina pàgina les ha trobades.

![Mode tot junt](tutorial/12_todo_junto.png)
![Claus trobades dins de l'escaneig](tutorial/13_todo_junto_resultados.png)

Quan acabes, tanca la pestanya: el corrector es tanca sol al cap d'un parell de minuts.

**Des del terminal**

```bash
python3 corrector_omr.py --consola                       # et demana que arrossegues els arxius
python3 corrector_omr.py --claves clau.jpg --alumnos escanejos/ -o notes.xlsx --penalizacion 1/3
python3 corrector_omr.py --todo escaneig_complet.pdf -o notes.xlsx
python3 corrector_omr.py --claves clau.jpg --alumnos escanejos/ --lista llista.txt --sobre 10 --redondeo 0.5 --varias cualquiera
```

`--lista` admet un TXT o CSV amb un nom per línia, o un Excel (primera columna).

---

# Problemes freqüents

| Què passa | Què fer |
|---|---|
| L'escàner no detecta el full | Que es vegen **les quatre cantonades negres** dins de la pantalla, amb bona llum i el full pla. Allunya't un poc. |
| *no se encuentran las marcas de las esquinas* | Repetix la foto o l'escaneig amb les quatre cantonades visibles. |
| Un examen apareix com a clau | S'ha usat un full sense número per a un alumne. En la revisió, prem **Es un examen** i escriu el seu **Nº de hoja**. (Si l'alumne va emplenar el NIA, el programa ja el tracta com a examen.) |
| *modelo sin marcar* | L'alumne no ha marcat el model: tria'l en la revisió del seu full (**Modelo**). |
| *no hay clave del modelo X* / *Hay dos claves del modelo X* | Falta la clau d'eixe model, o dues claus tenen el mateix MODEL marcat. |
| *ver preguntas …* | Ratllades o marques fluixes: comprova-les en la revisió. |
| Número de full buit / *código de barras no leído* / *QR no leído* | El codi de barres (blocs negres al costat del número) està tapat o ratllat; en els fulls antics, el QR. La nota sí que es calcula. Al mòbil, escriu el número en la revisió (**Nº de hoja**); a l'ordinador, en la columna de l'Excel. |
| *hay hojas de los modelos A y B, pero una sola clave sin modelo* | Hi ha exàmens de diversos models i només una clau sense el MODEL marcat. Escaneja la clau de cada model amb la bombolla de MODEL marcada. |
| S'ha quedat fora una cantonada del full | Normalment el llig igual, amb les marques negres dels costats (ix l'avís *faltan marcas de esquina*: revisa'l). Si avisa *preguntas … fuera de la foto*, repetix la foto amb el full sencer. |
| *escaneo en blanco y negro* | Repetix l'escaneig **en escala de grisos**: en blanc i negre es perden les marques fluixes. |
| *modelo B, pero solo hay clave del modelo A* | Falta la clau del model B: escaneja-la i el full es corregeix sol. |
| *hoja en blanco (¿no presentado?)* | El full no té cap resposta. Si l'alumne no va fer l'examen, lleva'l. |
| Vull **anul·lar una pregunta** | Toca la clau, escriu el número de la pregunta en **Corregir otra pregunta** i prem **En blanco**: les notes es recalculen sobre una pregunta menys. (A l'ordinador: escaneja una clau igual deixant eixa pregunta en blanc.) |
| Escaneig amb la fotocopiadora | Escaneja **en escala de grisos** (no en blanc i negre): en blanc i negre es perden les marques amb llapis i amb tinta clara. |
| Marques amb llapis que ixen en blanc | Demana llapis **2B** ben marcat, o bolígraf negre o blau fosc. Revisa els fulls amb ⚠. |
| «Windows ha protegit l'equip» | **Més informació → Executa igualment**. |
| *Falta el archivo…* (instal·lador) | No has descomprimit el ZIP: clic dret → **Extrau-ho tot**. |
| *No se han podido descargar los componentes* | La xarxa del centre pot bloquejar les descàrregues. Prova en una altra xarxa o usa la versió web. |

L'instal·lador de Windows guarda un registre a `%TEMP%\CorrectorHojaBurbujas_instalacion.log`, útil si necessites ajuda.
