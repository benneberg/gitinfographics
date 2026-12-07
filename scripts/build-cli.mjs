// Bundles packages/cli into a single dependency-free file: packages/cli/dist/bin.js
// The three engine packages and qrcode are bundled in, so the CLI can never run
// against a mismatched engine version. @resvg/resvg-js (native, PNG export) stays external
// and is declared as an optional dependency.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cliDir = path.join(root, 'packages', 'cli');
const pkg = JSON.parse(fs.readFileSync(path.join(cliDir, 'package.json'), 'utf8'));
const outfile = path.join(cliDir, 'dist', 'bin.js');

console.log(`[build] Building gitinfographics CLI v${pkg.version}...`);

await build({
  entryPoints: [path.join(cliDir, 'src', 'bin.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  sourcemap: true,
  // Resolve workspace packages from source so the CLI build does not depend on build order.
  alias: {
    '@gitinfographics/parser': path.join(root, 'packages/parser/src/index.ts'),
    '@gitinfographics/analyzer': path.join(root, 'packages/analyzer/src/index.ts'),
    '@gitinfographics/renderer': path.join(root, 'packages/renderer/src/index.ts'),
  },
  external: ['@resvg/resvg-js'],
  define: { __CLI_VERSION__: JSON.stringify(pkg.version) },
  banner: {
    // Shebang must be first. createRequire lets bundled CommonJS deps (qrcode) require Node built-ins.
    js: "#!/usr/bin/env node\nimport { createRequire as __cr } from 'node:module';\nconst require = __cr(import.meta.url);",
  },
});

fs.chmodSync(outfile, 0o755);
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(cliDir, 'LICENSE'));
console.log(`[build] Wrote ${path.relative(root, outfile)} (${fs.statSync(outfile).size} bytes)`);
