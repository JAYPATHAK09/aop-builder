/**
 * render.ts
 * Converts Markdown → a self-contained, print-ready HTML document.
 * Used for the "Download HTML" and "Print to PDF" features.
 */

/**
 * Converts basic Markdown to HTML.
 * We implement a lightweight converter here to avoid SSR-side import issues.
 * For production, swap this body with `marked.parse(markdown)` after verifying
 * the marked package loads correctly in your environment.
 */
export function markdownToHtml(markdown: string): string {
  let html = markdown;

  // Headings
  html = html.replace(/^######\s(.+)$/gm, '<h6>$1</h6>');
  html = html.replace(/^#####\s(.+)$/gm,  '<h5>$1</h5>');
  html = html.replace(/^####\s(.+)$/gm,   '<h4>$1</h4>');
  html = html.replace(/^###\s(.+)$/gm,    '<h3>$1</h3>');
  html = html.replace(/^##\s(.+)$/gm,     '<h2>$1</h2>');
  html = html.replace(/^#\s(.+)$/gm,      '<h1>$1</h1>');

  // Horizontal rules
  html = html.replace(/^---+$/gm, '<hr>');

  // Bold / italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g,     '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g,          '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g,          '<em>$1</em>');
  html = html.replace(/_(.+?)_/g,            '<em>$1</em>');

  // Inline code
  html = html.replace(/`(.+?)`/g, '<code>$1</code>');

  // Tables — parse pipe tables
  html = html.replace(/((?:^\|.+\|\s*\n)+)/gm, (match) => {
    const lines = match.trim().split('\n');
    if (lines.length < 2) return match;

    const headerLine    = lines[0];
    const separatorLine = lines[1];
    const bodyLines     = lines.slice(2);

    // Check it's a real separator row
    if (!/^\|[-| :]+\|/.test(separatorLine)) return match;

    const parseRow = (line: string, tag: string) => {
      const cells = line.split('|').slice(1, -1);
      return '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
    };

    const thead = '<thead>' + parseRow(headerLine, 'th') + '</thead>';
    const tbody = '<tbody>' + bodyLines.map(l => parseRow(l, 'td')).join('') + '</tbody>';
    return `<table>${thead}${tbody}</table>`;
  });

  // Checkboxes
  html = html.replace(/^- \[ \] (.+)$/gm, '<li class="task-item"><input type="checkbox" disabled> $1</li>');
  html = html.replace(/^- \[x\] (.+)$/gm, '<li class="task-item"><input type="checkbox" checked disabled> $1</li>');

  // Unordered lists
  html = html.replace(/((?:^(?:- |\* ).+\n?)+)/gm, (match) => {
    const items = match.trim().split('\n').map(line =>
      line.replace(/^(?:- |\* )(.+)$/, '<li>$1</li>')
    ).join('');
    return `<ul>${items}</ul>`;
  });

  // Ordered lists
  html = html.replace(/((?:^\d+\. .+\n?)+)/gm, (match) => {
    const items = match.trim().split('\n').map(line =>
      line.replace(/^\d+\. (.+)$/, '<li>$1</li>')
    ).join('');
    return `<ol>${items}</ol>`;
  });

  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // Paragraphs (lines that aren't already wrapped in tags)
  html = html.replace(/^(?!<[a-z]|$)(.+)$/gm, '<p>$1</p>');

  // Clean up extra blank lines
  html = html.replace(/\n{3,}/g, '\n\n');

  return html;
}

/**
 * Wraps the converted HTML body in a full, self-contained HTML document
 * with embedded print-optimised CSS.
 */
export function buildPrintableHTML(markdown: string, companyName?: string): string {
  const body = markdownToHtml(markdown);
  const title = companyName
    ? `${companyName} — Annual Operating Plan`
    : 'Annual Operating Plan';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    /* ─── Reset & Base ─── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 10.5pt;
      line-height: 1.6;
      color: #1a1a2e;
      background: #fff;
      padding: 0;
      margin: 0;
    }

    .page-wrap {
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm 18mm 22mm 18mm;
    }

    /* ─── Headings ─── */
    h1 { font-size: 22pt; font-weight: 700; color: #0f172a; margin: 0 0 8pt; line-height: 1.2; }
    h2 { font-size: 15pt; font-weight: 700; color: #1e3a5f; border-bottom: 2px solid #3b52e6; padding-bottom: 4pt; margin: 20pt 0 10pt; }
    h3 { font-size: 12pt; font-weight: 700; color: #2a3a6b; margin: 14pt 0 6pt; }
    h4 { font-size: 11pt; font-weight: 600; color: #374151; margin: 10pt 0 4pt; }
    h5, h6 { font-size: 10.5pt; font-weight: 600; color: #4b5563; margin: 8pt 0 4pt; }

    /* ─── Paragraphs & Text ─── */
    p { margin: 0 0 8pt; orphans: 3; widows: 3; }
    strong { font-weight: 700; }
    em { font-style: italic; }
    code {
      font-family: 'Courier New', monospace;
      font-size: 9pt;
      background: #f1f5f9;
      padding: 1pt 4pt;
      border-radius: 2pt;
    }

    /* ─── Tables ─── */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10pt 0 14pt;
      font-size: 9pt;
      page-break-inside: avoid;
    }
    th {
      background: #1e3a5f;
      color: #fff;
      font-weight: 600;
      padding: 5pt 7pt;
      text-align: left;
      border: 1px solid #1e3a5f;
    }
    td {
      padding: 4pt 7pt;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    tr:hover td { background: #eff6ff; }

    /* ─── Lists ─── */
    ul, ol { margin: 6pt 0 10pt 18pt; }
    li { margin-bottom: 3pt; }
    li.task-item { list-style: none; margin-left: -4pt; }
    ul ul, ol ol, ul ol, ol ul { margin-top: 2pt; margin-bottom: 2pt; }

    /* ─── Blockquotes ─── */
    blockquote {
      border-left: 4pt solid #3b52e6;
      padding: 4pt 12pt;
      color: #475569;
      font-style: italic;
      margin: 10pt 0;
      background: #f0f4ff;
    }

    /* ─── Horizontal Rule ─── */
    hr {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 18pt 0;
    }

    /* ─── Print-specific ─── */
    @media print {
      @page {
        size: A4;
        margin: 18mm 15mm 20mm 15mm;
      }

      body { font-size: 10pt; }
      .page-wrap { padding: 0; max-width: 100%; }
      .no-print { display: none !important; }

      h1, h2 { page-break-after: avoid; }
      h2 { page-break-before: auto; }
      table, figure { page-break-inside: avoid; }
      p { orphans: 3; widows: 3; }

      /* Section breaks */
      h2:not(:first-child) { margin-top: 0; }
    }

    /* ─── Screen helpers ─── */
    @media screen {
      body { background: #f1f5f9; }
      .page-wrap {
        background: #fff;
        box-shadow: 0 4px 24px rgba(0,0,0,.12);
        margin: 20px auto;
        border-radius: 4px;
      }
    }

    /* ─── Print button (screen only) ─── */
    .print-bar {
      position: fixed;
      top: 0; left: 0; right: 0;
      background: #1e3a5f;
      color: #fff;
      padding: 8px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      z-index: 999;
      font-family: system-ui, sans-serif;
      font-size: 13px;
    }
    .print-bar button {
      background: #3b52e6;
      color: #fff;
      border: none;
      padding: 6px 18px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
    }
    .print-bar button:hover { background: #4f6ef2; }
    @media print { .print-bar { display: none; } }
  </style>
</head>
<body>

  <div class="print-bar no-print">
    <span>📄 AOP Builder — Print-Ready Document</span>
    <button onclick="window.print()">🖨️ Print / Save as PDF</button>
    <button onclick="document.querySelector('.print-bar').style.display='none'" style="background:#475569">Hide Bar</button>
  </div>

  <div class="page-wrap" style="margin-top:44px">
    ${body}
  </div>

  <script>
    // Auto-open print dialog if URL contains ?print=1
    if (new URLSearchParams(window.location.search).get('print') === '1') {
      window.addEventListener('load', () => setTimeout(() => window.print(), 500));
    }
  </script>

</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
