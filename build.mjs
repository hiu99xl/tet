// Build: src/index.html (readable) -> index.html (minified + obfuscated)
// Run with: npm run build
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import JavaScriptObfuscator from 'javascript-obfuscator';
import { minify } from 'html-minifier-terser';

const src = await readFile(new URL('./src/index.html', import.meta.url), 'utf8');

const script = src.match(/<script>([\s\S]*?)<\/script>/);
if (!script) throw new Error('No inline <script> found in src/index.html');

const obfuscated = JavaScriptObfuscator.obfuscate(script[1], {
  target: 'browser',
  compact: true,
  identifierNamesGenerator: 'hexadecimal',
  renameGlobals: true,
  stringArray: true,
  stringArrayThreshold: 0.75,
  stringArrayEncoding: ['base64'],
  stringArrayRotate: true,
  stringArrayShuffle: true,
  splitStrings: true,
  splitStringsChunkLength: 6,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.25,
  deadCodeInjection: false,
  selfDefending: true,
  unicodeEscapeSequence: false
}).getObfuscatedCode();

// NOTE: use a function replacement — the obfuscated code can contain "$'"
// which String.replace would expand into "the text after the match"
const html = src.replace(script[0], () => `<script>${obfuscated}</script>`);

const out = await minify(html, {
  collapseWhitespace: true,
  conservativeCollapse: true,
  removeComments: true,
  removeRedundantAttributes: true,
  useShortDoctype: true,
  minifyCSS: true
});

await writeFile(new URL('./index.html', import.meta.url), out);

const assets = ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'];
await Promise.all(assets.map(name =>
  copyFile(new URL(`./src/${name}`, import.meta.url), new URL(`./${name}`, import.meta.url))
));

console.log(`built index.html — ${(out.length / 1024).toFixed(1)} KB (source: ${(src.length / 1024).toFixed(1)} KB)`);
