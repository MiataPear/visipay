// Packs web/ (page, styles, scripts, photos, fonts) into one file that App.js can load offline.
const fs = require('fs');
const path = require('path');
const web = (f) => path.join(__dirname, 'web', f);
const text = (f) => fs.readFileSync(web(f), 'utf8');
const data = (f, type) => `data:${type};base64,${fs.readFileSync(web(f)).toString('base64')}`;

const ranges = {
  latin: 'U+0-FF,U+2000-206F,U+2212',
  'latin-ext': 'U+100-101,U+104-10F,U+112-127,U+12A-167,U+16A-19F,U+1A2-1AE,U+1B1-2AF,U+20A0-20AA,U+20AC-20C0',
  vietnamese: 'U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+329,U+1EA0-1EF9,U+20AB',
};
const fonts = [400, 500].flatMap((w) => Object.entries(ranges).map(([s, r]) =>
  `@font-face{font-family:"Be Vietnam Pro";font-weight:${w};src:url(${data(`fonts/be-vietnam-pro-${s}-${w}-normal.woff2`, 'font/woff2')}) format("woff2");unicode-range:${r}}`)).join('\n');

// The phone app passes the safe areas in as --sat and --sab
const css = text('app.css')
  .replace(/env\(safe-area-inset-top\)/g, 'var(--sat,0px)')
  .replace(/env\(safe-area-inset-bottom\)/g, 'var(--sab,0px)');

let js = text('app.js');
for (const f of ['pho.jpg', 'cafe.jpg', 'boats.jpg']) js = js.split(`'${f}'`).join(`PHOTOS['${f}']`).split(`"${f}"`).join(`"\${PHOTOS['${f}']}"`);
const photos = `const PHOTOS=${JSON.stringify(Object.fromEntries(['pho.jpg', 'cafe.jpg', 'boats.jpg'].map((f) => [f, data(f, 'image/jpeg')])))};`;

// Tells App.js when to use light status bar text and whether there is a screen to go back to
const bridge = `{const s=()=>window.ReactNativeWebView&&ReactNativeWebView.postMessage(JSON.stringify({dark:!!document.querySelector('.screen.dark,.screen.green'),back:!!document.querySelector('#main .top [data-act="back"]')}));new MutationObserver(s).observe(document.getElementById('main'),{childList:true});s();}`;

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>VisiPay</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${fonts}\n${css}</style></head><body><div id="app"><aside id="side"></aside><main id="main"></main></div><div id="toast" role="status" aria-live="polite"></div><script>${photos}</script><script>${text('icons.js')}</script><script>${js}</script><script>${bridge}</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'visipay-html.js'), '// Made by build-web.js. Edit the files in web/ instead.\nexport default ' + JSON.stringify(html) + ';\n');
console.log('visipay-html.js written,', Math.round(html.length / 1024), 'KB');
