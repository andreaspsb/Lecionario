export async function copyReadingText(text: string): Promise<void> {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  const previousFocus = document.activeElement;
  try {
    textarea.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    textarea.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}

export function downloadReadingText(content: string, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function fetchReadingExport(url: string): Promise<{ markdown: string; filenameBase: string }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Reading unavailable');
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const source = page.querySelector('[data-reading-export]')?.textContent;
  if (!source) throw new Error('Reading export unavailable');
  const data = JSON.parse(source);
  if (typeof data.markdown !== 'string' || typeof data.filenameBase !== 'string') {
    throw new Error('Invalid reading export');
  }
  return { markdown: data.markdown, filenameBase: data.filenameBase };
}
