# gitinfographics

Command-line tool that turns a README (or a GitHub repository) into a clean SVG or PNG infographic. Deterministic: the same input always produces the same output. No AI, no API key.

```bash
npx gitinfographics generate --input README.md --output docs/infographic.svg
```

## Install

```bash
npm install -g gitinfographics     # or just use npx
```

Requires Node.js 20+. PNG export uses the optional native dependency `@resvg/resvg-js`, which npm installs automatically on common platforms.

## Commands

| Command | Description |
| --- | --- |
| `generate` (alias `export`) | Create one infographic from a file or a GitHub repository |
| `init` | Write a `.gitinfographicsrc.json` with default options |
| `watch` | Regenerate (SVG) whenever the input file changes |
| `batch` | Generate infographics for several repositories (SVG) |
| `--help`, `--version` | Show help or the version |

## Options for `generate`

| Option | Description |
| --- | --- |
| `--input, -i <file>` | Markdown file to read (default `./README.md`) |
| `--repo <url>` | GitHub repository URL; fetches the README and repository metadata |
| `--output, -o <file>` | Output path (default `infographic.svg`) |
| `--format, -f <svg\|png>` | Output format. Default: inferred from the output extension, else SVG |
| `--scale <n>` | PNG pixel scale factor, 0 to 8 (default 2) |
| `--theme <name>` | `scandi-minimal` (default), `nordic-birch`, `fjord-slate`, `copenhagen-mono`, `clean-light`, `midnight`, `bold-typography`, `github-dark`, `cyber-neon`, `daylight`, `ember`, `forest`, `scandinavian-light` |
| `--layout <desktop\|mobile>` | Layout (default `desktop`) |
| `--no-qr` | Omit the QR code in the footer |
| `--token <token>` | GitHub token; default is `$GITHUB_TOKEN` or `$GH_TOKEN` |

Only `svg` and `png` are supported; any other `--format` is rejected with an error.

## Examples

```bash
# Mobile layout, dark theme
npx gitinfographics generate --input README.md --layout mobile --theme midnight --output docs/infographic-mobile.svg

# Retina PNG
npx gitinfographics generate --input README.md --output social.png --scale 2

# From GitHub, authenticated (avoids the 60 requests/hour anonymous limit)
GITHUB_TOKEN=ghp_xxx npx gitinfographics generate --repo https://github.com/owner/repo --output repo.svg
```

## Notes

- The token is only ever sent to `api.github.com` and `raw.githubusercontent.com`, including across redirects.
- PNG text uses your system fonts. If a font from the theme is missing, a similar sans-serif is used.
- Use it in CI with the [GitHub Action](https://github.com/benneberg/gitinfographics#3-as-a-github-action).

MIT
