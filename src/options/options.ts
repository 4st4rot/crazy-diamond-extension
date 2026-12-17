import { localizeDocument, t } from '../shared/i18n';
import { api, sendInternal } from '../shared/api';
import { diamondMark } from '../shared/icons';
import type { ActionResult, ConnectionInfo } from '../shared/messages';
import type { CaptureSettings } from '../shared/protocol';
import { DEFAULT_SETTINGS, STATE_KEY, type StoredState, normalizeState } from '../shared/settings';

localizeDocument();

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('form');
const status = $<HTMLSpanElement>('status');

$('mark').innerHTML = diamondMark(40);

function setStatus(text: string, kind: '' | 'ok' | 'bad' = ''): void {
  status.textContent = text;
  status.className = `muted small ${kind}`;
}

function fill(s: CaptureSettings, st?: StoredState): void {
  $<HTMLInputElement>('captureEnabled').checked = s.captureEnabled;
  $<HTMLInputElement>('showVideoButton').checked = s.showVideoButton;
  $<HTMLInputElement>('compactVideoButton').checked = s.videoButtonStyle === 'compact';
  $<HTMLSelectElement>('bypassKey').value = s.bypassKey;
  $<HTMLTextAreaElement>('extensions').value = s.extensions.join(' ');
  $<HTMLTextAreaElement>('mimeTypes').value = s.mimeTypes.join('\n');
  $<HTMLInputElement>('minSize').value = String(Math.round(s.minSize / 1024));
  $<HTMLTextAreaElement>('excludedSites').value = s.excludedSites.join('\n');
  $<HTMLTextAreaElement>('videoSites').value = s.videoSites.join('\n');
  if (st) {
    $<HTMLInputElement>('autoStart').checked = st.autoStart;
    $('source-line').textContent =
      st.settingsSource === 'app'
        ? t('localOverridesApp', st.appVersion ? ` (v${st.appVersion})` : '')
        : t('usingLocalSettings');
  }
}

function read(): Partial<CaptureSettings> {
  const lines = (id: string) => $<HTMLTextAreaElement>(id).value.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  return {
    captureEnabled: $<HTMLInputElement>('captureEnabled').checked,
    showVideoButton: $<HTMLInputElement>('showVideoButton').checked,
    videoButtonStyle: $<HTMLInputElement>('compactVideoButton').checked ? 'compact' : 'full',
    bypassKey: $<HTMLSelectElement>('bypassKey').value as CaptureSettings['bypassKey'],
    extensions: $<HTMLTextAreaElement>('extensions').value.split(/[\s,;]+/).filter(Boolean),
    mimeTypes: lines('mimeTypes'),
    minSize: Math.max(0, Number($<HTMLInputElement>('minSize').value) || 0) * 1024,
    excludedSites: lines('excludedSites'),
    videoSites: lines('videoSites'),
  };
}

async function load(): Promise<void> {
  const r = await api.storage.local.get(STATE_KEY);
  const st = normalizeState(r[STATE_KEY]);
  fill(st.settings, st);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await sendInternal<{ ok: boolean; state?: StoredState; error?: string }>({ kind: 'saveSettings', settings: read() });
  if (r?.ok && r.state) {
    fill(r.state.settings, r.state);
    setStatus(t('saved'), 'ok');
  } else setStatus(r?.error ?? t('couldNotSave'), 'bad');
});

$('reset').addEventListener('click', () => {
  fill(DEFAULT_SETTINGS);
  setStatus(t('defaultsRestored'));
});

$('sync').addEventListener('click', async () => {
  setStatus(t('askingPrism'));
  const r = await sendInternal<{ ok: boolean; state?: StoredState; error?: string }>({ kind: 'syncSettings' });
  if (r?.ok && r.state) {
    fill(r.state.settings, r.state);
    setStatus(t('settingsSynced'), 'ok');
  } else setStatus(t('syncFailed', r?.error ?? t('noAnswer')), 'bad');
});

$('autoStart').addEventListener('change', async () => {
  const box = $<HTMLInputElement>('autoStart');
  const r = await sendInternal<ActionResult>({ kind: 'setAutoStart', autoStart: box.checked });
  if (!r?.ok) box.checked = !box.checked;
});

/** The app's state, and the button that starts it or shows its window. */
function showConnection(c: ConnectionInfo | undefined): void {
  const on = c?.state === 'connected';
  const missing = c?.state === 'host_missing';
  $('conn').textContent = on
    ? `${t('connected')}${c.appVersion ? ` · v${c.appVersion}` : ''}`
    : missing
      ? `${t('integrationMissing')}. ${t('repairHint')}`
      : t('notRunning');
  $('start').textContent = on ? t('openPrism') : t('startPrism');
  $<HTMLButtonElement>('start').disabled = missing;
}

const refreshConnection = async () => showConnection(await sendInternal<ConnectionInfo>({ kind: 'refreshStatus' }));

$('start').addEventListener('click', async () => {
  const b = $<HTMLButtonElement>('start');
  b.disabled = true;
  $('conn').textContent = t('starting');
  const r = await sendInternal<ActionResult>({ kind: 'openApp', page: 'main' });
  b.disabled = false;
  await refreshConnection();
  if (!r?.ok) $('conn').textContent = r?.error ?? t('somethingWentWrong');
});

void refreshConnection();
void load();
