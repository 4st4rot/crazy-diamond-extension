/** Inline SVG icons (drawn for Prism; no third-party icon sets). */

let gradSeq = 0;

/** The Crazy Diamond mark (static/icon.svg without its shadow). */
export function diamondMark(size = 18): string {
  const g = `cd${++gradSeq}-`;
  return `<svg class="diamond-mark" width="${size}" height="${size}" viewBox="0 0 64 62" aria-hidden="true">
<defs>
  <linearGradient id="${g}tbl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f0ff"/><stop offset="1" stop-color="#bdbbff"/></linearGradient>
  <linearGradient id="${g}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d8ff"/><stop offset="1" stop-color="#a6a4ff"/></linearGradient>
  <linearGradient id="${g}cm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3b1ff"/><stop offset="1" stop-color="#8e8cff"/></linearGradient>
  <linearGradient id="${g}cd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e8cff"/><stop offset="1" stop-color="#6461f2"/></linearGradient>
  <linearGradient id="${g}pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b99ff"/><stop offset="1" stop-color="#5b58e6"/></linearGradient>
  <linearGradient id="${g}pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aeacff"/><stop offset="1" stop-color="#6c69f5"/></linearGradient>
  <linearGradient id="${g}pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6461f2"/><stop offset="1" stop-color="#3a37b8"/></linearGradient>
  <linearGradient id="${g}ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cf5bb"/><stop offset="1" stop-color="#1fae6a"/></linearGradient>
</defs>
<path d="M3 24 L15 8 L22 24 Z" fill="url(#${g}cm)"/>
<path d="M15 8 L32 8 L22 24 Z" fill="url(#${g}cl)"/>
<path d="M22 24 L32 8 L42 24 Z" fill="url(#${g}tbl)"/>
<path d="M32 8 L49 8 L42 24 Z" fill="url(#${g}cl)"/>
<path d="M49 8 L61 24 L42 24 Z" fill="url(#${g}cd)"/>
<path d="M3 24 L22 24 L32 58 Z" fill="url(#${g}pl)"/>
<path d="M22 24 L42 24 L32 58 Z" fill="url(#${g}pc)"/>
<path d="M42 24 L61 24 L32 58 Z" fill="url(#${g}pd)"/>
<path d="M3 24 H61 M15 8 L22 24 L32 8 L42 24 L49 8 M22 24 L32 58 L42 24" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width=".8" stroke-linejoin="round"/>
<path d="M15 8 H49 L61 24 L32 58 L3 24 Z" fill="none" stroke="#2c2a8f" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round"/>
<path d="M32 17 V40 M23 31.5 L32 40.5 L41 31.5" fill="none" stroke="#0b3a25" stroke-opacity=".85" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M32 17 V40 M23 31.5 L32 40.5 L41 31.5" fill="none" stroke="url(#${g}ar)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M30.8 18.5 V36" fill="none" stroke="#d8ffec" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>
<path d="M14 3.5 L15 7 L18.5 8 L15 9 L14 12.5 L13 9 L9.5 8 L13 7 Z" fill="#ffffff"/>
</svg>`;
}

const s = (body: string, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  download: (n?: number) => s('<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M5 19.5h14"/>', n),
  chevronDown: (n?: number) => s('<path d="m7 10 5 5 5-5"/>', n),
  check: (n?: number) => s('<path d="m5 12.5 4.5 4.5L19 7.5"/>', n),
  link: (n?: number) =>
    s('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4L11.6 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>', n),
  image: (n?: number) =>
    s('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 19"/>', n),
  film: (n?: number) =>
    s('<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor"/>', n),
  audio: (n?: number) => s('<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>', n),
  stream: (n?: number) => s('<path d="M4 7h16M4 12h16M4 17h10"/><path d="m17 15 3 2-3 2z" fill="currentColor"/>', n),
  gear: (n?: number) =>
    s('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4z"/>', n),
  external: (n?: number) => s('<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10"/>', n),
  alert: (n?: number) => s('<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01"/>', n),
  refresh: (n?: number) => s('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>', n),
  close: (n?: number) => s('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>', n),
};
