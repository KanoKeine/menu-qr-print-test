'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const repo='https://github.com/KanoKeine/menu-qr-print-test';
const page='https://kanokeine.github.io/menu-qr-print-test/';
const shop='https://kanokeine-tools-shop.fourthwall.com/products/qr-menu-table-tents-bulk-table-links-table-tent-studio?utm_source=menu_scan_proof&utm_medium=free_tool&utm_campaign=table_tent_studio';
const free='https://kanokeine-workshop.pages.dev/qr-menu-table-tent-maker';
const name='Menu-Scan-Proof-1.0.html';
const rights=['LICENSE','vendor/QR-LICENSE.txt','vendor/OFL.txt'].map(read).join('\n\n');
const encode=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const layers=JSON.parse(read('templates/paper.json'));
assert.deepEqual(Object.keys(layers).sort(),['A4-en','A4-zh','Letter-en','Letter-zh']);
const main=read('src/ui.js').replace('/*PAPER*/null',()=>encode(layers)).replace('/*TERMS*/null',()=>encode(rights));
const code=['(function(){',read('vendor/qrcode.js'),read('src/model.js'),read('src/press.js'),main,'})();'].join('\n').replace(/^if\(typeof module!=='undefined'\)module\.exports=\w+;$/gm,'');
assert(!/<\/script/i.test(code));
let html=read('src/shell.html');
for(const [key,val] of Object.entries({'/*STYLE*/':read('src/style.css'),'/*APP*/':code,'__REPO__':repo,'__PAGE__':page,'__OFFLINE__':repo+'/releases/download/v1.0.0/'+name,'__SHOP__':shop.replaceAll('&','&amp;'),'__FREE__':free})){
 assert(html.includes(key),key); html=html.replaceAll(key,()=>val);
}
assert(!/__(REPO|PAGE|OFFLINE|SHOP|FREE)__|\/\*(PAPER|TERMS)\*\//.test(html));
for(const folder of ['dist','docs'])fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync('dist/'+name,html);fs.writeFileSync('docs/index.html',html);
fs.writeFileSync('docs/.nojekyll','');
if(fs.existsSync('art/menu-proof.jpg'))fs.copyFileSync('art/menu-proof.jpg','docs/menu-proof.jpg');
console.log(name,Buffer.byteLength(html),'bytes');
