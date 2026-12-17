import english from '../static/_locales/en/messages.json';
import { describe, expect, it } from 'vitest';
import en from '../static/_locales/en/messages.json';
import ja from '../static/_locales/ja/messages.json';
import { t } from '../src/shared/i18n';

const placeholders = (message: string) => [...message.matchAll(/\$(\w+)\$/g)].map((m) => m[1]).sort();

declare const process: { getBuiltinModule(id: 'node:fs'): { readFileSync(path: URL, encoding: 'utf8'): string } };

describe('extension translations', () => {
  it('keeps every key and placeholder in the Japanese catalog', () => {
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en) as Array<keyof typeof en>) {
      expect(ja[key].message.trim(), key).not.toBe('');
      expect(placeholders(ja[key].message), key).toEqual(placeholders(en[key].message));
    }
  });

  it('substitutes values in the English fallback', () => {
    expect(t('sentMany', '3')).toBe('Sent 3 items to Crazy Diamond');
    expect(t('captureMimeTypesHint', ['/', '-', '*'])).toBe('One per line. Entries ending in /, - or * are prefixes.');
  });

  it('knows every key the options page names', () => {
    const html = process.getBuiltinModule('node:fs').readFileSync(new URL('../src/options/options.html', import.meta.url), 'utf8');
    const keys = [...html.matchAll(/data-i18n="([^"]*)"/g)].map((m) => m[1]!);
    expect(keys.length).toBeGreaterThan(10);
    expect(keys.filter((k) => !(k in english))).toEqual([]);
  });
});
