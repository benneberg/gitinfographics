import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? (e.name === '__tests__' ? [] : walk(p)) : /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

describe('UI code', () => {
  it('does not use window.confirm / alert / prompt (blocked in sandboxed iframes)', () => {
    const offenders = walk(path.resolve(__dirname, '../src')).filter((f) =>
      /(?<![\w.])(?:window\.)?(?:confirm|alert|prompt)\s*\(/.test(fs.readFileSync(f, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});
