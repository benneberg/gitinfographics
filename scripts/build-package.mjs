import { build } from 'esbuild';
import { rollup } from 'rollup';
import dts from 'rollup-plugin-dts';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const pkgName = process.argv[2];
if (!pkgName) {
  console.error('Please specify package: parser | analyzer | renderer');
  process.exit(1);
}

const pkgDir = path.resolve(rootDir, 'packages', pkgName);
if (!fs.existsSync(pkgDir)) {
  console.error(`Package directory not found: ${pkgDir}`);
  process.exit(1);
}

console.log(`[build] Building @gitinfographics/${pkgName}...`);

const distDir = path.join(pkgDir, 'dist');
// Always start clean so stale files from older builds can never end up in the published tarball.
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// 1. Copy LICENSE
const rootLicense = path.join(rootDir, 'LICENSE');
if (fs.existsSync(rootLicense)) {
  fs.copyFileSync(rootLicense, path.join(pkgDir, 'LICENSE'));
}

// 2. Determine external packages
const externals = ['@gitinfographics/parser', '@gitinfographics/analyzer', '@gitinfographics/renderer', 'qrcode'];

// 3. Build ESM
await build({
  entryPoints: [path.join(pkgDir, 'src', 'index.ts')],
  outfile: path.join(distDir, 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  sourcemap: true,
  external: externals
});

// 4. Build CJS
await build({
  entryPoints: [path.join(pkgDir, 'src', 'index.ts')],
  outfile: path.join(distDir, 'index.cjs'),
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'es2022',
  sourcemap: true,
  external: externals
});

// 5. Generate TypeScript declarations.
// tsc emits one .d.ts per source file with extensionless relative imports, which TypeScript projects
// using moduleResolution node16/nodenext cannot resolve (the types silently become `any`).
// So: emit to a scratch folder, then bundle each package into ONE self-contained declaration file,
// published twice (index.d.ts for ESM consumers, index.d.cts for CJS consumers).
const typesTmp = path.join(distDir, '.types');
fs.rmSync(typesTmp, { recursive: true, force: true });
try {
  execSync(
    `npx tsc --project "${path.join(pkgDir, 'tsconfig.json')}" --emitDeclarationOnly --declarationMap false --outDir "${typesTmp}"`,
    { cwd: rootDir, stdio: 'inherit' }
  );
} catch (err) {
  console.error(`[error] TypeScript declaration emit failed for ${pkgName}`);
  process.exit(1);
}
const bundle = await rollup({
  input: path.join(typesTmp, 'index.d.ts'),
  external: externals,
  plugins: [dts()]
});
await bundle.write({ file: path.join(distDir, 'index.d.ts'), format: 'es' });
await bundle.write({ file: path.join(distDir, 'index.d.cts'), format: 'es' });
await bundle.close();
fs.rmSync(typesTmp, { recursive: true, force: true });

console.log(`[build] Successfully built @gitinfographics/${pkgName}`);
