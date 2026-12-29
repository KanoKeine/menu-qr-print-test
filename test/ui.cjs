'use strict';
const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('dist/Menu-Scan-Proof-1.0.html','utf8');
const {pathToFileURL}=require('node:url');
const issues=[];
let downloads=0;
async function test(hash,online){
 const files=[],urls=new Map();
 const log=new VirtualConsole();log.on('jsdomError',e=>issues.push(e.stack));
 const base=online?'https://kanokeine.github.io/menu-qr-print-test/':pathToFileURL('dist/Menu-Scan-Proof-1.0.html').href;
 const dom=new JSDOM(html,{url:base+hash,runScripts:'dangerously',virtualConsole:log,
  beforeParse(w){
   w.TextEncoder=TextEncoder;w.Blob=Blob;w.confirm=()=>false;
   w.URL.createObjectURL=blob=>{const url='blob:test-'+(downloads++);urls.set(url,blob);return url;};
   w.URL.revokeObjectURL=url=>urls.delete(url);
   w.HTMLAnchorElement.prototype.click=function(){files.push([this.download,urls.get(this.href)]);};
   w.fetch=()=>{throw Error('unexpected request');};
 }});
 const w=dom.window,d=w.document,el=id=>d.getElementById(id),all=q=>Array.from(d.querySelectorAll(q));
 const click=id=>el(id).click(),val=(id,v,type='input')=>{el(id).value=v;el(id).dispatchEvent(new w.Event(type,{bubbles:true}));};
 const txt=id=>el(id).textContent;
 assert.deepEqual(issues,[]);assert.equal(d.documentElement.lang,hash==='#zh'?'zh-Hans':'en');
 assert.equal(all('#matrix svg').length,6);assert.equal(all('#marks button').length,18);
 assert.equal(all('script[src],iframe,img[src^=http],form,style[src]').length,0);
 assert(all('a[href]').every(a=>a.href.startsWith('https://')&&a.rel.includes('noreferrer')));
 assert.equal(all('[id]').length,new Set(all('[id]').map(e=>e.id)).size);
 const goodLabels=()=>{for(const e of all('[data-i]'))assert(e.textContent.trim()&&e.textContent!=='undefined',e.dataset.i);};
 goodLabels();click('lang');goodLabels();click('lang');
 click('licenses');assert(txt('terms').includes('Kazuhiko'));assert(!el('terms').hidden);click('licenses');
 click('pdf');click('svg');click('csv');assert.equal(files.length,3);
 assert((await files[0][1].text()).startsWith('%PDF'));
 assert((await files[1][1].text()).includes('width="46mm"'));
 assert((await files[2][1].text()).includes('sample'));
 val('link','javascript:alert(1)');click('make');assert(el('matrix').hidden);
 for(const n of ['pdf','report','csv','svg']){assert(el(n).disabled);click(n);}
 assert.equal(files.length,3);assert(el('link').getAttribute('aria-invalid')==='true');
 const address='https://cafe.example.co.uk/茶?size=1&dish=姜';
 val('link',address);val('paper','Letter','change');val('w1','29.5');val('dpi','600');
 click('make');assert(!el('matrix').hidden);assert.equal(txt('payload'),new URL(address).href);
 assert(el('details').open);assert(txt('paperInfo').includes('Letter'));
 const buttons=()=>all('#marks button');
 buttons()[0].click();buttons()[1].click();buttons()[2].click();buttons()[3].click();buttons()[3].click();
 assert.equal(txt('tested'),'4 / 18');
 assert.equal(buttons()[3].dataset.v,'N');val('ruler','51');assert(el('ratio').classList.contains('warn'));
 assert(!txt('verdict').includes('A1'));val('ruler','50');assert(txt('verdict').includes('A1'));
 click('lang');assert.equal(txt('tested'),'4 / 18');assert(txt('verdict').includes('A1'));
 all('.qrbtn')[1].click();assert(txt('current').includes('B1'));
 click('svg');click('pdf');click('report');click('csv');
 assert.equal(files.length,7);assert(files[3][0].includes('B1-29.5mm'));
 const svg=await files[3][1].text();assert(svg.includes('29.5mm'));assert(!svg.includes(address));
 assert(files[4][0].endsWith(hash==='#zh'?'Letter-en.pdf':'Letter-zh.pdf'));
 assert(Buffer.from(await files[5][1].arrayBuffer()).length>Buffer.from(await files[4][1].arrayBuffer()).length);
 const logFile=await files[6][1].text();assert(!logFile.includes('cafe'));assert(!logFile.includes('https'));
 assert(logFile.includes('pass,pass,pass'));assert(logFile.includes('fail,untested,untested'));
 val('ruler','24');assert(el('csv').disabled);val('ruler','50');
 click('reset');click('demo');assert.equal(txt('tested'),'4 / 18');assert.equal(el('link').value,address);
 val('w2','19');click('make');assert(el('pdf').disabled);val('w2','35');click('make');
 assert(el('pdf').disabled);val('w2','34');click('make');assert(!el('pdf').disabled);assert.equal(txt('tested'),'4 / 18');
 w.confirm=()=>true;val('link','https://cafe.example.co.uk/'+'long'.repeat(34));click('make');
 assert.equal(txt('tested'),'0 / 18');assert(el('ruler').value==='');
 assert(/exceeds|超过/.test(txt('fit')));click('demo');assert.equal(el('paper').value,'A4');
 assert.equal(el('w1').value,'24');assert.deepEqual(issues,[]);
 dom.window.close();
}
(async()=>{
 for(const mode of [false,true])for(const hash of ['#en','#zh'])await test(hash,mode);
 console.log('UI checks passed for two URL schemes and languages,',downloads,'captured downloads');
})().catch(e=>{console.error(e);process.exitCode=1;});
