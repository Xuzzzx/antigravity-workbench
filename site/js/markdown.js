// Lightweight, zero-dependency, XSS-safe Markdown renderer with TOC & YAML frontmatter support.

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text) {
  let out = escapeHtml(text);
  // Inline code first (protect content inside backticks)
  const codeSpans = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${code}</code>`);
    return `@@CODE_${idx}@@`;
  });
  // Links [label](url)
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:var(--accent-text);text-decoration:underline;">$1</a>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  // Restore code spans
  out = out.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeSpans[Number(idx)]);
  return out;
}

export function renderMarkdown(rawText) {
  let text = String(rawText || '').replace(/\r\n/g, '\n');
  let frontmatterHtml = '';

  // Extract optional YAML frontmatter (used in SKILL.md)
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fmMatch) {
    const fmBody = fmMatch[1];
    text = text.slice(fmMatch[0].length);
    const nameMatch = fmBody.match(/^name:\s*(.+)$/m);
    const descBlockMatch = fmBody.match(/^description:\s*>-?\s*\n((?:[ \t]+.+\n?)+)/m);
    const descSingleMatch = fmBody.match(/^description:\s*([^\n>|-].*)$/m);
    const skillName = nameMatch ? nameMatch[1].trim() : '';
    const skillDesc = descBlockMatch
      ? descBlockMatch[1].replace(/\n[ \t]+/g, ' ').trim()
      : descSingleMatch
        ? descSingleMatch[1].trim()
        : '';
    if (skillName || skillDesc) {
      frontmatterHtml = `<div class="frontmatter-card">
        ${skillName ? `<div><strong>Skill 标识：</strong><code>${escapeHtml(skillName)}</code></div>` : ''}
        ${skillDesc ? `<div style="margin-top:6px;color:var(--text-secondary);">${escapeHtml(skillDesc)}</div>` : ''}
      </div>`;
    }
  }

  const lines = text.split('\n');
  const html = [];
  const toc = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^```/.test(line.trim())) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      html.push(`<pre><code class="lang-${escapeHtml(lang)}">${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      html.push('<hr style="border:none;border-top:1px solid var(--border-subtle);margin:20px 0;">');
      i += 1;
      continue;
    }

    // Heading
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const content = hMatch[2].trim();
      const id = `md-h-${toc.length + 1}`;
      if (level <= 3) {
        toc.push({ id, level, text: content.replace(/[`*_]/g, '') });
      }
      html.push(`<h${level} id="${id}">${inlineFormat(content)}</h${level}>`);
      i += 1;
      continue;
    }

    // GFM Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const parseCells = (row) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseCells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(parseCells(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${inlineFormat(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${headers.map((_, idx) => `<td>${inlineFormat(r[idx] || '')}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      html.push(`<div style="overflow-x:auto;"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const qLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        qLines.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote>${qLines.map((l) => inlineFormat(l)).join('<br>')}</blockquote>`);
      continue;
    }

    // Unordered list (with indented continuation lines merged cleanly)
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const parts = [lines[i].replace(/^\s*[-*+]\s+/, '').trim()];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() &&
          /^\s{2,}/.test(lines[i]) &&
          !/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) &&
          !/^```/.test(lines[i].trim())
        ) {
          parts.push(lines[i].trim());
          i += 1;
        }
        items.push(`<li>${inlineFormat(parts.join(' '))}</li>`);
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list (with indented continuation lines merged cleanly)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const parts = [lines[i].replace(/^\s*\d+\.\s+/, '').trim()];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() &&
          /^\s{2,}/.test(lines[i]) &&
          !/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) &&
          !/^```/.test(lines[i].trim())
        ) {
          parts.push(lines[i].trim());
          i += 1;
        }
        items.push(`<li>${inlineFormat(parts.join(' '))}</li>`);
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|```|>\s?|\s*[-*+]\s+|\s*\d+\.\s+|(-{3,}|\*{3,})$)/.test(lines[i])
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    html.push(`<p>${inlineFormat(pLines.join(' '))}</p>`);
  }

  return {
    html: frontmatterHtml + html.join('\n'),
    toc,
  };
}
