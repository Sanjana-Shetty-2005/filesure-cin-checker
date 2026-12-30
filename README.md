# FileSure CIN & LLPIN Checker

A responsive, browser-based tool that structurally validates and decodes Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) in bulk.

## Features

- Accepts multiple identifiers, one per line (up to 500 non-empty lines per check).
- Recognises the 21-character CIN structure and seven-character LLPIN pattern.
- Explains specific formatting errors instead of returning only a pass/fail result.
- Decodes CIN listing indicator, state/territory code, incorporation year and recognised company-type code.
- Identifies duplicate entries, normalises case and ignores spaces/hyphens for validation.
- Copies results and exports a CSV report.
- Responsive layout; no backend, account or API key required.

## Run locally

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser, or run a local static server (for example, `python -m http.server 8000`).
3. Visit `http://localhost:8000`.

## Deploy on GitHub Pages

1. Create a **public** GitHub repository and push all project files to its root.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose the `main` branch and `/ (root)` folder, then save.
5. Wait for GitHub Pages to publish the site. The public URL will appear in the Pages settings.

## Validation design

### CIN

The parser checks the expected 21-character layout:

| Position | Length | Meaning |
|---|---:|---|
| 1 | 1 | Listing indicator (`L` or `U`) |
| 2–6 | 5 | Numeric industry / NIC code |
| 7–8 | 2 | State or territory code |
| 9–12 | 4 | Incorporation year |
| 13–15 | 3 | Company classification code |
| 16–21 | 6 | ROC registration number |

The checker validates that the state and company-type codes are in its maintained lookup tables. The five-digit industry code is checked for numeric shape, not against every historical NIC release. Recognised company-type codes include PLC, PTC, GOI, SGC, FLC, FTC, NPL, ULL, ULT, GAP and GAT. The code table is intentionally explicit and can be extended as more official records are verified.

### LLPIN

The checker accepts three letters followed by four digits (hyphens and spaces are ignored during normalisation). LLPIN does not encode listing status, state, incorporation year or company type, so those fields are reported as not encoded rather than guessed.

## Important limitation

This is **structural validation**, not an official registry lookup. A structurally valid identifier is not proof that an entity exists, is active, or has a particular current legal status. No live MCA API is called. Users should confirm entity details using the Ministry of Corporate Affairs portal: https://www.mca.gov.in/.

## Tests

Open `tests/test.html` in a browser to run the included no-dependency checks.

## Sources consulted

- Ministry of Corporate Affairs, MCA21 metadata PDF: https://www.mcacdm.nic.in/docs/metadata.pdf
- MCA portal, Find LLPIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html
- Institute of Company Secretaries of India, guideline answer describing CIN segments: https://www.icsi.edu/media/webmodules/GuidelineAnswers/PP_MODULE_1_JUNE17.pdf
- Government of India, Annual Survey of Industries instruction manual (CIN structure and example company-type codes): https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf

## Technology

HTML, CSS and vanilla JavaScript. All validation happens locally in the browser.
