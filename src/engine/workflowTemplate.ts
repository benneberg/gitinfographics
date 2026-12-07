/**
 * GitHub Actions workflow templates shown in the studio's "Automation" modal.
 *
 * Both templates run the published `gitinfographics` CLI (the same engine as the studio),
 * so there is no generator script to copy into the user's repository.
 */

const COMMIT_STEP = `      - name: Commit if changed
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add docs/infographic-desktop.svg docs/infographic-mobile.svg
          if git diff --staged --quiet; then
            echo 'No infographic changes.'
          else
            git commit -m 'docs: update infographics [skip ci]'
            git push
          fi
`;

const HEADER = `name: Update Repository Infographic

on:
  push:
    branches: [ main, master ]
    paths:
      - 'README.md'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  infographic:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

`;

/** Recommended: the reusable composite action published from this repository. */
export const GITHUB_ACTION_YAML = `${HEADER}      - name: Generate infographics
        uses: benneberg/gitinfographics@v1
        with:
          input: README.md
          output-dir: docs
          theme: scandi-minimal

${COMMIT_STEP}`;

/** Alternative: call the CLI directly with npx (no action dependency). */
export const NPX_WORKFLOW_YAML = `${HEADER}      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Generate infographics
        env:
          GITHUB_TOKEN: \${{ github.token }}
        run: |
          mkdir -p docs
          npx -y gitinfographics@1 generate --input README.md --layout desktop --output docs/infographic-desktop.svg
          npx -y gitinfographics@1 generate --input README.md --layout mobile --output docs/infographic-mobile.svg

${COMMIT_STEP}`;
