# Cover Letter Studio

Cover Letter Studio is a lightweight local web application for drafting, formatting, and exporting cover letters into clean, non-overlapping PDF, Microsoft Word (`.doc`), and high-resolution JPG files.

## Features

- **Five Clean Templates (Template 1 to Template 5)**: Switch between five structured A4 layouts without losing your text or personal details.
- **Zero-Overlap Export Engine**: Uses flow-based layout and cursor-tracked vector rendering in PDF so lines, headers, signatures, and multi-page content never collide or get crushed.
- **Three Export Formats**:
  - **PDF (`.pdf`)**: Selectable vector text with clickable header links and automatic page numbering.
  - **Word (`.doc`)**: Editable Microsoft Word-compatible document with preserved typography and signature.
  - **Image (`.jpg`)**: High-resolution A4 image render.
- **Direct On-Page Editing**: Triple-click anywhere on the letter body in the live preview to edit directly on the sheet, or edit from the left-hand Content panel.
- **Signature Studio**:
  - Upload a scanned signature photo or PNG/JPG with optional automatic light-paper background removal.
  - Draw a signature directly on the canvas pad.
  - Generate an automatic cursive signature or omit the signature image.
  - Save your signature and personal header as permanent local defaults (`data/defaults.json`).
- **Writing Assistant**: Built-in offline next-sentence prediction, text polishing with automatic keyword bolding, format tailoring, and draft generation from rough notes. Optionally accepts a Gemini API key in the browser for cloud-based suggestions.
- **Single-Click Windows Launch**: Includes `Start Cover Letter Generator.bat` to start the local server and open the application in your default browser.

## Prerequisites

- Node.js 18 or higher (`node -v` and `npm -v`)

## Installation

1. Clone this repository or download the latest release archive from the Releases page:

   ```bash
   git clone https://github.com/PryxIntel/cover-letter-studio.git
   cd cover-letter-studio
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the application:

   ```bash
   npm start
   ```

   On Windows, you can also double-click `Start Cover Letter Generator.bat` to launch the server and open `http://127.0.0.1:3000` automatically.

## How to Use

1. **Set Your Default Header**: Open the **Header** tab, enter your name, location, phone, email, and portfolio/GitHub links, then click **Save Header & Signature as Default**. Your personal defaults are stored locally in `data/defaults.json` and will load automatically on future sessions.
2. **Set Your Default Signature**: Open the **Signature** tab, choose **Scanned Signature Image** or **Draw Signature**, upload or draw your signature, and click **Save as My Default Signature**.
3. **Choose a Template**: Open the **Templates** tab and pick from **Template 1** through **Template 5**.
4. **Write or Predict Content**:
   - Fill in the recipient, company, and subject line in the **Content** tab.
   - Type or paste your paragraphs (separate paragraphs with a blank line; use `**text**` or the **B** button to bold key terms).
   - Use **Predict next**, **Polish & bold**, **Tailor to format**, or **Draft from notes** in the Writing Assistant strip as needed.
   - Triple-click directly on the preview sheet body if you want to edit text inline on the page.
5. **Export**: Rename the document in the top-left title field if desired, verify the page-fit indicator, and click **Download PDF**, **Word (.doc)**, or **Image (.jpg)**.

## Project Structure

```text
.
├── public/
│   ├── index.html          # Application layout and tabs
│   ├── styles.css          # Studio UI and A4 template stylesheets
│   └── app.js              # State management, AI assistant, signature studio, and exporters
├── server.js               # Local HTTP server and /api/defaults persistence endpoint
├── Start Cover Letter Generator.bat
├── package.json
└── README.md
```

## License

MIT
