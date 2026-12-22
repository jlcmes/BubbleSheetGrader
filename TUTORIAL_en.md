# Tutorial: grading a multiple-choice test with bubble sheets

*[Versión en castellano](TUTORIAL.md) · [Versió en valencià](TUTORIAL_va.md)*

- **[Part 1 · On your phone](#part-1--on-your-phone-nothing-to-install)**: nothing to install. A complete example, from printing the sheets to downloading the Excel file.
- **[Part 2 · On a computer](#part-2--on-a-computer)**: for tests scanned in a batch with a photocopier.

Nothing is ever sent over the internet or to any AI: everything is processed on your phone or computer.

**Web version:** [jlcmes.github.io/BubbleSheetGrader](https://jlcmes.github.io/BubbleSheetGrader/)

---

# Part 1 · On your phone (nothing to install)

**Example:** a **20-question** test, with a single version, for 4 students. It works exactly the same with more students or more questions.

**You need:** a phone (Chrome on Android or Safari on iPhone) and a printer.

## Step 1 · Print the sheets

Download all the English sheets in one file: **[Bubble_Sheets_English.zip](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/Bubble_Sheets_English.zip)**. You can also open them one by one in the [util/english](https://github.com/jlcmes/BubbleSheetGrader/tree/main/util/english) folder.

There are **two kinds of sheet**, and it is important not to mix them up:

![Left: sheet without a number, for the answer key. Right: numbered sheet, for a student](tutorial/en/sheets_key_vs_students.png)

| Who for | File | How to recognize it | How many |
|---|---|---|---|
| **You: the answer key** | `Answer_sheet_80_ABCD.pdf` | The number and barcode boxes are **empty** | 1 (one per version if there are several) |
| **Students** | `Numbered_sheets_ABCD_001-060.pdf` | Each sheet has its own **number** and **barcode** (black blocks) | One per student, plus 2 or 3 spares. The file has 60: when you print, choose **only the pages you need** (for example, 1-28) |

If your questions have 5 options, use the two files ending in **ABCDE** instead. The answer key and the student sheets must have **the same number of options**. The sheets are A4; if you print them on Letter paper, choose "fit to page".

## Step 2 · Fill in the answer key

On the **sheet without a number**, fill in the correct answers: it is the sheet that would get a perfect grade.

- Questions you leave blank **do not count**. In the example, only the first 20 count.
- With a single version, **do not mark anything under VERSION**.
- If you make a mistake, **cross out the wrong bubble with an X** and fill in the right one.
- If a question has **several correct answers**, fill in all of them. Marking all of them always counts as right; in **More options** (step 6) you decide what happens if a student marks only some.

## Step 3 · Give the test

Hand out the numbered sheets. Students write their name and **fill in the whole bubble** (circles and check marks are not read well). To change an answer, they cross out the old one with a **large X** and fill in the new one. Use a black or dark blue pen, or a No. 2 (2B) pencil, pressing firmly.

> 💡 **Time saver:** give each student the sheet with **their number on your class list**. The grader identifies each sheet by its number; it does not read handwritten names. If you then paste your class list (step 6), you will see the name next to each grade, and the Excel file will be in the same order as your list.

**Student ID number** and **exam code** are optional: if you do not use them, tell students to leave them blank.

## Step 4 · Open the grader and scan

Open **[jlcmes.github.io/BubbleSheetGrader](https://jlcmes.github.io/BubbleSheetGrader/)** on your phone. The first time, it takes a few seconds to get ready (it downloads about 16 MB).

<p align="center"><img src="tutorial/en/01_start.png" alt="Start screen" width="300"></p>

1. Tap **🎥 Continuous scanner** and allow the use of the camera.
2. Place the **answer key** on the table and fit its **four black corners** in the frame. It beeps and reads the sheet by itself. It knows it is the answer key because it has **no number**.
3. Take it away and place the tests one after another. Each time you will see the **sheet number and its grade**.
4. When you finish, tap **Finish**.

If you scan a sheet twice, the last reading is kept. Instead of the scanner you can use **📷 Take photo** or **📁 Photos or PDF**: the result is the same.

> **Optional:** in the browser menu, choose **Install app** or **Add to Home Screen**. It will work like an app, even offline.

## Step 5 · Look at the results

<p align="center"><img src="tutorial/en/02_results.png" alt="Grades of the 4 sheets" width="360"></p>

You see the grade for each sheet, the average, and how many passed and failed. The names appear only if you paste your class list (next step).

## Step 6 · Choose how the grade is calculated

Choose how much each wrong answer costs. Grades **are recalculated immediately**.

<p align="center"><img src="tutorial/en/03_penalty.png" alt="Penalty options" width="360"></p>

| Option | What it means |
|---|---|
| **No penalty** | Wrong answers do not subtract anything |
| **1 wrong = −1 right** | Each wrong answer cancels one right answer |
| **Half** | Each wrong answer costs half a right answer |
| **A third** | Typical with 4 options (A–D) |
| **A quarter** | Typical with 5 options (A–E) |
| **Other…** | Type how much it costs, as a positive number: `0.2` or `1/5` |

Under **More options** you can change:

- **Grade out of:** 10 by default; type 100, 20…
- **Rounding:** none, to 1 decimal, to quarters, to half points or to whole numbers.
- **Questions with several correct answers:** what happens if the student marks only some of them.
- **Class list:** paste the names, one per line, in sheet-number order.

<p align="center"><img src="tutorial/en/04_more_options.png" alt="More options, with a class list" width="360"></p>

## Step 7 · Check a sheet

Tap a sheet in the list to see how it was read: **green** right, **red** wrong, **yellow** the correct answer the student did not mark, **gray** crossed out and **orange** unclear. Personal information is covered.

<p align="center"><img src="tutorial/en/05_check_sheet.png" alt="Checking sheet 3" width="300"></p>

If a sheet shows **⚠**, check it here before accepting the grade. For unclear marks you get the buttons **A B C D / Blank**: tap the answer that counts. You can also correct any other question, the sheet number or the version. The grade is recalculated automatically.

## Step 8 · Download the Excel file

At the bottom, tap **⬇ Excel** to download it or **Share** to send it.

- One row per sheet, in sheet-number order. If a number is missing, its row says **Absent**, so your list stays aligned.
- Each question is colored: **green** right, **red** wrong, **gray** blank, **yellow** check.
- The **Answer keys** and **Legend** tabs record the answer key and how the grade was calculated.
- **Keep the file:** it is your evidence if a student asks for a review. It contains personal data and grades, so keep it in your school's storage.

To grade another group, tap **New**. If you close the browser halfway through, your grading is recovered when you open the page again.

## If there are several versions of the test

1. Fill in **one answer key per version**, on sheets without a number, and mark its **VERSION** bubble (A, B, C or D) on each one.
2. Tell students to mark the **VERSION** of their test on their sheet.
3. Scan all the answer keys first, and then the tests. Each test is graded with the answer key for its version.

---

# Part 2 · On a computer

The easiest way is to open the same web page on your computer and use **📁 Photos or PDF**. There is also a desktop program that does not need the internet.

## Install it

- **Windows:** download [BubbleSheetGrader_Windows.zip](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/BubbleSheetGrader_Windows.zip), right-click it → **Extract All**, and double-click **`Install_Windows.bat`** in the extracted folder. If you see *"Windows protected your PC"*, click **More info → Run anyway**. Do not close the window until it says *Installation finished*.
- **Linux:** download [BubbleSheetGrader_Linux.zip](https://github.com/jlcmes/BubbleSheetGrader/releases/latest/download/BubbleSheetGrader_Linux.zip), unpack it and open **`Install_Linux.sh`** (or type `sh Install_Linux.sh` in a terminal in that folder).
- **Mac:** download the repository (**Code → Download ZIP**), unpack it and type `sh grade.sh` in a terminal in that folder.

It needs the internet only during installation. Then open it with the **Bubble Sheet Grader** shortcut.

## Use it

1. Choose how you scanned: **Answer key and tests separately**, or **All together in the same scan** (it finds the answer keys by itself, because they are the sheets without a number).
2. Drag in the answer key and the tests (photos, or PDFs with many pages).
3. Choose the penalty and click **Grade**. Then click **Download Excel** and, if you like, **Review images**.

![The desktop program with the example graded](tutorial/en/06_computer.png)

Scan **in grayscale**, not in black and white: faint marks are lost in black and white.

---

# Troubleshooting

| What happens | What to do |
|---|---|
| The scanner does not detect the sheet | Make sure **all four black corners** are in the frame, with good light and the sheet flat. Move back a little. |
| A test appears as an answer key | A student used a sheet without a number. Open it, tap **This is a test** and type its **Sheet no.** |
| *version not marked* | The student did not mark the version: choose it when you check their sheet. |
| *no answer key for version X* | Scan the answer key for that version; the sheets are graded automatically. |
| *barcode not read* | The barcode is covered or scribbled on. Type the number under **Sheet no.** |
| *blank sheet (absent?)* | The sheet has no answers. If the student did not take the test, remove it. |
| Pencil marks are read as blank | Ask for a No. 2 (2B) pencil, pressing firmly, or a pen. Check the sheets with ⚠. |
| I want to **cancel a question** | Tap the answer key, type the question number under **Correct another question**, tap **Correct** and then **Blank**. |
| *The components could not be downloaded* (installer) | Your school network may block downloads. Try another network or use the web version. |
