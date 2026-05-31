export const defaultMarkdown = `# Mastering Markdown-to-PDF Conversion

Welcome to the **Interactive Markdown-to-PDF Studio**! This application allows you to write standard Markdown in real time, apply gorgeous print stylesheets, customize page dynamics, and compile pixel-perfect PDFs using a headless browser engine.

---

## Features Showcase

### 1. Structured Document Hierarchy
You can define multiple header levels (\`h1\` to \`h6\`) to structure your document sections. Each theme applies a unique print layout, decorative borders, and tailored line spacing.

### 2. Code Block Highlighting
Our system supports code blocks with automatic syntax highlighting. Here is a JavaScript example:

\`\`\`javascript
// Quick demonstration of a PDF configuration controller
import { mdToPdf } from 'md-to-pdf';

async function generateReport(markdownPath, pdfOutputPath) {
  console.log('Initiating compilation...');
  const result = await mdToPdf(
    { path: markdownPath },
    { dest: pdfOutputPath }
  );
  return result;
}
\`\`\`

### 3. Styled Tables
Use standard Markdown syntax to draw clear tables. Choose between **Minimal**, **Striped**, or **Bordered** designs in the left panel.

| Package Name | Category | License | Monthly Downloads |
| :--- | :--- | :--- | :--- |
| **Vite** | Build Tool | MIT | 42,000,000 |
| **React** | UI Library | MIT | 85,000,000 |
| **Puppeteer** | Headless Chrome | Apache-2.0 | 12,000,000 |
| **md-to-pdf** | PDF Generator | MIT | 1,200,000 |

### 4. Styled Blockquotes
> "Good design is making something intelligible and memorable. Great design is making something memorable and meaningful."
> 
> — *Dieter Rams*

---

## Tips for Better Print Layouts

1. **Page Breaks**: Force page breaks manually anywhere in your document by adding a spacer div:
   \`<div class="page-break"></div>\`
2. **Image Scaling**: Standard images will be centered and sized to fit comfortably within the margins.
3. **Margins**: Adjust margins in the left panel to prevent headers and footers from overlapping your main text body. Typically, **20mm** margins are recommended if headers and footers are enabled.
`;
