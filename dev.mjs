import { copyFileSync, mkdirSync } from 'node:fs';
import * as esbuild from 'esbuild';

mkdirSync('dist', { recursive: true });
copyFileSync('_headers', 'dist/_headers');

const ctx = await esbuild.context({
  entryPoints: [
    { in: 'src/css/index.css', out: 'theme.min' },
    { in: 'src/css/contact.css', out: 'contact.min' },
    { in: 'src/js/index.js', out: 'theme.min' },
    { in: 'src/js/contact.js', out: 'contact.min' },
  ],
  bundle: true,
  outdir: 'dist',
  assetNames: 'fonts/[name]',
  alias: {
    jquery: './src/js/shims/jquery.js',
    tooltipster: './src/js/shims/tooltipster.js',
  },
  loader: {
    '.woff': 'file',
    '.woff2': 'file',
    '.eot': 'file',
    '.ttf': 'file',
    '.svg': 'dataurl',
  },
  target: ['es2018', 'chrome80', 'firefox78', 'safari13'],
});

await ctx.watch();
const { port } = await ctx.serve({ servedir: '.' });
console.log('Preview running at:');
console.log(`  Home:    http://127.0.0.1:${port}/preview/`);
console.log(`  Contact: http://127.0.0.1:${port}/preview/contact.html`);
