'use strict';
const Proof=(()=>{
 const example='https://menu.example.org/terrace/27';
 const STEPS=[24,34,46],ECC=['M','Q'],alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 function valid(ok,msg){if(!ok)throw Error(msg);}
 function link(raw){
  valid(typeof raw==='string'&&raw.length>0&&raw.length<=1300,'url');
  let s=raw.trim();
  valid(!/[\ud800-\udfff]/u.test(s),'url');
  valid(/^https:\/\/[^\s/?#]/i.test(s)&&!/[\u0000-\u0020\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff\\<>"{}]/u.test(s)&&!/%(?![A-Fa-f0-9]{2})|%(?:00|0d|0a)/i.test(s),'url');
  valid(!s.slice(8).split(/[/?#]/,1)[0].includes('@'),'auth');
  let p;try{p=new URL(s);}catch{throw Error('url');}
  valid(p.protocol==='https:'&&!p.username&&!p.password&&!p.port,'auth');
  const host=p.hostname;
  valid(host.length<=128&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/i.test(host)&&!/[.-]$|\.(?:test|local|localhost|invalid|internal|home|lan|onion)$/i.test(host),'domain');
  const url=p.href;
  valid(!/%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(url),'url');
  valid(/^[\x21-\x7e]+$/.test(url)&&url.length<=420,'bytes');
  const sample=/(^|\.)example\.(org|com|net)$|\.example$/i.test(host);
  return {url,host,sample,translated:url!==s,length:url.length,idn:host.split('.').some(s=>s.startsWith('xn--'))};
 }
 function makeCode(url,level){
  valid(ECC.includes(level),'ecc');
  const grid=qrcode(0,level);
  grid.addData(url,'Byte');grid.make();
  const n=grid.getModuleCount(),version=(n-17)/4,runs=[];
  valid(Number.isInteger(version)&&version>=1&&version<=40,'version');
  // Each run is measured from the outer edge of the four-module quiet zone.
  for(let y=0;y<n;y++){
   let start=-1;
   for(let x=0;x<=n;x++){
    if(x<n&&grid.isDark(y,x)){if(start<0)start=x;}
    else if(start>=0){runs.push([start+4,y+4,x-start]);start=-1;}
   }
  }
  return {n,version,runs,cells:n+8,level};
 }
 function sheetId(text){
  // A short visual reference for pairing a worksheet with the correct printout.
  // A match does not verify a destination.
  let x=19;
  for(const ch of text)x=(Math.imul(x,131)+ch.charCodeAt(0))>>>0;
  return Array.from({length:6},(_,i)=>alphabet[(x>>>(5*i))&31]).join('');
 }
 function dimension(s){
  valid((typeof s==='string'&&/^\d{1,2}(?:\.\d)?$/.test(s))||typeof s==='number','size');
  const n=Number(s);
  valid(Number.isFinite(n)&&n>=12&&n<=50&&Number.isInteger(n*10),'size');
  return n;
 }
 function layout(raw,dims=STEPS,dpi=300,paper='A4',marks='.'.repeat(18)){
  const input=link(raw);
  valid(Array.isArray(dims)&&dims.length===3,'size');
  const sizes=dims.map(dimension);
  valid(sizes[0]<sizes[1]&&sizes[1]<sizes[2],'order');
  valid(Number.isInteger(dpi)&&dpi>=100&&dpi<=2400,'dpi');
  valid(['A4','Letter'].includes(paper),'paper');
  valid(typeof marks==='string'&&/^[.PN]{18}$/.test(marks),'marks');
  const id=sheetId([input.url,sizes.join(','),dpi,paper].join('/'));
  const grids=ECC.map(t=>makeCode(input.url,t));
  const cards=sizes.flatMap((width,i)=>grids.map((grid,j)=>{
   const pitch=width/grid.cells;
   return {grid,width,pitch,dots:dpi*pitch/25.4,zone:pitch*4,label:(j?'B':'A')+(i+1),idx:2*i+j};
  }));
  return {input,sizes,dpi,paper,id,grids,cards,marks};
 }
 function gauge(v){
  if(typeof v==='string')valid(/^\d{2}(\.\d{1,2})?$/.test(v),'gauge');
  else valid(typeof v==='number','gauge');
  const read=Number(v); valid(Number.isFinite(read)&&read>=30&&read<=75,'gauge');
  return read/50;
 }
 function result(model,scale=1){
  valid(typeof scale==='number'&&scale>=0.6&&scale<=1.5,'gauge');
  const good=model.cards.filter(c=>model.marks.slice(c.idx*3,c.idx*3+3)==='PPP');
  const suggest=good.find(c=>c.dots*scale>=4);
  return {good,ok:suggest||null,seen:model.marks.replaceAll('.','').length,
      passes:model.marks.replace(/[^P]/g,'').length,off:Math.abs(scale-1)>.0100001};
 }
 function svg(card){
  const c=card.grid.cells;
  const ink=card.grid.runs.map(([x,y,l])=>'M'+x+' '+y+'h'+l+'v1h-'+l+'z').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+card.width+'mm" height="'+card.width+'mm" viewBox="0 0 '+c+' '+c+'" shape-rendering="crispEdges"><rect width="'+c+'" height="'+c+'" fill="#fff"/><path fill="#000" d="'+ink+'"/></svg>';
 }
 function csv(m,scale,measured){
  // Deliberately omit the address, host and all free text from the record.
  const lines=[['sheet','sample','paper','dpi','ruler_mm','card','ecc','version','modules','nominal_mm','actual_mm','dots_per_module','quiet_mm','near','seated','tilted']];
  for(const c of m.cards){
   const picks=m.marks.slice(c.idx*3,c.idx*3+3).split('').map(x=>({P:'pass',N:'fail','.':'untested'}[x]));
   lines.push(['proof-'+m.id,m.input.sample?'sample':'custom',m.paper,m.dpi,measured?(50*scale).toFixed(2):'',c.label,c.grid.level,c.grid.version,c.grid.n,c.width,measured?(c.width*scale).toFixed(2):'',(c.dots*scale).toFixed(2),(c.zone*scale).toFixed(2),...picks]);
  }
  return lines.map(t=>t.join(',')).join('\r\n')+'\r\n';
 }
 return {example,STEPS,link,layout,makeCode,svg,dimension,gauge,result,csv,valid};
})();
if(typeof module!=='undefined')module.exports=Proof;
