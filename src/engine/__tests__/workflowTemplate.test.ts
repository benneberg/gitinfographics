import { describe, it, expect } from 'vitest';
import { GITHUB_ACTION_YAML, NPX_WORKFLOW_YAML } from '../workflowTemplate';

describe('workflow templates', () => {
  it('use the published CLI/action instead of a pasted generator script', () => {
    expect(GITHUB_ACTION_YAML).toContain('uses: benneberg/gitinfographics@v1');
    expect(NPX_WORKFLOW_YAML).toContain('npx -y gitinfographics@1 generate');
    for (const yaml of [GITHUB_ACTION_YAML, NPX_WORKFLOW_YAML]) {
      expect(yaml).not.toContain('generate-infographic.mjs');
    }
  });

  it('produce both layouts and commit only the files they generate', () => {
    for (const yaml of [GITHUB_ACTION_YAML, NPX_WORKFLOW_YAML]) {
      expect(yaml).toContain('docs/infographic-desktop.svg');
      expect(yaml).toContain('docs/infographic-mobile.svg');
      expect(yaml).toContain('git diff --staged --quiet');
      expect(yaml).toContain('[skip ci]');
      expect(yaml).toContain('contents: write');
    }
  });

  it('keeps the GitHub expression syntax intact in the npx variant', () => {
    expect(NPX_WORKFLOW_YAML).toContain('${{ github.token }}');
  });
});
