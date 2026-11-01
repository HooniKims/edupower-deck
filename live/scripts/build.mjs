import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public/vendor',{recursive:true});
await build({stdin:{contents:"import QRCode from 'qrcode'; window.LocalQR = QRCode;",resolveDir:process.cwd()},bundle:true,minify:true,platform:'browser',outfile:'public/vendor/qrcode.js'});
await copyFile('node_modules/qrcode/license','public/vendor/qrcode.LICENSE.txt');
