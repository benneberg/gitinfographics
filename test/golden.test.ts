import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { THEMES } from '@gitinfographics/renderer';
import { render } from './helpers';

const dir = path.resolve(__dirname, 'fixtures');
const fixtures = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));

/**
 * Golden-file tests. They back the "deterministic" claim: the same Markdown must always
 * produce byte-identical SVG. If you change rendering ON PURPOSE, review the diff in
 * test/__snapshots__ and update with `npx vitest run -u`.
 */
describe.each(fixtures)('golden output: %s', (file) => {
  const md = fs.readFileSync(path.join(dir, file), 'utf8');
  const name = file.replace(/\.md$/, '');

  for (const layout of ['desktop', 'mobile'] as const) {
    it(`${layout} layout matches the committed snapshot`, async () => {
      const svg = render(md, 'scandi-minimal', { layout, showQR: false });
      await expect(svg).toMatchFileSnapshot(`./__snapshots__/${name}.${layout}.svg`);
    });
  }

  it('is deterministic (two renders are byte-identical)', () => {
    expect(render(md)).toBe(render(md));
  });

  it('is structurally sane in every theme', () => {
    for (const theme of Object.keys(THEMES)) {
      const svg = render(md, theme);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg.trimEnd().endsWith('</svg>')).toBe(true);
      expect(svg).not.toMatch(/NaN|undefined|\[object Object\]/);
    }
  });
});

describe('output never depends on time or a hard-coded product version', () => {
  it('has no date or "vX.Y" label (a changing value would break determinism and churn CI commits)', () => {
    for (const layout of ['desktop', 'mobile'] as const) {
      const svg = render('# T\n\nIntro text here.\n\n## Features\n- One thing\n- Two things\n- Three things', 'scandi-minimal', { layout });
      expect(svg).toContain('GITINFOGRAPHICS');
      expect(svg).not.toMatch(/GITINFOGRAPHICS\s*•\s*v\d/);
      expect(svg).not.toMatch(/\b20\d\d-\d\d-\d\d\b/);
    }
  });
});
