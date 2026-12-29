'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const jsQR=require('jsqr');
global.qrcode=require('../vendor/qrcode');
const Q=require('../src/model'),press=require('../src/press'),papers=require('../templates/paper.json');
assert.deepEqual(fs.readFileSync('vendor/qrcode.js'),fs.readFileSync('node_modules/qrcode-generator/dist/qrcode.js'));
function bad(f){assert.throws(f);}
const root='https://www.example.org/';
const sample=Q.layout(Q.example);
assert.deepEqual(sample.cards.map(c=>c.label),['A1','B1','A2','B2','A3','B3']);
assert.equal(Q.link(' HTTPS://EXAMPLE.ORG:443/abc/../b?q=one#go ').url,root.replace('www.','')+'b?q=one#go');
assert.equal(Q.link('https://例子.中国/面/🍝').idn,true);
assert.equal(Q.link('https://cafe.example.org/').sample,true);
assert.equal(Q.link('https://cafe.example.org.uk/').sample,false);
for(const s of ['',null,0,'tel:123','HTTP://site.info/','file:///a','javascript:alert(1)','data:text/plain,hi','//shop.com','ftp://cafe.com','','https://','https:////x.org','https://@example.org','https://u:p@menu.eu','https://a.com:6789/','https://x','https://foo-.org/','https://localhost/','https://127.0.0.1/','https://[::1]/','https://menu.local','https://x.home','https://no.internAL','https://x.onion','https://192.168.1.2',...['<script>','%00','%7f','%09','%zz','%2','a b','c\nb','a\\b','a\u200b','\ud800','\u2067x','\u202ex','x'.repeat(421-root.length),'一'.repeat(50)].map(s=>root+s)])bad(()=>Q.link(s));
for(const v of [0,'',' ','0x20',NaN,false,'13.02','1e1','-15',50.1,'16.00',11.9])bad(()=>Q.dimension(v));
for(let tenth=120;tenth<=500;tenth++)assert.equal(Q.dimension((tenth/10).toFixed(1)),tenth/10);
for(const v of [29.99,75.1,'',' 50','50mm','01','1e1',-30,'50.000'])bad(()=>Q.gauge(v));
for(const n of [[12,20],[12,12,30],[34,23,46],[15,30,53]])bad(()=>Q.layout(root,n));
for(const dpi of [100.1,'300',99,2401,NaN])bad(()=>Q.layout(root,undefined,dpi));
bad(()=>Q.layout(root,undefined,300,'B5'));bad(()=>Q.layout(root,undefined,300,'A4','X'.repeat(18)));
const m=Q.layout(root,[12,38.2,50],203,'Letter','PPPPNNPPP.........');
assert.equal(Q.result(m).seen,9);assert.equal(Q.result(m).passes,7);
assert.deepEqual(Q.result(m).good.map(c=>c.label),['A1','A2']);assert.equal(Q.result(m).ok.label,'A2');
assert(!Q.result(m,Q.gauge(49.5)).off);assert(Q.result(m,Q.gauge('49.49')).off);
const csv=Q.csv(m,1.02,true);
assert(!csv.includes('example'));assert(!csv.includes(root));assert(csv.includes('38.96'));
assert.equal(csv.trim().split('\r\n').length,7);
assert.equal(Q.csv(m,1,false).split('\r\n')[1].split(',')[10],'');
for(const c of m.cards){
 assert(Math.abs((c.grid.n*c.pitch+c.zone*2)-c.width)<1e-8);
 assert(!/href|style=|<script/.test(Q.svg(c)));
}
let count=0;
for(const size of [0,7,9,15,19,25,28,39,50,63,81,82,98,101,115,122,139,157,187,211,229,273,311,355,376,396]){
 const url=root+'b'.repeat(size);
 const model=Q.layout(url);
 assert.equal(model.input.url,url);
 for(const grid of model.grids){
  const k=5,w=grid.cells*k;
  const px=new Uint8ClampedArray(w*w*4).fill(255);
  for(const [x,y,l] of grid.runs){
   assert(x>=4&&y>=4&&x+l<=grid.cells-4&&y<grid.cells-4);
   for(let j=y*k;j<(y+1)*k;j++)for(let i=x*k;i<(x+l)*k;i++){
    const a=(j*w+i)*4;px[a]=px[a+1]=px[a+2]=0;
   }
  }
  assert.equal(jsQR(px,w,w,{inversionAttempts:'dontInvert'})?.data,url,grid.level+' '+url.length);count++;
 }
}
for(const t of ['A4','Letter'])for(const zh of [false,true]){
 const model=Q.layout('https://例子.中国/🍋',undefined,2400,t);
 const pdf=Buffer.from(press.pdf(papers,model,zh)).toString('latin1');
 assert(pdf.startsWith('%PDF-'));assert(pdf.endsWith('%%EOF\n'));assert(pdf.includes('ID  '+model.id));
 assert(!pdf.includes('/JavaScript'));assert(!pdf.includes('/URI '));
}
console.log(count,'independent jsQR decodes, 381 dimensions, records and URL guards passed');
