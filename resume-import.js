const pdfBase = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
const wordScript = 'https://cdn.jsdelivr.net/npm/mammoth@1.12.3/mammoth.browser.min.js';
let wordLibrary;
let pdfModulePromise;
let pdfWorkerBlobUrl;

function loadWordLibrary() {
  if (wordLibrary) return wordLibrary;
  wordLibrary = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = wordScript;
    script.crossOrigin = 'anonymous';
    script.onload = () => (window.mammoth ? resolve(window.mammoth) : reject(new Error('Word reader unavailable')));
    script.onerror = () => reject(new Error('Word reader unavailable'));
    document.head.append(script);
  }).catch(error => {
    wordLibrary = undefined;
    throw error;
  });
  return wordLibrary;
}

async function loadPdfLibrary() {
  if (!pdfModulePromise) {
    pdfModulePromise = import(pdfBase + 'legacy/build/pdf.min.mjs').then(async pdf => {
      try {
        if (!pdfWorkerBlobUrl) {
          const res = await fetch(pdfBase + 'legacy/build/pdf.worker.min.mjs');
          if (res.ok) {
            const code = await res.text();
            pdfWorkerBlobUrl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
          }
        }
        if (pdfWorkerBlobUrl) pdf.GlobalWorkerOptions.workerSrc = pdfWorkerBlobUrl;
      } catch {
        // Fallback: pdfjs will run on main thread if workerSrc is unavailable
      }
      return pdf;
    }).catch(err => {
      pdfModulePromise = undefined;
      throw err;
    });
  }
  return pdfModulePromise;
}

async function readPdf(data) {
  const pdf = await loadPdfLibrary();
  const buildOpts = (extra = {}) => ({
    data: new Uint8Array(data).slice(),
    isEvalSupported: false,
    stopAtErrors: false,
    cMapUrl: pdfBase + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: pdfBase + 'standard_fonts/',
    ...extra,
  });
  let task = pdf.getDocument(buildOpts());
  let document;
  try {
    document = await task.promise;
  } catch (err) {
    if (err?.name === 'PasswordException') throw err;
    await task.destroy().catch(() => {});
    task = pdf.getDocument(buildOpts({ disableWorker: true }));
    document = await task.promise;
  }
  try {
    if (document.numPages > 50) throw new RangeError('Choose a PDF with 50 pages or fewer.');
    const pages = [];
    for (let index = 1; index <= document.numPages; index++) {
      const page = await document.getPage(index);
      const { items } = await page.getTextContent();
      const sorted = items
        .filter(item => typeof item.str === 'string' && item.str.length > 0)
        .map(item => ({
          str: item.str,
          x: item.transform?.[4] ?? 0,
          y: item.transform?.[5] ?? 0,
          hasEOL: Boolean(item.hasEOL),
        }))
        .sort((a, b) => (Math.abs(a.y - b.y) > 3 ? b.y - a.y : a.x - b.x));
      let text = '';
      let previousY;
      for (const item of sorted) {
        if (previousY !== undefined && Math.abs(item.y - previousY) > 3 && !text.endsWith('\n')) text += '\n';
        text += item.str + (item.hasEOL ? '\n' : ' ');
        previousY = item.y;
      }
      pages.push(text);
      page.cleanup();
    }
    return pages.join('\n\n');
  } finally {
    await task.destroy();
  }
}

export function initResumeImport({ input, status, getDraft, onImport, matchButton, dropzone }) {
  const maxLength = 25000;
  let attempt = 0;

  async function handleFile(file) {
    if (!file) return;
    const current = ++attempt;
    const original = getDraft();
    const extension = file.name.split('.').at(-1).toLowerCase();
    matchButton.disabled = true;
    status.textContent = 'Reading ' + file.name + '…';
    try {
      if (extension !== 'pdf' && extension !== 'docx') throw new RangeError('Choose a PDF or Word (.docx) file.');
      if (!file.size || file.size > 10 * 1024 * 1024) throw new RangeError('Choose a non-empty file up to 10 MB.');
      const buffer = await file.arrayBuffer();
      const result =
        extension === 'pdf'
          ? await readPdf(buffer)
          : (await (await loadWordLibrary()).extractRawText({ arrayBuffer: buffer })).value;
      if (current !== attempt) return;
      const text = result.replace(/[\t ]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      if (!text) {
        throw new RangeError(
          extension === 'pdf'
            ? 'This PDF has no selectable text. Use a text-based PDF or Word file.'
            : 'This Word file has no readable résumé text.'
        );
      }
      if (getDraft() !== original) {
        status.textContent = 'Your selected résumé was kept. Select the file again to replace it.';
        return;
      }
      onImport(text.slice(0, maxLength));
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      status.textContent =
        text.length > maxLength
          ? `Imported first ${maxLength.toLocaleString()} chars from ${file.name} (${sizeKb} KB). Click Match jobs to rank roles.`
          : `Imported ${file.name} (${sizeKb} KB · ${wordCount} words). Click Match jobs to rank roles.`;
    } catch (error) {
      if (current !== attempt) return;
      status.textContent =
        error instanceof RangeError
          ? error.message
          : error.name === 'PasswordException'
            ? 'This PDF is password-protected. Choose an unlocked copy.'
            : 'Could not read this file. Try another PDF or Word (.docx) file.';
    } finally {
      if (current === attempt) matchButton.disabled = false;
    }
  }

  input.addEventListener('change', () => {
    const file = input.files[0];
    input.value = '';
    handleFile(file);
  });

  if (dropzone) {
    dropzone.addEventListener('dragover', event => {
      event.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });
    dropzone.addEventListener('drop', event => {
      event.preventDefault();
      dropzone.classList.remove('is-dragover');
      const file = event.dataTransfer?.files?.[0];
      handleFile(file);
    });
  }

  return {
    clear() {
      attempt++;
      input.value = '';
      status.textContent = '';
      matchButton.disabled = false;
    },
  };
}
