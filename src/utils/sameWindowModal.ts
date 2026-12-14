/**
 * Opens an HTML document or PDF/URL inside a full-viewport modal overlay
 * within the SAME browser window — no popups or new tabs.
 */

const MODAL_ID = 'sos-same-window-doc-modal';

function escHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function closeExistingModal() {
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();
  document.body.style.overflow = '';
}

function createModalShell(opts: {
  title: string;
  brandLabel: string;
  accentColor: string;
  headerBg: string;
  downloadUrl?: string;
  onPrint: () => void;
}) {
  closeExistingModal();

  const overlay = document.createElement('div');
  overlay.id = MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:99999',
    'background:rgba(13,22,38,0.78)',
    'backdrop-filter:blur(6px)',
    'display:flex',
    'flex-direction:column',
    'padding:14px',
    'box-sizing:border-box',
  ].join(';');

  const frameWrap = document.createElement('div');
  frameWrap.style.cssText = [
    'flex:1',
    'display:flex',
    'flex-direction:column',
    'max-width:1180px',
    'width:100%',
    'margin:0 auto',
    'background:#ffffff',
    'border-radius:16px',
    'overflow:hidden',
    'box-shadow:0 25px 60px rgba(0,0,0,0.45)',
    `border:1px solid ${opts.accentColor}55`,
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText = [
    `background:${opts.headerBg}`,
    'color:#ffffff',
    'padding:12px 18px',
    'display:flex',
    'align-items:center',
    'justify-content:space-between',
    'gap:12px',
    `border-bottom:2px solid ${opts.accentColor}`,
    'flex-shrink:0',
    "font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  ].join(';');

  const titleWrap = document.createElement('div');
  titleWrap.style.cssText = 'min-width:0;display:flex;flex-direction:column;gap:2px;';
  titleWrap.innerHTML = `
    <span style="font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${opts.accentColor};">${escHtml(opts.brandLabel)}</span>
    <span style="font-size:14px;font-weight:700;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(opts.title)}</span>
  `;

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;align-items:center;gap:8px;flex-shrink:0;';

  const printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.textContent = 'Print / Save PDF';
  printBtn.style.cssText = [
    `background:${opts.accentColor}`,
    'color:#0D1626',
    'border:0',
    'padding:8px 15px',
    'border-radius:10px',
    'font-size:12px',
    'font-weight:700',
    'cursor:pointer',
  ].join(';');
  printBtn.onclick = opts.onPrint;
  actions.appendChild(printBtn);

  if (opts.downloadUrl) {
    const dlLink = document.createElement('a');
    dlLink.href = opts.downloadUrl;
    dlLink.download = '';
    dlLink.textContent = 'Download';
    dlLink.style.cssText = [
      'background:rgba(255,255,255,0.12)',
      'color:#ffffff',
      'border:1px solid rgba(255,255,255,0.22)',
      'padding:7px 13px',
      'border-radius:10px',
      'font-size:12px',
      'font-weight:600',
      'text-decoration:none',
      'cursor:pointer',
    ].join(';');
    actions.appendChild(dlLink);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = 'Close ✕';
  closeBtn.style.cssText = [
    'background:rgba(255,255,255,0.12)',
    'color:#ffffff',
    'border:1px solid rgba(255,255,255,0.22)',
    'padding:7px 13px',
    'border-radius:10px',
    'font-size:12px',
    'font-weight:600',
    'cursor:pointer',
  ].join(';');

  const cleanup = () => {
    window.removeEventListener('keydown', onKeyDown);
    closeExistingModal();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') cleanup();
  };

  closeBtn.onclick = cleanup;
  overlay.onclick = (e) => {
    if (e.target === overlay) cleanup();
  };
  window.addEventListener('keydown', onKeyDown);

  actions.appendChild(closeBtn);
  header.appendChild(titleWrap);
  header.appendChild(actions);

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'flex:1;width:100%;height:100%;border:0;background:#eef2f7;';
  iframe.title = opts.title;

  frameWrap.appendChild(header);
  frameWrap.appendChild(iframe);
  overlay.appendChild(frameWrap);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  return { iframe, cleanup };
}

export function openHtmlInSameWindow(
  title: string,
  html: string,
  options?: { brandLabel?: string; accentColor?: string; headerBg?: string }
) {
  let iframeRef: HTMLIFrameElement | null = null;
  const { iframe } = createModalShell({
    title,
    brandLabel: options?.brandLabel || 'Sobha Realty · Document Viewer',
    accentColor: options?.accentColor || '#C5A059',
    headerBg: options?.headerBg || '#0D1626',
    onPrint: () => {
      try {
        iframeRef?.contentWindow?.focus();
        iframeRef?.contentWindow?.print();
      } catch {
        window.print();
      }
    },
  });
  iframeRef = iframe;

  // Hide any duplicate inner print toolbar since the modal header provides Print & Close
  const hideInnerToolbarCss = '<style>.toolbar,#sos-v2-print-bar{display:none!important;}</style>';
  const cleanedHtml = html.includes('</head>')
    ? html.replace('</head>', `${hideInnerToolbarCss}</head>`)
    : `${hideInnerToolbarCss}${html}`;

  iframe.srcdoc = cleanedHtml;
}

export function openUrlInSameWindow(
  title: string,
  url: string,
  options?: { brandLabel?: string; accentColor?: string; headerBg?: string }
) {
  let iframeRef: HTMLIFrameElement | null = null;
  const { iframe } = createModalShell({
    title,
    brandLabel: options?.brandLabel || 'Sobha Realty · Document Viewer',
    accentColor: options?.accentColor || '#C5A059',
    headerBg: options?.headerBg || '#0D1626',
    downloadUrl: url,
    onPrint: () => {
      try {
        iframeRef?.contentWindow?.focus();
        iframeRef?.contentWindow?.print();
      } catch {
        window.print();
      }
    },
  });
  iframeRef = iframe;
  iframe.src = url;
}

/**
 * Intercepts clicks on any `<a target="_blank">` PDF/local document link
 * so they open cleanly inside the same-window modal instead of a new tab.
 */
export function installSameWindowLinkInterceptor(options?: {
  brandLabel?: string;
  accentColor?: string;
  headerBg?: string;
}) {
  if ((window as unknown as Record<string, boolean>).__sosSameWindowInstalled) return;
  (window as unknown as Record<string, boolean>).__sosSameWindowInstalled = true;

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[target="_blank"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const isLocalOrPdf =
        href.startsWith('/') ||
        href.startsWith('./') ||
        href.toLowerCase().includes('.pdf') ||
        href.startsWith(window.location.origin);
      if (!isLocalOrPdf) return;

      e.preventDefault();
      e.stopPropagation();
      const label =
        anchor.getAttribute('title') ||
        anchor.textContent?.trim() ||
        href.split('/').pop() ||
        'Document Preview';
      openUrlInSameWindow(label, anchor.href, options);
    },
    true
  );
}
