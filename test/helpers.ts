import { parseMD } from '@gitinfographics/parser';
import { buildRuleSpec } from '@gitinfographics/analyzer';
import { renderSVG } from '@gitinfographics/renderer';
import type { GitHubMeta, RenderOptions } from '@gitinfographics/renderer';

export function render(md: string, theme = 'scandi-minimal', options: RenderOptions = { layout: 'desktop' }, meta: GitHubMeta | null = null): string {
  return renderSVG(buildRuleSpec(parseMD(md), meta), theme, options);
}
