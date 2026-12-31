# Paper Rescue

Paper Rescue is a browser-based PDF importer that converts printed test papers into structured `truth_N.json` files.

It reads PDF text and rendered pages locally with PDF.js, detects questions and multiple-choice options, looks for printed answer keys, identifies figure references, and allows uncertain results to be reviewed before export.

## Features

- Local PDF processing in the browser
- Automatic question and option extraction
- Printed answer-key detection
- Figure and caption detection with normalized page crop coordinates
- Review flags for duplicate numbers, column breaks, shading changes, missing text, chart noise, and answer leaks
- Editable question text, options, answers, and figure bounds
- JSON export as `truth_<paper-name>.json`
- Missing-question numbering detection

## Getting started

The project is a static web app. It does not require a build step or a backend.

Clone the repository:

```bash
git clone https://github.com/thatguyshubh/Paper-Rescue.git
cd Paper-Rescue
```

Serve it locally:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in a browser.

> PDF.js loads a worker from `lib/pdf.worker.min.js`, so opening `index.html` directly may not work reliably. Use a local HTTP server.

## Usage

1. Choose a PDF file with the file picker.
2. Wait for Paper Rescue to parse each page.
3. Review questions marked **Review**.
4. Correct question text, options, answers, or figure bounds as needed.
5. Use **Mark as OK** or **Mark as Review** to set the status of a question.
6. Select **Download Truth JSON** to save the result.

The default paper name comes from the PDF filename. For example, `paper_A.pdf` exports as `truth_A.json`.

## Output format

The exported JSON has this structure:

```json
{
  "paper": "A",
  "questions": [
    {
      "number": 1,
      "text": "Question text",
      "options": {
        "A": "First option",
        "B": "Second option",
        "C": "Third option",
        "D": "Fourth option"
      },
      "figure": null,
      "answer": "C",
      "status": "ok",
      "reason": ""
    }
  ],
  "missingNumbers": []
}
```

### Fields

| Field | Description |
| --- | --- |
| `paper` | Paper identifier inferred from the PDF filename |
| `questions` | Extracted and manually editable question records |
| `number` | Question number |
| `text` | Extracted question stem |
| `options` | Options `A`–`D`, or `null` for open-ended questions |
| `figure` | Figure metadata containing `label`, `page`, and normalized `[left, top, width, height]` bounds |
| `answer` | Answer read from the final-page printed key, or `null` when unavailable |
| `status` | `ok` or `review` |
| `reason` | Empty for `ok` items; otherwise, describes why manual review is needed |
| `missingNumbers` | Question numbers absent from the extracted or answer-key data |

## Accuracy and limitations

Paper Rescue uses text positioning and layout heuristics rather than OCR. It works best with:

- Digitally selectable PDF text
- Consistent question numbering
- Standard `A)`, `B)`, `C)`, `D)` option formatting
- A printed answer key on the final page
- Clearly labeled `Figure N` references

Scanned PDFs, unusual layouts, rotated text, and embedded images may produce incomplete or inaccurate results. Review all flagged items before using the exported JSON.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Main browser UI and PDF parsing logic |
| `style.css` | Application styles |
| `checker.js` | Truth-file comparison and scoring helper |
| `lib/pdf.min.js` | PDF.js library |
| `lib/pdf.worker.min.js` | PDF.js worker |
| `truth_A.json`, `truth_B.json` | Example truth-file outputs |

## Truth file checker

`checker.js` exposes `PaperChecker.check(output, truth)` in the browser and under CommonJS. It compares extracted questions with a reference truth file and reports text, option, figure, answer-key, missing-number, and invented-question errors.

Example:

```js
const result = PaperChecker.check(output, truth);
console.log(result.percent);
console.log(result.rows);
```

## Browser support

Use a modern desktop browser with support for:

- PDF.js
- File System API (`file.arrayBuffer`)
- Canvas
- Blob and object URLs

## License

Licensed under the [GNU General Public License v3.0](LICENSE).
