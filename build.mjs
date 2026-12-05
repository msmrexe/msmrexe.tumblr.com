import { copyFileSync, mkdirSync } from 'node:fs';
import * as esbuild from 'esbuild';

const sharedConfig = {
  entryPoints: [
    { in: 'src/css/index.css', out: 'theme.min' },
    { in: 'src/css/contact.css', out: 'contact.min' },
    { in: 'src/js/index.js', out: 'theme.min' },
    { in: 'src/js/contact.js', out: 'contact.min' },
  ],
  bundle: true,
  minify: true,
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
};

await esbuild.build(sharedConfig);

mkdirSync('dist', { recursive: true });
copyFileSync('_headers', 'dist/_headers');

console.log('Built dist/theme.min.{css,js}, dist/contact.min.{css,js}, fonts, and dist/_headers.');
