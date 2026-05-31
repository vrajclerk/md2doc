import express from 'express';
import cors from 'cors';
import { mdToPdf } from 'md-to-pdf';
import { marked } from 'marked';
import HTMLtoDOCX from 'html-to-docx';

const app = express();
const port = process.env.PORT || 3001;

// Allow CORS from our frontend (typically running on localhost:5173 or other local Vite ports)
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support larger Markdown files

// Helper to generate the print CSS based on PDF configuration
function generateDynamicCss(config) {
  const fonts = {
    'Arial': 'Arial, sans-serif',
    'Times New Roman': '"Times New Roman", Times, serif',
    'Courier New': '"Courier New", Courier, monospace',
    'Inter': '"Inter", sans-serif',
    'Playfair Display': '"Playfair Display", serif',
    'Roboto': '"Roboto", sans-serif',
    'Outfit': '"Outfit", sans-serif',
  };

  const fontFamily = fonts[config.fontFamily] || 'Arial, sans-serif';
  const fontSize = config.fontSize || '11pt';
  const lineSpacing = config.lineSpacing || '1.5';
  
  // Theme styling definitions
  let themeCss = '';
  if (config.theme === 'minimalist') {
    themeCss = `
      body { color: #222222; background: #ffffff; }
      h1, h2, h3, h4, h5, h6 { font-weight: 700; color: #111111; margin-top: 1.5em; margin-bottom: 0.5em; }
      h1 { font-size: 2.2em; border-bottom: 1px solid #eaeaea; padding-bottom: 0.3em; }
      h2 { font-size: 1.6em; }
      h3 { font-size: 1.3em; }
      blockquote { border-left: 3px solid #111111; color: #555555; padding-left: 15px; margin: 20px 0; font-style: italic; }
      hr { border: 0; border-top: 1px solid #eaeaea; margin: 30px 0; }
    `;
  } else if (config.theme === 'academic') {
    themeCss = `
      body { color: #111111; background: #ffffff; text-align: justify; }
      h1, h2, h3, h4, h5, h6 { font-family: "Playfair Display", "Times New Roman", serif; font-weight: 600; color: #000000; text-align: center; }
      h1 { font-size: 1.8em; margin-top: 1.8em; margin-bottom: 0.8em; text-transform: uppercase; letter-spacing: 1px; }
      h2 { font-size: 1.4em; border-bottom: 0.5px solid #666; padding-bottom: 4px; margin-top: 1.5em; }
      h3 { font-size: 1.2em; text-align: left; font-style: italic; }
      blockquote { border-left: 2px solid #555; color: #444; padding-left: 20px; margin: 25px 40px; font-size: 0.95em; text-align: justify; }
      hr { border: 0; border-top: 1px solid #000; margin: 40px 10%; }
      p { text-indent: 2em; margin-bottom: 0; }
      p:first-of-type { text-indent: 0; }
    `;
  } else if (config.theme === 'modern') {
    themeCss = `
      body { color: #1f2937; background: #ffffff; }
      h1, h2, h3, h4, h5, h6 { color: #0f172a; font-family: "Outfit", sans-serif; font-weight: 800; }
      h1 { font-size: 2.4em; color: #1e3a8a; border-bottom: 3px solid #3b82f6; padding-bottom: 8px; margin-top: 1.2em; }
      h2 { font-size: 1.8em; color: #1e40af; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 1.4em; }
      h3 { font-size: 1.4em; color: #2563eb; }
      blockquote { border-left: 4px solid #3b82f6; background: #eff6ff; color: #1e40af; padding: 12px 20px; border-radius: 0 8px 8px 0; margin: 20px 0; }
      hr { border: 0; height: 3px; background: linear-gradient(to right, #3b82f6, #60a5fa, transparent); margin: 35px 0; }
    `;
  } else if (config.theme === 'warm') {
    themeCss = `
      body { color: #372e27; background: #fdfaf6; }
      h1, h2, h3, h4, h5, h6 { color: #4a2c11; font-family: "Playfair Display", serif; }
      h1 { font-size: 2.2em; border-bottom: 2px solid #b8906c; padding-bottom: 6px; }
      h2 { font-size: 1.6em; border-bottom: 1px solid #e8dec9; padding-bottom: 4px; }
      h3 { font-size: 1.3em; color: #8c5827; }
      blockquote { border-left: 4px solid #b8906c; background: #faf3e3; color: #6e4e37; padding: 12px 20px; margin: 20px 0; font-style: italic; }
      hr { border: 0; border-top: 1px dashed #b8906c; margin: 30px 0; }
    `;
  } else if (config.theme === 'dark') {
    themeCss = `
      body { color: #e2e8f0; background: #0f172a; }
      h1, h2, h3, h4, h5, h6 { color: #f8fafc; font-family: "Outfit", sans-serif; }
      h1 { font-size: 2.2em; border-bottom: 2px solid #38bdf8; padding-bottom: 6px; color: #38bdf8; }
      h2 { font-size: 1.6em; border-bottom: 1px solid #334155; padding-bottom: 4px; color: #0ea5e9; }
      h3 { font-size: 1.3em; color: #7dd3fc; }
      blockquote { border-left: 4px solid #0ea5e9; background: #1e293b; color: #cbd5e1; padding: 12px 20px; margin: 20px 0; border-radius: 0 4px 4px 0; }
      hr { border: 0; border-top: 1px solid #334155; margin: 30px 0; }
    `;
  }

  // Code Block Theme
  let codeCss = '';
  if (config.codeTheme === 'github-light') {
    codeCss = `
      code { background: #f6f8fa; color: #24292e; padding: 3px 6px; border-radius: 4px; font-family: "Courier New", monospace; font-size: 0.9em; }
      pre { background: #f6f8fa; border: 1px solid #e1e4e8; padding: 16px; border-radius: 6px; overflow-x: auto; }
      pre code { background: transparent; padding: 0; color: inherit; }
      .hljs-keyword { color: #d73a49; font-weight: bold; }
      .hljs-string { color: #032f62; }
      .hljs-comment { color: #6a737d; font-style: italic; }
      .hljs-number { color: #005cc5; }
      .hljs-title { color: #6f42c1; }
    `;
  } else if (config.codeTheme === 'github-dark') {
    codeCss = `
      code { background: #1f2428; color: #e1e4e8; padding: 3px 6px; border-radius: 4px; font-family: "Courier New", monospace; font-size: 0.9em; }
      pre { background: #24292e; border: 1px solid #1f2428; padding: 16px; border-radius: 6px; overflow-x: auto; }
      pre code { background: transparent; padding: 0; color: inherit; }
      .hljs-keyword { color: #f97583; font-weight: bold; }
      .hljs-string { color: #9ecbff; }
      .hljs-comment { color: #6a737d; font-style: italic; }
      .hljs-number { color: #79b8ff; }
      .hljs-title { color: #b392f0; }
    `;
  } else if (config.codeTheme === 'monokai') {
    codeCss = `
      code { background: #272822; color: #f8f8f2; padding: 3px 6px; border-radius: 4px; font-family: "Courier New", monospace; font-size: 0.9em; }
      pre { background: #272822; border: 1px solid #3e3d32; padding: 16px; border-radius: 6px; overflow-x: auto; }
      pre code { background: transparent; padding: 0; color: inherit; }
      .hljs-keyword { color: #f92672; font-weight: bold; }
      .hljs-string { color: #e6db74; }
      .hljs-comment { color: #75715e; font-style: italic; }
      .hljs-number { color: #ae81ff; }
      .hljs-title { color: #a6e22e; }
    `;
  }

  // Table styling
  let tableCss = '';
  if (config.tableStyle === 'bordered') {
    tableCss = `
      table { border-collapse: collapse; width: 100%; margin: 24px 0; page-break-inside: avoid; }
      th, td { border: 1px solid #cbd5e1; padding: 10px 14px; text-align: left; }
      th { background-color: #f1f5f9; font-weight: 700; }
      tr:nth-child(even) { background-color: #f8fafc; }
    `;
  } else if (config.tableStyle === 'striped') {
    tableCss = `
      table { border-collapse: collapse; width: 100%; margin: 24px 0; page-break-inside: avoid; }
      th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }
      th { background-color: #f8fafc; font-weight: 700; border-bottom: 2px solid #cbd5e1; }
      tr:nth-child(even) { background-color: #f8fafc; }
    `;
  } else if (config.tableStyle === 'minimal') {
    tableCss = `
      table { border-collapse: collapse; width: 100%; margin: 24px 0; page-break-inside: avoid; }
      th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #f1f5f9; }
      th { font-weight: 700; border-bottom: 2px solid #0f172a; text-transform: uppercase; font-size: 0.85em; letter-spacing: 0.5px; }
      tr:hover { background-color: #f8fafc; }
    `;
  }

  return `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Roboto:wght@400;500;700&family=Outfit:wght@400;600;800&family=Open+Sans:wght@400;600;700&display=swap');

    body {
      font-family: ${fontFamily};
      font-size: ${fontSize};
      line-height: ${lineSpacing};
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
    }

    /* Page breaks */
    .page-break {
      page-break-after: always;
      break-after: page;
      height: 0;
      margin: 0;
      padding: 0;
      border: none;
    }

    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 20px auto;
      border-radius: 4px;
    }

    ul, ol {
      padding-left: 24px;
      margin-bottom: 16px;
    }

    li {
      margin-bottom: 6px;
    }

    /* Print-specific layout overrides */
    @page {
      size: ${config.pageSize || 'A4'} ${config.orientation || 'portrait'};
    }

    ${themeCss}
    ${codeCss}
    ${tableCss}

    /* User Custom Heading & Typography Overrides */
    h1, h2, h3, h4, h5, h6 {
      color: ${config.headingColor || '#111111'} !important;
      text-align: ${config.headingAlign || 'left'} !important;
      font-weight: ${config.headingWeight === 'normal' ? '400' : config.headingWeight === 'medium' ? '500' : config.headingWeight === 'semibold' ? '600' : '700'} !important;
    }
    h1 {
      font-size: ${config.headingSize || '22pt'} !important;
      border-bottom: ${config.showHeadingBorders ? `2px solid ${config.headingColor || '#111111'}` : 'none !important'} !important;
    }
    p {
      text-align: ${config.bodyAlign || 'left'} !important;
    }
  `;
}

// REST Endpoint to convert markdown to PDF
app.post('/api/generate-pdf', async (req, res) => {
  const { markdown, config } = req.body;

  if (!markdown) {
    return res.status(400).json({ error: 'Markdown content is required' });
  }

  try {
    // Process markdown: append cover page if enabled
    let processedMarkdown = '';
    
    if (config.coverPage && config.coverPage.enabled) {
      const cover = config.coverPage;
      const accent = cover.accentColor || '#3b82f6';
      const bg = cover.backgroundColor || '#ffffff';
      
      // We insert HTML directly. marked will parse it, and md-to-pdf (Puppeteer) will render it.
      processedMarkdown = `
<div class="cover-sheet" style="
  box-sizing: border-box;
  width: 100%;
  min-height: 90vh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 80px 40px;
  background-color: ${bg};
  color: ${accent};
  font-family: ${config.fontFamily === 'Academic' || config.fontFamily === 'Playfair Display' ? '"Playfair Display", serif' : '"Outfit", "Inter", sans-serif'};
">
  <div></div>
  <div style="text-align: center; margin-top: 15%;">
    <h1 style="font-size: 3.5rem; font-weight: 800; line-height: 1.1; margin-bottom: 16px; color: ${accent}; border: none; padding: 0; text-align: center;">${cover.title || 'Untitled Document'}</h1>
    ${cover.subtitle ? `<h2 style="font-size: 1.8rem; font-weight: 400; opacity: 0.85; margin-top: 10px; border: none; padding: 0; text-align: center; color: ${accent};">${cover.subtitle}</h2>` : ''}
  </div>
  <div style="text-align: center; margin-top: auto; border-top: 1px solid ${accent}40; padding-top: 24px; font-size: 1.1rem; width: 60%; margin-left: 20%; margin-right: 20%;">
    ${cover.author ? `<p style="margin: 4px 0; font-weight: 600;">${cover.author}</p>` : ''}
    ${cover.date ? `<p style="margin: 4px 0; opacity: 0.7;">${cover.date}</p>` : ''}
  </div>
</div>

<div class="page-break"></div>

`;
    }

    processedMarkdown += markdown;

    // Generate Custom Stylesheet
    const customCss = generateDynamicCss(config);

    // Setup options for md-to-pdf
    const options = {
      stylesheet_encoding: 'utf-8',
      css: customCss,
      pdf_options: {
        format: config.pageSize || 'A4',
        landscape: config.orientation === 'landscape',
        margin: {
          top: config.marginTop || '20mm',
          bottom: config.marginBottom || '20mm',
          left: config.marginLeft || '20mm',
          right: config.marginRight || '20mm',
        },
        displayHeaderFooter: config.displayHeaderFooter,
        // Make sure font is inherited in header and footer
        headerTemplate: config.displayHeaderFooter 
          ? `<div style="font-size: 8px; color: #888; width: 100%; text-align: center; font-family: system-ui, -apple-system, sans-serif; border-bottom: 1px solid #eee; padding-bottom: 3px; margin: 0 20mm;">${config.headerText || ''}</div>` 
          : '',
        footerTemplate: config.displayHeaderFooter 
          ? `<div style="font-size: 8px; color: #888; width: 100%; display: flex; justify-content: space-between; font-family: system-ui, -apple-system, sans-serif; border-top: 1px solid #eee; padding-top: 3px; margin: 0 20mm;"><span>${config.footerText || ''}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>` 
          : '',
        printBackground: true,
      },
      launch_options: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      }
    };

    // Convert to PDF Buffer
    const pdf = await mdToPdf({ content: processedMarkdown }, options);

    if (pdf && pdf.content) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename=document.pdf');
      return res.send(pdf.content);
    } else {
      throw new Error('Failed to generate PDF content');
    }
  } catch (error) {
    console.error('Error generating PDF:', error);
    return res.status(500).json({ error: error.message || 'Error occurred during PDF generation' });
  }
});

// Helper to parse measurement string (e.g. '20mm', '1in') to Twips
function parseToTwips(val, defaultVal) {
  if (!val) return defaultVal;
  const num = parseFloat(val);
  if (isNaN(num)) return defaultVal;
  
  const unit = val.replace(/[0-9.]/g, '').trim().toLowerCase();
  if (unit === 'mm') {
    return Math.round(num * 56.69);
  } else if (unit === 'cm') {
    return Math.round(num * 566.9);
  } else if (unit === 'in' || unit === 'inch' || unit === 'inches') {
    return Math.round(num * 1440);
  } else if (unit === 'pt') {
    return Math.round(num * 20);
  } else if (unit === 'px') {
    return Math.round(num * 15);
  }
  return Math.round(num);
}

// REST Endpoint to convert markdown to DOCX
app.post('/api/generate-docx', async (req, res) => {
  const { markdown, config } = req.body;

  if (!markdown) {
    return res.status(400).json({ error: 'Markdown content is required' });
  }

  try {
    // Generate HTML from markdown using marked
    let rawHtml = await marked.parse(markdown);

    // Apply zebra striping to tables if config says striped
    if (config.tableStyle === 'striped' || config.tableStyle === 'bordered') {
      let rowCount = 0;
      rawHtml = rawHtml.replace(/<tr>/g, () => {
        rowCount++;
        if (rowCount > 1 && rowCount % 2 === 0) {
          return '<tr style="background-color: #f8fafc;">';
        }
        return '<tr>';
      });
    }

    // Cover Page Implementation
    let coverHtml = '';
    if (config.coverPage && config.coverPage.enabled) {
      const cover = config.coverPage;
      const accent = cover.accentColor || '#3b82f6';
      
      // Use clean block layouts compatible with Word formatting
      coverHtml = `
        <div class="cover-sheet" style="text-align: center; margin-top: 100px; margin-bottom: 100px;">
          <p style="margin-top: 50px; font-size: 28pt; font-weight: bold; color: ${accent}; text-align: center;">${cover.title || 'Untitled Document'}</p>
          ${cover.subtitle ? `<p style="margin-top: 20px; font-size: 18pt; color: ${accent}; opacity: 0.85; text-align: center;">${cover.subtitle}</p>` : ''}
          <div style="margin-top: 200px; border-top: 1px solid ${accent}; padding-top: 24px; text-align: center;">
            ${cover.author ? `<p style="font-size: 12pt; font-weight: bold; color: #333333; margin: 4px 0;">${cover.author}</p>` : ''}
            ${cover.date ? `<p style="font-size: 11pt; color: #666666; margin: 4px 0;">${cover.date}</p>` : ''}
          </div>
        </div>
        <div class="page-break" style="page-break-after: always;"></div>
      `;
    }

    const processedHtml = coverHtml + rawHtml;

    // Define page dimensions in twips
    let width = 12240; // Default Letter
    let height = 15840;

    if (config.pageSize === 'A4') {
      width = 11906;
      height = 16838;
    } else if (config.pageSize === 'Letter') {
      width = 12240;
      height = 15840;
    } else if (config.pageSize === 'Legal') {
      width = 12240;
      height = 20160;
    } else if (config.pageSize === 'A3') {
      width = 16838;
      height = 23818;
    } else if (config.pageSize === 'A5') {
      width = 8395;
      height = 11906;
    }

    if (config.orientation === 'landscape') {
      const temp = width;
      width = height;
      height = temp;
    }

    // Set docx options
    const documentOptions = {
      orientation: config.orientation === 'landscape' ? 'landscape' : 'portrait',
      pageSize: { width, height },
      margins: {
        top: parseToTwips(config.marginTop, 1440),
        bottom: parseToTwips(config.marginBottom, 1440),
        left: parseToTwips(config.marginLeft, 1440),
        right: parseToTwips(config.marginRight, 1440),
        header: 720,
        footer: 720,
        gutter: 0,
      },
      header: config.displayHeaderFooter,
      footer: config.displayHeaderFooter,
      pageNumber: config.displayHeaderFooter,
      font: config.fontFamily || 'Arial',
      skipFirstHeaderFooter: !!(config.coverPage && config.coverPage.enabled),
    };

    // Construct Header HTML
    const headerHtml = config.displayHeaderFooter && config.headerText
      ? `<p style="font-size: 8.5pt; color: #888888; font-family: Arial, sans-serif; text-align: center; border-bottom: 1px solid #eeeeee; padding-bottom: 3px; width: 100%;">${config.headerText}</p>`
      : null;

    // Construct Footer HTML
    const footerHtml = config.displayHeaderFooter && config.footerText
      ? `<p style="font-size: 8.5pt; color: #888888; font-family: Arial, sans-serif; text-align: left; border-top: 1px solid #eeeeee; padding-top: 3px; width: 100%;">${config.footerText}</p>`
      : null;

    // Construct Theme Stylesheet
    let themeStyles = '';
    if (config.theme === 'minimalist') {
      themeStyles = `
        h1, h2, h3, h4, h5, h6 { font-weight: bold; color: #111111; }
        h1 { font-size: 22pt; border-bottom: 1px solid #eaeaea; padding-bottom: 6px; margin-top: 24pt; margin-bottom: 12pt; }
        h2 { font-size: 16pt; margin-top: 18pt; margin-bottom: 9pt; }
        h3 { font-size: 13pt; margin-top: 14pt; margin-bottom: 6pt; }
        p { margin-bottom: 10pt; }
        blockquote { border-left: 3px solid #111111; color: #555555; padding-left: 10pt; margin: 12pt 0; font-style: italic; }
      `;
    } else if (config.theme === 'academic') {
      themeStyles = `
        body { text-align: justify; }
        h1, h2, h3, h4, h5, h6 { font-family: "Georgia", "Times New Roman", serif; font-weight: bold; color: #000000; text-align: center; }
        h1 { font-size: 18pt; margin-top: 24pt; margin-bottom: 12pt; text-transform: uppercase; }
        h2 { font-size: 14pt; border-bottom: 1px solid #666666; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 9pt; }
        h3 { font-size: 12pt; text-align: left; font-style: italic; margin-top: 14pt; margin-bottom: 6pt; }
        p { text-indent: 24pt; margin-bottom: 0; }
        p:first-of-type { text-indent: 0; }
        blockquote { border-left: 2px solid #555555; color: #444444; padding-left: 15pt; margin: 12pt 24pt; text-align: justify; }
      `;
    } else if (config.theme === 'modern') {
      themeStyles = `
        h1, h2, h3, h4, h5, h6 { font-weight: bold; color: #0f172a; }
        h1 { font-size: 24pt; color: #1e3a8a; border-bottom: 3px solid #3b82f6; padding-bottom: 8px; margin-top: 24pt; margin-bottom: 12pt; }
        h2 { font-size: 18pt; color: #1e40af; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 9pt; }
        h3 { font-size: 14pt; color: #2563eb; margin-top: 14pt; margin-bottom: 6pt; }
        p { margin-bottom: 10pt; }
        blockquote { border-left: 4px solid #3b82f6; background-color: #eff6ff; color: #1e40af; padding: 10pt 15pt; margin: 12pt 0; }
      `;
    } else if (config.theme === 'warm') {
      themeStyles = `
        h1, h2, h3, h4, h5, h6 { color: #4a2c11; }
        h1 { font-size: 22pt; border-bottom: 2px solid #b8906c; padding-bottom: 6px; margin-top: 24pt; margin-bottom: 12pt; }
        h2 { font-size: 16pt; border-bottom: 1px solid #e8dec9; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 9pt; }
        h3 { font-size: 13pt; color: #8c5827; margin-top: 14pt; margin-bottom: 6pt; }
        p { margin-bottom: 10pt; }
        blockquote { border-left: 4px solid #b8906c; background-color: #faf3e3; color: #6e4e37; padding: 10pt 15pt; margin: 12pt 0; font-style: italic; }
      `;
    } else if (config.theme === 'dark') {
      themeStyles = `
        h1, h2, h3, h4, h5, h6 { color: #0f172a; }
        h1 { font-size: 22pt; border-bottom: 2px solid #38bdf8; padding-bottom: 6px; color: #0ea5e9; margin-top: 24pt; margin-bottom: 12pt; }
        h2 { font-size: 16pt; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; color: #0284c7; margin-top: 18pt; margin-bottom: 9pt; }
        h3 { font-size: 13pt; color: #0ea5e9; margin-top: 14pt; margin-bottom: 6pt; }
        p { margin-bottom: 10pt; }
        blockquote { border-left: 4px solid #0ea5e9; background-color: #f0f9ff; color: #0369a1; padding: 10pt 15pt; margin: 12pt 0; }
      `;
    }

    // Code highlighters styling
    let codeStyles = '';
    if (config.codeTheme === 'github-light') {
      codeStyles = `
        code { background-color: #f6f8fa; color: #24292e; padding: 2pt 4pt; border-radius: 3pt; font-family: "Courier New", monospace; font-size: 9.5pt; }
        pre { background-color: #f6f8fa; border: 1px solid #e1e4e8; padding: 10pt; border-radius: 4pt; margin: 12pt 0; }
        pre code { background-color: transparent !important; padding: 0 !important; }
      `;
    } else if (config.codeTheme === 'github-dark') {
      codeStyles = `
        code { background-color: #24292e; color: #e1e4e8; padding: 2pt 4pt; border-radius: 3pt; font-family: "Courier New", monospace; font-size: 9.5pt; }
        pre { background-color: #24292e; border: 1px solid #1f2428; padding: 10pt; border-radius: 4pt; margin: 12pt 0; }
        pre code { background-color: transparent !important; padding: 0 !important; color: #e1e4e8 !important; }
      `;
    } else if (config.codeTheme === 'monokai') {
      codeStyles = `
        code { background-color: #272822; color: #f8f8f2; padding: 2pt 4pt; border-radius: 3pt; font-family: "Courier New", monospace; font-size: 9.5pt; }
        pre { background-color: #272822; border: 1px solid #3e3d32; padding: 10pt; border-radius: 4pt; margin: 12pt 0; }
        pre code { background-color: transparent !important; padding: 0 !important; color: #f8f8f2 !important; }
      `;
    }

    // Table designs styling
    let tableStyles = '';
    if (config.tableStyle === 'bordered') {
      tableStyles = `
        table { border-collapse: collapse; width: 100%; margin: 16pt 0; }
        th, td { border: 1px solid #cbd5e1; padding: 8pt 12pt; text-align: left; }
        th { background-color: #f1f5f9; font-weight: bold; }
      `;
    } else if (config.tableStyle === 'striped') {
      tableStyles = `
        table { border-collapse: collapse; width: 100%; margin: 16pt 0; }
        th, td { padding: 8pt 12pt; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background-color: #f8fafc; font-weight: bold; border-bottom: 2px solid #cbd5e1; }
      `;
    } else if (config.tableStyle === 'minimal') {
      tableStyles = `
        table { border-collapse: collapse; width: 100%; margin: 16pt 0; }
        th, td { padding: 8pt 12pt; text-align: left; border-bottom: 1px solid #f1f5f9; }
        th { font-weight: bold; border-bottom: 2px solid #0f172a; text-transform: uppercase; font-size: 8.5pt; }
      `;
    }

    const docxFont = config.fontFamily === 'Times New Roman' ? 'Times New Roman' :
                     config.fontFamily === 'Courier New' ? 'Courier New' :
                     config.fontFamily === 'Playfair Display' ? 'Georgia' : 'Arial';

    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: "${docxFont}", sans-serif;
            font-size: ${config.fontSize || '11pt'};
            line-height: ${config.lineSpacing || '1.5'};
            color: #333333;
          }
          .page-break {
            page-break-after: always;
          }
          img {
            max-width: 100%;
            height: auto;
            display: block;
            margin: 12pt auto;
          }
          ul, ol {
            padding-left: 20pt;
            margin-bottom: 12pt;
          }
          li {
            margin-bottom: 4pt;
          }
          ${themeStyles}
          ${codeStyles}
          ${tableStyles}

          /* User Custom Heading & Typography Overrides */
          h1, h2, h3, h4, h5, h6 {
            color: ${config.headingColor || '#111111'} !important;
            text-align: ${config.headingAlign || 'left'} !important;
            font-weight: ${config.headingWeight === 'normal' ? '400' : config.headingWeight === 'medium' ? '500' : config.headingWeight === 'semibold' ? '600' : '700'} !important;
          }
          h1 {
            font-size: ${config.headingSize || '22pt'} !important;
            border-bottom: ${config.showHeadingBorders ? `2px solid ${config.headingColor || '#111111'}` : 'none !important'} !important;
          }
          p {
            text-align: ${config.bodyAlign || 'left'} !important;
          }
        </style>
      </head>
      <body>
        ${processedHtml}
      </body>
      </html>
    `;

    // Convert html to docx buffer
    const docxBuffer = await HTMLtoDOCX(fullHtml, headerHtml, documentOptions, footerHtml);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', 'attachment; filename=document.docx');
    return res.send(docxBuffer);
  } catch (error) {
    console.error('Error generating DOCX:', error);
    return res.status(500).json({ error: error.message || 'Error occurred during DOCX generation' });
  }
});

app.listen(port, () => {
  console.log(`Markdown-to-PDF Express backend running on http://localhost:${port}`);
});
