import { mdToPdf } from 'md-to-pdf';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function convert(mdPath, pdfPath) {
  const pdf = await mdToPdf(
    { path: mdPath },
    {
      dest: pdfPath,
      stylesheet_encoding: 'utf-8',
      css: `
        body { font-family: Arial, sans-serif; max-width: 900px; margin: 40px auto; line-height: 1.6; color: #333; }
        h1 { color: #1a1a2e; border-bottom: 2px solid #e63946; padding-bottom: 8px; }
        h2 { color: #16213e; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
        h3 { color: #0f3460; }
        table { border-collapse: collapse; width: 100%; margin: 16px 0; }
        th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
        th { background: #f0f4f8; font-weight: bold; }
        tr:nth-child(even) { background: #fafafa; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; font-family: monospace; font-size: 0.9em; }
        pre { background: #f4f4f4; padding: 16px; border-radius: 6px; overflow-x: auto; }
        pre code { background: none; padding: 0; }
        blockquote { border-left: 4px solid #e63946; margin: 0; padding: 8px 16px; background: #fff8f8; color: #555; }
      `,
      launch_options: { args: ['--no-sandbox'] },
    }
  );

  if (pdf) {
    console.log(`PDF saved to: ${pdfPath}`);
  }
}

// Default paths matching the original file
const mdPath = path.resolve(__dirname, 'CODE/Timeline2.md');
const pdfPath = path.resolve(__dirname, 'CODE/Master-child timeline.pdf');

// Run only if directly invoked (e.g. node md_to_pdf.js)
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  convert(mdPath, pdfPath).catch(console.error);
}

export { convert };
