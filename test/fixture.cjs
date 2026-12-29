'use strict';
const Q=require('../src/model'),press=require('../src/press'),papers=require('../templates/paper.json');
global.qrcode=require('../vendor/qrcode');
const fs=require('node:fs'),path=require('node:path');
let records=[];
const folder=process.argv[2];
const max='https://'+'a'.repeat(60)+'.example.org/';
for(const stock of ['A4','Letter'])for(const lang of ['en','zh']){
 for(const [kind,url,sizes,dpi,marks] of [
  ['example',Q.example,undefined,300,undefined],
  ['marked','https://例子.中国/茶?drink=🍋#tea',[12,31.5,50],600,'PNPN.PPPP...NPPNNN'],
  ['dense',max+'m'.repeat(420-max.length),[28.5,38,49.9],600,'PPPNNNPPPNNNPPPNNN']
 ]){
  const model=Q.layout(url,sizes,dpi,stock,marks);
  const id=kind+'-'+stock+'-'+lang;
  const bytes=press.pdf(papers,model,lang==='zh');
  fs.writeFileSync(path.join(folder,id+'.pdf'),bytes);
  records.push({id,dpi,kind,lang,stock,marks:model.marks,sheet:model.id,url:model.input.url,cards:model.cards.map(c=>[c.width,c.grid.cells,c.label])});
 }
}
fs.writeFileSync(path.join(folder,'sheets.json'),JSON.stringify(records));
