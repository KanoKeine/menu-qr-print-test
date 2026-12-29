'use strict';
const Press=(()=>{
 const mm=72/25.4;
 const f=x=>String(Math.round(x*1e6)/1e6);
 const decode=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
 const encode=s=>new TextEncoder().encode(s);
 function assemble(t,layer){
  // Add one PDF content stream with a standard incremental update. The static
  // ReportLab page owns its resources, fonts and all translated labels.
  const raw=decode(t.base),ptr=raw.byteLength,bytes=encode(layer);
  const obj=t.desc.replace(/\/Contents (\d+) 0 R/,'/Contents [$1 0 R '+t.size+' 0 R]');
  if(!obj.includes('/Contents ['))throw Error('pdf');
  const page=t.page+' 0 obj\n'+obj+'\nendobj\n';
  const next=ptr+encode(page).byteLength;
  const art=t.size+' 0 obj\n<< /Length '+bytes.byteLength+' >>\nstream\n'+layer+'\nendstream\nendobj\n';
  const xrefAt=next+encode(art).byteLength;
  const line=(number,pos)=>number+' 1\n'+String(pos).padStart(10,'0')+' 00000 n \n';
  const table='xref\n0 1\n0000000000 65535 f \n'+line(t.page,ptr)+line(t.size,next)+'trailer\n<< /Size '+(t.size+1)+' /Root '+t.root+' 0 R /Prev '+t.prev+' >>\nstartxref\n'+xrefAt+'\n%%EOF\n';
  const tail=encode(page+art+table),out=new Uint8Array(ptr+tail.length);
  out.set(raw,0);out.set(tail,ptr);
  return out;
 }
 function pdf(papers,m,zh){
  const t=papers[m.paper+(zh?'-zh':'-en')];
  const draw=['q'];const put=x=>draw.push(x);
  const pt=n=>f(n*mm),ht=y=>pt(t.h-y);
  const red='.71 .21 .08',forest='.03 .19 .17',green='0 .39 .35';
  function text(x,y,s,size=9,bold=false,ink=forest){
   if(!/^[a-z0-9. :/%_+-]+$/i.test(s))throw Error('label');
   put(ink+' rg BT '+t.fonts[+bold]+' '+size+' Tf '+pt(x)+' '+ht(y)+' Td ('+s+') Tj ET');
  }
  const line=(x,y,x1,y1)=>pt(x)+' '+ht(y)+' m '+pt(x1)+' '+ht(y1)+' l S';
  const host=m.input.host.length>29?m.input.host.slice(0,10)+'...'+m.input.host.slice(-16):m.input.host;
  text(13,48.5,host,9.5,true);
  text(t.w-112,48.5,m.input.length+' B',9);
  text(t.w-94,48.5,m.dpi+' DPI',9,true);
  text(t.w-68,48.5,'ID  '+m.id,9,true,green);
  text(t.w-39,48.5,m.input.sample?'SAMPLE':'SCAN TEST',9.5,true,m.input.sample?red:green);
  for(const c of m.cards){
   const [cx,cy,tx]=t.cells[c.idx],s=c.width;
   put('q 1 1 1 rg '+pt(cx-s/2)+' '+ht(cy+s/2)+' '+pt(s)+' '+pt(s)+' re f');
   put(pt(c.pitch)+' 0 0 '+f(-mm*c.pitch)+' '+pt(cx-s/2)+' '+ht(cy-s/2)+' cm 0 g');
   for(const [x,y,w] of c.grid.runs)put(x+' '+y+' '+w+' 1 re');
   put('f Q');
   text(tx,cy-8.8,s+' mm',16,true);
   text(tx,cy+2.1,'V'+c.grid.version+'  /  '+c.grid.n+' x '+c.grid.n,8.7);
   text(tx,cy+6.6,c.dots.toFixed(2),9.3,true,c.dots<4?red:green);
   for(let i=0;i<3;i++){
    const mark=m.marks[c.idx*3+i];
    if(mark==='.')continue;
    const x=tx+i*9.6,y=cy+19.5;
    put((mark==='P'?green:red)+' RG 1.3 w 1 J 1 j');
    if(mark==='P'){
     put(pt(x+.65)+' '+ht(y+2.05)+' m '+pt(x+1.68)+' '+ht(y+3.05)+' l '+pt(x+3.48)+' '+ht(y+.81)+' l S');
    }else{
     put(line(x+.83,y+.83,x+3.27,y+3.27));put(line(x+.83,y+3.27,x+3.27,y+.83));
    }
   }
  }
  put('Q');
  return assemble(t,draw.join('\n'));
 }
 return {pdf};
})();
if(typeof module!=='undefined')module.exports=Press;
