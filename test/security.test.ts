import { describe, it, expect } from 'vitest';
import type { GitHubMeta } from '@gitinfographics/renderer';
import { render } from './helpers';

/** True if the SVG contains anything that could execute script when inlined in a page. */
function dangerous(svg: string): string[] {
  const hits: string[] = [];
  if (/<script/i.test(svg)) hits.push('<script> element');
  if (/<[^>]*\son[a-z]+\s*=/i.test(svg)) hits.push('event-handler attribute');
  if (/(?:href|src)\s*=\s*["']?\s*(?:javascript|data:text\/html)/i.test(svg)) hits.push('script URL');
  if (/<foreignObject/i.test(svg)) hits.push('foreignObject');
  return hits;
}

const hostileMd = `# Evil "onload="alert(1) <img src=x onerror=alert(1)>
> <script>alert(1)</script> quote

## Features
- <svg onload=alert(1)> feature
- [click](javascript:alert(1)) link
- ]]></text><script>alert(1)</script>
- "><image href="javascript:alert(1)">

## Metrics
- Latency: <b onmouseover=alert(1)>5ms</b> p99
- Uptime: 99.9"onfocus="alert(1)
`;

const hostileMeta: GitHubMeta = {
  owner: 'x"onload="alert(1)',
  repo: '<script>alert(1)</script>',
  description: '<img src=x onerror=alert(1)>',
  url: 'javascript:alert(1)',
  stars: 1,
  forks: 1,
  openIssues: 0,
  watchers: 0,
  language: '"><script>alert(1)</script>',
  topics: ['<svg onload=alert(1)>']
} as GitHubMeta;

describe('SVG output is safe to inline (studio uses dangerouslySetInnerHTML)', () => {
  for (const layout of ['desktop', 'mobile'] as const) {
    it(`${layout}: hostile README + repo metadata + QR url`, () => {
      const svg = render(hostileMd, 'scandi-minimal', { layout, showQR: true, qrUrl: '"><script>alert(1)</script>' }, hostileMeta);
      expect(dangerous(svg)).toEqual([]);
    });
  }

  it('repo URLs cannot break out of the href attribute or use a script scheme', () => {
    for (const url of ['https://x.test/a" onmouseover="alert(1)', "https://x.test/a' onfocus='alert(1)", 'javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '//evil.test']) {
      for (const layout of ['desktop', 'mobile'] as const) {
        const svg = render('# T\n\n## Features\n- a\n- b', 'scandi-minimal', { layout, showQR: true }, { ...hostileMeta, url } as GitHubMeta);
        expect(dangerous(svg), `${layout} ${url}`).toEqual([]);
      }
    }
  });

  it('keeps legitimate repo links working', () => {
    const svg = render('# T\n\n## Features\n- a\n- b', 'scandi-minimal', { layout: 'desktop' }, { ...hostileMeta, url: 'https://github.com/benneberg/gitinfographics' } as GitHubMeta);
    expect(svg).toContain('href="https://github.com/benneberg/gitinfographics"');
  });

  it('rejects non-image logo data URLs', () => {
    const svg = render('# T\n\n## Features\n- a\n- b', 'scandi-minimal', { layout: 'desktop' }, null);
    expect(svg).not.toContain('<image');
  });

  it('hostile text is escaped, not dropped silently into markup', () => {
    const svg = render(hostileMd);
    expect(svg).toContain('&lt;');
  });
});
