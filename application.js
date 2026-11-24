const standardHeadings =
  /^(summary|professional summary|profile|objective|relevant experience highlights|work experience|professional experience|employment history|experience|education|education and awards|skills|additional skills|technical skills|certifications?|awards?|projects?|languages)$/i;
const bullet = /^(?:[•●▪◦‣*–—-]|\d+[.)])\s+/u;
const stopWords = new Set(
  (
    'a an and are as at be been being by can could did do does for from had has have if in into is it its may must of on or our ' +
    'per should than that the their them then there these they this those through to up us was we were what when where which who ' +
    'will with would you your job company apply applicant candidate opportunity position role hiring new years experience work team ' +
    'include including required requirement responsibilities qualifications skills preferred ability working support strong based using used'
  ).split(' ')
);

function wordRoot(word) {
  if (word.startsWith('annotat')) return 'annotat';
  if (/^transcri(?:b|p)/.test(word)) return 'transcribe';
  return word.length > 5 ? word.replace(/(?:ation|ated|ating|ate|ings|ing|ed|ers|er|ies|s)$/, '') : word;
}

function tokens(value) {
  return (value.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*/gu) || [])
    .map(word => word.replace(/\.+$/, ''))
    .filter(word => word.length > 1 && !stopWords.has(word));
}

function jobKeywords(job) {
  const words = new Map();
  const lines = (job.description || '').split(/\n+/);
  let weight = 2;
  for (const line of lines) {
    if (/^(?:qualifications|requirements|responsibilities|what you(?:’ll|'ll| will) do|(?:preferred|required) skills)\s*:?\s*$/i.test(line.trim()))
      weight = 5;
    if (/^(?:benefits|about us|equal opportunity|how to apply)\s*:?\s*$/i.test(line.trim())) weight = 1;
    for (const word of tokens(line)) {
      const root = wordRoot(word);
      words.set(root, Math.max(words.get(root) || 0, weight));
    }
  }
  for (const word of tokens(job.title || '')) {
    const root = wordRoot(word);
    words.set(root, (words.get(root) || 0) + 3);
  }
  return words;
}

function score(value, keywords) {
  return [...new Set(tokens(value).map(wordRoot))].reduce((total, word) => total + (keywords.get(word) || 0), 0);
}

function isHeading(value) {
  const cleaned = String(value || '').replace(/^#{1,6}\s+/, '').replace(/\*\*/g, '').replace(/[:\s]+$/, '');
  return standardHeadings.test(cleaned);
}

function cleanMarkdownHeading(line) {
  return String(line || '').replace(/^#{1,6}\s+/, '');
}

export function parseInlineBold(line) {
  const source = cleanMarkdownHeading(line);
  const runs = [];
  const pattern = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      runs.push({ text: source.slice(lastIndex, match.index), bold: false });
    }
    runs.push({ text: match[1], bold: true });
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < source.length) {
    runs.push({ text: source.slice(lastIndex), bold: false });
  }
  return runs.length ? runs : [{ text: source, bold: false }];
}

function stripInlineMarkdown(line) {
  return cleanMarkdownHeading(line).replace(/\*\*([^*]+)\*\*/g, '$1');
}

function classifyLine(line, index, totalLines, kind) {
  const plain = stripInlineMarkdown(line).trim();
  if (!plain) return { role: 'blank', plain: '' };
  if (kind === 'resume' && index === 0) return { role: 'name', plain };
  if (kind === 'resume' && index === 1 && /[@|•]/.test(plain)) return { role: 'meta', plain };
  if (/^(?:Applying for|Target Role:|Re:)\s+/i.test(plain)) return { role: 'target', plain };
  if (kind === 'resume' && isHeading(plain)) return { role: 'section', plain: plain.replace(/[:\s]+$/, '').toUpperCase() };
  if (kind === 'resume' && !bullet.test(plain) && /\s\|\s/.test(plain) && plain.length <= 120) {
    return { role: 'subheading', plain };
  }
  if (kind === 'cover' && (/^(Dear\b|Sincerely,|Best regards,|Respectfully yours,|Best,)/i.test(plain) || index === totalLines - 1)) {
    return { role: 'subheading', plain };
  }
  if (bullet.test(plain)) return { role: 'bullet', plain };
  return { role: 'body', plain };
}

function prioritizeBullets(lines, keywords) {
  const ordered = [...lines];
  for (let start = 0; start < lines.length; ) {
    if (!bullet.test(lines[start])) {
      start += 1;
      continue;
    }
    let end = start + 1;
    while (end < lines.length && bullet.test(lines[end])) end += 1;
    const following = lines[end];
    if (!following || isHeading(following) || /\s\|\s/.test(following)) {
      const group = lines.slice(start, end).sort((a, b) => score(b, keywords) - score(a, keywords));
      ordered.splice(start, end - start, ...group);
    }
    start = end;
  }
  return ordered;
}

function findName(line) {
  const name = line.split(/\s*[|•]\s*/)[0];
  return name.length <= 64 &&
    !isHeading(name) &&
    /^[\p{L}][\p{L}.'’, -]+$/u.test(name) &&
    name.trim().split(/\s+/).length >= 2
    ? name.trim()
    : '';
}

function relevantEvidence(lines, keywords) {
  return [
    ...new Set(
      lines
        .map(line => line.replace(bullet, '').trim())
        .filter(
          line =>
            line.length >= 24 &&
            line.length <= 410 &&
            !isHeading(line) &&
            !/@|https?:\/\//i.test(line) &&
            !/^(?:[A-Z][a-z]{2}\s+)?\d{4}\s*[-–]/.test(line)
        )
    ),
  ]
    .map(line => ({ line, score: score(line, keywords) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(item => item.line);
}

function sharedTopics(evidence, keywords, description) {
  const roots = new Set(evidence.flatMap(line => tokens(line).map(wordRoot)));
  const byRoot = new Map();
  for (const word of tokens(description)) {
    const root = wordRoot(word);
    if (roots.has(root) && !byRoot.has(root) && /^[\p{L}][\p{L}+#-]*$/u.test(word)) {
      byRoot.set(root, word);
    }
  }
  return [...byRoot.entries()]
    .sort(([a], [b]) => (keywords.get(b) || 0) - (keywords.get(a) || 0))
    .slice(0, 4)
    .map(([, word]) => word);
}

function formatBulletLine(line) {
  const cleaned = String(line || '').replace(bullet, '').trim();
  if (!cleaned) return '';
  return '• ' + cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function buildApplication(resume, job, { tone = 'balanced' } = {}) {
  const lines = resume
    .replace(/\r\n?/g, '\n')
    .trim()
    .split('\n')
    .map(line => line.trim());
  const title = String(job.title || '').trim() || 'this position';
  const company = String(job.company || '').trim();
  const keywords = jobKeywords({ ...job, title });
  const applicant = findName(lines[0]);
  const evidence = relevantEvidence(lines.slice(applicant ? 1 : 0), keywords);
  const topics = sharedTopics(evidence, keywords, job.description || '');
  const prioritized = prioritizeBullets(lines, keywords).map(line => (bullet.test(line) ? formatBulletLine(line) : line));
  const opening = prioritized.findIndex(isHeading);
  const insertAt = opening > 0 ? opening : applicant ? 1 : 0;
  const target = ['', 'Target Role: ' + title + (company ? ' — ' + company : ''), ''];
  if (evidence.length) target.push('Relevant Experience Highlights', ...evidence.slice(0, 2).map(formatBulletLine), '');
  prioritized.splice(insertAt, 0, ...target);

  const todayLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
  const greeting = 'Dear ' + (company ? company + ' Hiring Team' : 'Hiring Team') + ',';
  const focus = topics.length ? new Intl.ListFormat('en', { type: 'conjunction' }).format(topics.slice(0, 3)) : '';
  const cover = [
    todayLabel,
    `Re: Application for ${title}${company ? ` — ${company}` : ''}`,
    '',
    greeting,
    '',
  ];

  if (tone === 'concise') {
    cover.push(
      `I am writing to apply for ${title}${company ? ` at ${company}` : ''}.${focus ? ` My background directly covers ${focus}.` : ''}`
    );
    if (evidence.length) {
      cover.push('', ...evidence.slice(0, 2).map(formatBulletLine));
    }
    cover.push('', 'Thank you for your consideration.', '', 'Sincerely,', applicant || '[Your Name]');
  } else if (tone === 'technical') {
    cover.push(
      `I am excited to submit my application for ${title}${company ? ` at ${company}` : ''}. Across hands-on delivery${focus ? ` in ${focus}` : ''}, I bring verified attention to guidelines, structured tooling, and measurable execution:`
    );
    if (evidence.length) {
      cover.push('', ...evidence.map(formatBulletLine));
    }
    cover.push(
      '',
      'I would welcome a conversation to walk through my relevant experience and availability.',
      '',
      'Sincerely,',
      applicant || '[Your Name]'
    );
  } else if (tone === 'ph-formal') {
    cover.push(
      `Good day! I am respectfully submitting my application for the ${title} position${company ? ` at ${company}` : ''}.${focus ? ` I bring solid hands-on background in ${focus} and a strong track record of reliable delivery in remote and Philippine-based operations.` : ''}`
    );
    if (evidence.length) {
      cover.push('', 'Key highlights from my experience include:', '', ...evidence.map(formatBulletLine));
    }
    cover.push(
      '',
      'I am available for an interview at your earliest convenience and look forward to the opportunity to contribute to your team.',
      '',
      'Respectfully yours,',
      applicant || '[Your Name]'
    );
  } else if (tone === 'casual') {
    cover.push(
      `Hi ${company ? company + ' team' : 'there'} — I’m reaching out to apply for ${title}.${focus ? ` I’ve spent significant time working on ${focus} and love fast-moving, async teams where ownership matters.` : ''}`
    );
    if (evidence.length) {
      cover.push('', 'A few quick highlights:', '', ...evidence.slice(0, 3).map(formatBulletLine));
    }
    cover.push(
      '',
      'Happy to jump on a quick intro call or share work samples anytime.',
      '',
      'Best,',
      applicant || '[Your Name]'
    );
  } else {
    cover.push('I’m applying for the ' + title + ' position' + (company ? ' at ' + company : '') + '.');
    if (evidence.length) {
      cover.push(
        '',
        focus
          ? 'Your posting’s focus on ' + focus + ' stood out to me. Below are examples from my experience that relate to the role.'
          : 'Below are examples from my experience that relate to the role.',
        '',
        ...evidence.map(formatBulletLine)
      );
    }
    cover.push(
      '',
      'Thank you for reviewing my application. I’d welcome the opportunity to discuss how I could contribute to your team.',
      '',
      'Sincerely,',
      applicant || '[Your Name]'
    );
  }

  return {
    resume: prioritized.join('\n').trim().replace(/\n{3,}/g, '\n\n'),
    cover: cover.join('\n'),
  };
}

const WIN_ANSI_MAP = new Map([
  ['\u2022', 0x95], // •
  ['\u2013', 0x96], // –
  ['\u2014', 0x97], // —
  ['\u2018', 0x91], // ‘
  ['\u2019', 0x92], // ’
  ['\u201c', 0x93], // “
  ['\u201d', 0x94], // ”
  ['\u2026', 0x85], // …
  ['\u2122', 0x99], // ™
  ['\u20ac', 0x80], // €
]);

function encodeWinAnsi(text) {
  const out = [];
  for (const ch of String(text || '')) {
    const code = ch.charCodeAt(0);
    if (ch === '\\' || ch === '(' || ch === ')') {
      out.push(0x5c, code);
    } else if (code >= 0x20 && code <= 0x7e) {
      out.push(code);
    } else if (WIN_ANSI_MAP.has(ch)) {
      const byte = WIN_ANSI_MAP.get(ch);
      out.push(0x5c, ...byte.toString(8).padStart(3, '0').split('').map(c => c.charCodeAt(0)));
    } else if (code >= 0xa0 && code <= 0xff) {
      out.push(0x5c, ...code.toString(8).padStart(3, '0').split('').map(c => c.charCodeAt(0)));
    } else {
      out.push(0x3f); // ?
    }
  }
  return String.fromCharCode(...out);
}

function estimateCharWidth(ch, fontSize, bold) {
  if (ch === ' ') return fontSize * 0.28;
  if ('ijlI.,:;\'!|'.includes(ch)) return fontSize * 0.26;
  if ('mwMW@#%&'.includes(ch)) return fontSize * 0.78;
  return fontSize * (bold ? 0.56 : 0.51);
}

function wrapRuns(runs, maxWidth, fontSize, forceBold) {
  const tokens = [];
  for (const run of runs) {
    const bold = forceBold || run.bold;
    const parts = run.text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      let width = 0;
      for (const ch of part) width += estimateCharWidth(ch, fontSize, bold);
      tokens.push({ text: part, bold, width, isSpace: /^\s+$/.test(part) });
    }
  }

  const lines = [];
  let current = [];
  let currentWidth = 0;
  for (const token of tokens) {
    if (token.isSpace && current.length === 0) continue;
    if (currentWidth + token.width > maxWidth && current.length > 0 && !token.isSpace) {
      while (current.length && current[current.length - 1].isSpace) current.pop();
      lines.push(current);
      current = [token];
      currentWidth = token.width;
    } else {
      current.push(token);
      currentWidth += token.width;
    }
  }
  while (current.length && current[current.length - 1].isSpace) current.pop();
  if (current.length) lines.push(current);
  return lines.length ? lines : [[]];
}

export function buildPdfBlob(value, kind = 'resume', { template = 'classic' } = {}) {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = template === 'minimal' ? 58 : 52;
  const topY = pageHeight - 54;
  const bottomY = 54;
  const maxWidth = pageWidth - marginX * 2;
  const accentColor = template === 'modern' ? '0.09 0.36 0.23 rg' : '0.11 0.31 0.19 rg';

  const rawLines = String(value || '').replace(/\r\n?/g, '\n').split('\n');
  const pages = [[]];
  let y = topY;

  const ensureSpace = needed => {
    if (y - needed < bottomY) {
      pages.push([]);
      y = topY;
    }
  };

  rawLines.forEach((rawLine, index) => {
    const { role } = classifyLine(rawLine, index, rawLines.length, kind);
    if (role === 'blank') {
      y -= 8;
      return;
    }

    const styles = {
      name: { size: 16, leading: 21, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 0, spaceAfter: 4, color: '0.07 0.13 0.09 rg' },
      meta: { size: 9.5, leading: 13.5, bold: false, firstIndent: 0, wrapIndent: 0, spaceBefore: 0, spaceAfter: 6, color: '0.28 0.35 0.31 rg' },
      target: { size: 10.5, leading: 15, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 4, spaceAfter: 5, color: '0.11 0.31 0.19 rg' },
      section: { size: 11, leading: 15, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 11, spaceAfter: 6, color: '0.07 0.13 0.09 rg', rule: true },
      subheading: { size: 10.2, leading: 14.5, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 5, spaceAfter: 2, color: '0.09 0.15 0.11 rg' },
      bullet: { size: 10, leading: 14.2, bold: false, firstIndent: 8, wrapIndent: 19, spaceBefore: 1, spaceAfter: 2, color: '0.12 0.16 0.14 rg' },
      body: { size: 10, leading: 14.5, bold: false, firstIndent: 0, wrapIndent: 0, spaceBefore: 1, spaceAfter: 3, color: '0.12 0.16 0.14 rg' },
    };
    const style = styles[role] || styles.body;
    y -= style.spaceBefore;

    let runs = role === 'section' ? [{ text: stripInlineMarkdown(rawLine).replace(/[:\s]+$/, '').toUpperCase(), bold: true }] : parseInlineBold(rawLine);
    if (role === 'bullet') {
      const firstText = runs[0]?.text || '';
      const stripped = firstText.replace(bullet, '');
      const capStripped = stripped ? stripped.charAt(0).toUpperCase() + stripped.slice(1) : '';
      runs = [{ text: '•  ', bold: true }, { text: capStripped, bold: runs[0]?.bold || false }, ...runs.slice(1)];
    }

    const wrapped = wrapRuns(runs, maxWidth - style.wrapIndent, style.size, style.bold);
    for (let i = 0; i < wrapped.length; i++) {
      ensureSpace(style.leading);
      const lineTokens = wrapped[i];
      const lineX = marginX + (i === 0 ? style.firstIndent : style.wrapIndent);
      const ops = [style.color, 'BT', `${lineX.toFixed(2)} ${y.toFixed(2)} Td`];
      let activeBold = null;
      for (const tok of lineTokens) {
        if (tok.bold !== activeBold) {
          activeBold = tok.bold;
          ops.push(`/${activeBold ? 'F2' : 'F1'} ${style.size} Tf`);
        }
        ops.push(`(${encodeWinAnsi(tok.text)}) Tj`);
      }
      ops.push('ET');
      pages[pages.length - 1].push(ops.join('\n'));
      y -= style.leading;
    }

    if (style.rule) {
      const ruleY = y + style.leading - 4;
      pages[pages.length - 1].push(`0.62 0.69 0.64 RG 0.75 w ${marginX} ${ruleY.toFixed(2)} m ${pageWidth - marginX} ${ruleY.toFixed(2)} l S`);
    }
    y -= style.spaceAfter;
  });

  // Assemble PDF 1.4 objects
  const objects = [];
  const addObj = body => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pagesId = addObj(''); // placeholder
  const pageIds = [];

  for (const cmds of pages) {
    const stream = cmds.join('\n');
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

function xmlEscape(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeZipBlob(files, mime) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of files) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(content);
    const crc = crc32(data);
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true); // store
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    localParts.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: mime });
}

export function buildDocxBlob(value, kind = 'resume') {
  const rawLines = String(value || '').replace(/\r\n?/g, '\n').split('\n');
  const paragraphs = rawLines.map((rawLine, index) => {
    const { role } = classifyLine(rawLine, index, rawLines.length, kind);
    if (role === 'blank') return '<w:p><w:pPr><w:spacing w:after="80"/></w:pPr></w:p>';
    const isName = role === 'name';
    const isSection = role === 'section';
    const isSub = role === 'subheading' || role === 'target';
    const isBullet = role === 'bullet';

    let pPr = '<w:spacing w:after="80" w:line="276" w:lineRule="auto"/>';
    if (isSection) {
      pPr = '<w:spacing w:before="180" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="9DB0A1"/></w:pBdr>';
    } else if (isBullet) {
      pPr = '<w:spacing w:after="60" w:line="276" w:lineRule="auto"/><w:ind w:left="360" w:hanging="220"/>';
    }

    const sz = isName ? 32 : isSection ? 22 : 20; // half-points
    const runs = isSection
      ? [{ text: stripInlineMarkdown(rawLine).replace(/[:\s]+$/, '').toUpperCase(), bold: true }]
      : parseInlineBold(rawLine);

    const runXml = runs
      .map(r => {
        const bold = isName || isSection || isSub || r.bold;
        const rPr = `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="${sz}"/>${bold ? '<w:b/>' : ''}</w:rPr>`;
        return `<w:r>${rPr}<w:t xml:space="preserve">${xmlEscape(r.text)}</w:t></w:r>`;
      })
      .join('');

    return `<w:p><w:pPr>${pPr}</w:pPr>${runXml}</w:p>`;
  });

  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    paragraphs.join('') +
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr>' +
    '</w:body></w:document>';

  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>';

  const rels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  return makeZipBlob(
    [
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rels },
      { name: 'word/document.xml', content: docXml },
    ],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
}

function downloadDraft(value, title, kind, format = 'pdf', template = 'classic') {
  const blob = format === 'docx' ? buildDocxBlob(value, kind) : buildPdfBlob(value, kind, { template });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  anchor.href = url;
  anchor.download = [kind === 'resume' ? 'resume' : 'cover-letter', safeTitle].filter(Boolean).join('-') + '.' + format;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initApplication({ getResume, onGenerated, onMissingResume }) {
  const dialog = document.createElement('dialog');
  dialog.id = 'apply-dialog';
  dialog.className = 'application-dialog';
  dialog.setAttribute('aria-labelledby', 'application-heading');
  dialog.innerHTML = `
    <div class="application-shell">
      <div class="application-header">
        <div><h2 id="application-heading">Tailored application drafts</h2><p class="application-job"></p></div>
        <button type="button" class="application-close" aria-label="Close application drafts">Close</button>
      </div>
      <div class="application-toolbar">
        <div role="tablist" aria-label="Application documents" class="application-tabs">
          <button type="button" id="application-resume-tab" role="tab" aria-selected="true" aria-controls="application-panel" data-application-tab="resume">Tailored Résumé</button>
          <button type="button" id="application-cover-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="cover" tabindex="-1">Cover Letter</button>
        </div>
        <div class="application-tones" role="group" aria-label="Cover letter tone">
          <button type="button" data-tone="balanced" aria-pressed="true">Balanced</button>
          <button type="button" data-tone="concise" aria-pressed="false">Concise</button>
          <button type="button" data-tone="technical" aria-pressed="false">Technical</button>
          <button type="button" data-tone="ph-formal" aria-pressed="false">PH Formal</button>
          <button type="button" data-tone="casual" aria-pressed="false">Startup Casual</button>
        </div>
        <select class="application-template" aria-label="Document template">
          <option value="classic">Classic ATS</option>
          <option value="modern">Modern</option>
          <option value="minimal">Minimal</option>
        </select>
      </div>
      <div class="application-cover-custom" hidden>
        <input type="text" class="cover-recipient" maxlength="64" placeholder="Recruiter / Hiring Manager name (optional)">
        <input type="text" class="cover-highlight" maxlength="180" placeholder="Custom highlight or metric to include (optional)">
      </div>
      <div id="application-panel" class="application-body" role="tabpanel" aria-labelledby="application-resume-tab">
        <article class="application-paper" data-template="classic" aria-label="Document preview"></article>
        <label class="application-edit-area" hidden>
          <span>Edit document text</span>
          <textarea spellcheck="true"></textarea>
        </label>
      </div>
      <div class="application-footer">
        <span class="application-stats" aria-live="polite"></span>
        <div class="application-footer-actions">
          <button type="button" class="application-diff">Show changes</button>
          <button type="button" class="application-copy">Copy text</button>
          <button type="button" class="application-edit">Edit text</button>
          <button type="button" class="application-print">Print</button>
          <button type="button" class="application-docx">Download DOCX</button>
          <button type="button" class="application-download">Download PDF</button>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);

  const panel = dialog.querySelector('#application-panel');
  const paper = dialog.querySelector('.application-paper');
  const editArea = dialog.querySelector('.application-edit-area');
  const editButton = dialog.querySelector('.application-edit');
  const diffButton = dialog.querySelector('.application-diff');
  const copyButton = dialog.querySelector('.application-copy');
  const editText = dialog.querySelector('textarea');
  const statsEl = dialog.querySelector('.application-stats');
  const tonesWrap = dialog.querySelector('.application-tones');
  const templateSelect = dialog.querySelector('.application-template');
  const coverCustomWrap = dialog.querySelector('.application-cover-custom');
  const recipientInput = dialog.querySelector('.cover-recipient');
  const highlightInput = dialog.querySelector('.cover-highlight');
  const toneButtons = [...dialog.querySelectorAll('[data-tone]')];
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const cache = new Map();
  let sourceResume = '';
  let job;
  let draft;
  let kind = 'resume';
  let tone = 'balanced';
  let template = 'classic';
  let editing = false;
  let showDiff = false;

  function activeCoverText() {
    let text = draft.cover || '';
    const recipient = recipientInput?.value.trim();
    const highlight = highlightInput?.value.trim();
    if (recipient) text = text.replace(/^Dear\s+[^,]+,/m, `Dear ${recipient},`);
    if (highlight) text = text.replace(/\nSincerely,/m, `\n• ${highlight}\n\nSincerely,`);
    return text;
  }

  function currentDocText() {
    return kind === 'cover' && !editing ? activeCoverText() : draft[kind] || '';
  }

  function drawPaper() {
    const currentText = currentDocText();
    paper.dataset.template = template;
    const origSet = showDiff && kind === 'resume'
      ? new Set(sourceResume.split(/\r?\n/).map(l => l.trim().toLowerCase()).filter(Boolean))
      : null;
    const lines = currentText.split('\n');
    const elements = lines.map((line, index) => {
      const { role } = classifyLine(line, index, lines.length, kind);
      const classMap = {
        name: 'application-name',
        meta: 'application-meta',
        target: 'application-target',
        section: 'application-section',
        subheading: 'application-subheading',
        bullet: 'application-bullet',
      };
      const item = document.createElement('div');
      const isAdded = origSet && line.trim() && !origSet.has(line.trim().toLowerCase());
      item.className = [classMap[role] || '', isAdded ? 'application-diff-added' : ''].filter(Boolean).join(' ');
      if (role === 'blank') {
        item.textContent = '\u00a0';
        return item;
      }
      if (role === 'section') {
        item.textContent = stripInlineMarkdown(line).replace(/[:\s]+$/, '').toUpperCase();
        return item;
      }
      for (const run of parseInlineBold(line)) {
        if (run.bold) {
          const strong = document.createElement('strong');
          strong.textContent = run.text;
          item.append(strong);
        } else {
          item.append(document.createTextNode(run.text));
        }
      }
      return item;
    });
    paper.replaceChildren(...elements);
    const wordsCount = currentText.trim().split(/\s+/).filter(Boolean).length;
    const estPages = Math.max(1, Math.ceil(lines.length / 46));
    if (statsEl) statsEl.textContent = `${wordsCount} words · ~${estPages} ${estPages === 1 ? 'page' : 'pages'} · ATS-ready`;
  }

  function update() {
    for (const tab of tabs) {
      const active = tab.dataset.applicationTab === kind;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) panel.setAttribute('aria-labelledby', tab.id);
    }
    if (tonesWrap) tonesWrap.hidden = kind !== 'cover';
    if (coverCustomWrap) coverCustomWrap.hidden = kind !== 'cover' || editing;
    for (const btn of toneButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tone === tone));
    }
    editArea.hidden = !editing;
    paper.hidden = editing;
    editButton.textContent = editing ? 'Preview' : 'Edit text';
    copyButton.textContent = 'Copy text';
    if (editing) editText.value = draft[kind];
    drawPaper();
    panel.scrollTop = 0;
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      kind = tab.dataset.applicationTab;
      update();
    });
    tab.addEventListener('keydown', event => {
      const index = tabs.indexOf(tab);
      const next = {
        ArrowLeft: tabs[(index + tabs.length - 1) % tabs.length],
        ArrowRight: tabs[(index + 1) % tabs.length],
        Home: tabs[0],
        End: tabs.at(-1),
      }[event.key];
      if (!next) return;
      event.preventDefault();
      next.click();
      next.focus();
    });
  }

  for (const btn of toneButtons) {
    btn.addEventListener('click', () => {
      if (!job || btn.dataset.tone === tone) return;
      tone = btn.dataset.tone;
      const key = (job.id || job.url || job.title) + '::' + tone;
      draft = cache.get(key) || buildApplication(sourceResume, job, { tone });
      cache.set(key, draft);
      update();
    });
  }

  editText.addEventListener('input', () => {
    draft[kind] = editText.value;
    drawPaper();
  });
  editButton.addEventListener('click', () => {
    editing = !editing;
    update();
    if (editing) editText.focus();
  });
  diffButton?.addEventListener('click', () => {
    showDiff = !showDiff;
    diffButton.setAttribute('aria-pressed', String(showDiff));
    diffButton.textContent = showDiff ? 'Hide changes' : 'Show changes';
    drawPaper();
  });
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft[kind] || '');
      copyButton.textContent = 'Copied ✓';
      setTimeout(() => {
        copyButton.textContent = 'Copy text';
      }, 1800);
    } catch {
      copyButton.textContent = 'Copy manually';
    }
  });
  templateSelect?.addEventListener('change', () => {
    template = templateSelect.value;
    drawPaper();
  });
  recipientInput?.addEventListener('input', drawPaper);
  highlightInput?.addEventListener('input', drawPaper);
  dialog.querySelector('.application-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.querySelector('.application-docx').addEventListener('click', () => downloadDraft(currentDocText(), job.title || '', kind, 'docx', template));
  dialog.querySelector('.application-download').addEventListener('click', () => downloadDraft(currentDocText(), job.title || '', kind, 'pdf', template));
  dialog.querySelector('.application-print').addEventListener('click', () => {
    drawPaper();
    document.body.classList.add('application-printing');
    try {
      window.print();
    } finally {
      document.body.classList.remove('application-printing');
    }
  });

  return {
    open(selection) {
      const resume = String(getResume?.() || '').trim();
      if (!resume) {
        onMissingResume?.();
        return false;
      }
      if (sourceResume !== resume) {
        cache.clear();
        sourceResume = resume;
      }
      const key = (selection.id || selection.url || selection.title + ' ' + selection.company) + '::' + tone;
      const previous = cache.get(key);
      job = selection;
      draft = previous || buildApplication(resume, job, { tone });
      cache.set(key, draft);
      kind = 'resume';
      editing = false;
      dialog.querySelector('.application-job').textContent = [job.title, job.company].filter(Boolean).join(' · ');
      update();
      if (!dialog.open) dialog.showModal();
      if (!previous) onGenerated?.(job, draft);
      return true;
    },
  };
}
