import { describe, it, expect } from 'vitest';
import { parseMD } from '@gitinfographics/parser';
import { buildRuleSpec } from '../specBuilder';
import { splitFeat, extractTechAdvanced } from '../extractors';

describe('regressions found by running the tool on its own README', () => {
  it('keeps hyphenated names intact (Multi-tab, Zero-DOM, Dual-Viewport)', () => {
    expect(splitFeat('**Multi-tab sync** uses BroadcastChannel in the same browser')).toMatchObject({ title: expect.stringContaining('Multi-tab') });
    expect(splitFeat('Zero-DOM core runs everywhere you can run JavaScript').title).toContain('Zero-DOM');
    expect(splitFeat('📐 **Dual-Viewport & Multi-Format Layout Engine**:').title).toBe('Dual-Viewport & Multi-Format Layout Engine');
  });

  it('still splits real "title - description" and "title: description" pairs', () => {
    expect(splitFeat('Fast - renders in milliseconds')).toEqual({ title: 'Fast', description: 'renders in milliseconds' });
    expect(splitFeat('Fast: renders in milliseconds')).toEqual({ title: 'Fast', description: 'renders in milliseconds' });
    expect(splitFeat('Fast — renders in milliseconds')).toEqual({ title: 'Fast', description: 'renders in milliseconds' });
  });

  it('does not read prose like "from the studio" as a Dockerfile FROM image', () => {
    const doc = parseMD('# T\n\n## Usage\n\n```text\nRun this from the project root, or from a CI job.\n```\n');
    expect(extractTechAdvanced(doc).map((t) => t.toLowerCase())).not.toContain('the');
  });

  it('still detects a real Dockerfile base image', () => {
    const doc = parseMD('# T\n\n## Build\n\n```dockerfile\nFROM postgres:16\nRUN echo hi\n```\n');
    expect(extractTechAdvanced(doc).map((t) => t.toLowerCase())).toContain('postgres');
  });

  it('cleans markdown out of table cells used as features', () => {
    const md = '# T\n\nIntro text here.\n\n## Features\n\n| Name | What |\n|---|---|\n| [`alpha`](./a) | First thing here |\n| [`beta`](./b) | Second thing here |\n| [`gamma`](./c) | Third thing here |\n';
    const spec = buildRuleSpec(parseMD(md), null);
    const titles = JSON.stringify(spec.sections);
    expect(titles).not.toContain('](');
    expect(titles).not.toContain('`alpha`');
  });

  it('building a spec never mutates the parsed document (so builds are repeatable)', () => {
    const md = '# T\n\nIntro text here.\n\n## Features\n\n- One thing\n- Two things\n- Three things\n\n| A | B |\n|---|---|\n| x | y |\n';
    const doc = parseMD(md);
    const before = JSON.stringify(doc);
    const a = JSON.stringify(buildRuleSpec(doc, null));
    expect(JSON.stringify(doc)).toBe(before);
    expect(JSON.stringify(buildRuleSpec(doc, null))).toBe(a);
  });
});
