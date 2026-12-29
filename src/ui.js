'use strict';
(()=>{
 const papers=/*PAPER*/null,rights=/*TERMS*/null;
 const $=id=>document.getElementById(id);
 const copy={
  local:'仅在本机处理',subtitle:'KANOKEINE   /   印前小工具   01',title:'坐在餐桌旁，扫码顺手吗？',lead:'把同一个菜单链接按三种尺寸印在一张纸上。比较两种纠错等级，再坐到真实的餐桌旁试扫。',
  setup:'准备试印单',url:'公开菜单网址',demo:'使用示例',urlHelp:'请用长期有效的 HTTPS 公开网址。工具不会打开这个链接。',paper:'纸张',printer:'打印分辨率 DPI',widths:'外框宽度，单位为毫米',small:'小号',middle:'中号',big:'大号',widthHelp:'含每边四个模块的留白。请从小到大填写 12 至 50 毫米之间的值。',make:'更新试印单',encoded:'核对实际编码的网址',
  howTitle:'批量印刷前',how1:'打印选“实际大小”或 100%，关闭适应页面。',how2:'量一下 50 毫米标尺。扫码时遮住其余五个码。',how3:'换一部手机再试。用最终纸张，在实际餐桌的灯光下测。',compare:'比较六个二维码',pdf:'下载试印 PDF',svg:'保存选中的 SVG',screenHint:'屏幕预览按比例缩放。请打印 PDF 实测，四周白边要完整保留。',
  log:'记录实测结果',measured:'纸上标尺实测值（毫米）',trials:'点一下表示通过，再点表示失败，第三下清空。只有打开了正确菜单才算通过。',code:'编号',near:'近距离',seat:'坐姿',light:'灯下斜扫',csv:'导出 CSV',report:'带标记的 PDF',reset:'清空记录',recordNote:'记录仅在本次打开期间有效。CSV 不含网址，PDF 与 SVG 则包含编码后的完整网址。',
  whyTitle:'两个等级怎么选？',why:'M 和 Q 是二维码的纠错等级。Q 增加冗余，在相同尺寸下可能使模块变小。每个模块至少四个打印点是一条印刷建议，能否扫出还需实测。',ref:'查看 DENSO WAVE 印刷指引',
  batchTitle:'需要给整间餐厅排桌号？',batch:'本页免费测试一个链接。另售的 Table Tent Studio 可批量排版最多 200 桌、查重和单桌补印。它使用 46 毫米 M 级码，网址最长 106 字节。',freeLink:'免费做两张桌牌',paidLink:'查看付费工具',source:'源码与帮助',offline:'下载离线版',rights:'开源许可'
 };
 const inputs=['link','paper','dpi','w1','w2','w3'],out=['pdf','svg','report','csv'];
 const labels=[...document.querySelectorAll('[data-i]')].map(e=>[e,e.textContent]);
 let zh=location.hash==='#zh'||(!location.hash&&/^zh/i.test(navigator.language)),m,selected=4,dirty=false,issue='';
 const word=(en,cn)=>zh?cn:en;
 const say=(id,v)=>{$(id).textContent=v;};
 const blank='.'.repeat(18);
 const element=(name,cl='',str='')=>{const e=document.createElement(name);if(cl)e.className=cl;e.textContent=str;return e;};
 const messages=()=>({
  url:word('Use a complete HTTPS URL without spaces, malformed escapes or unsafe characters.','请填写完整的 HTTPS 网址，去掉空格、无效转义和不安全的字符。'),
  domain:word('Use a public domain name. IP, internal and single-label hosts are excluded.','请使用公开域名。不能使用 IP、内网后缀或单段主机名。'),
  auth:word('Remove sign-in details or nonstandard ports.','请去掉登录信息或非标准端口。'),
  bytes:word('Use a shorter stable URL. The encoded limit is 420 bytes.','请缩短网址。编码后上限为 420 字节。'),
  size:word('Use 12–50 mm with at most one decimal place.','尺寸范围 12 至 50 毫米，最多一位小数。'),
  order:word('Enter three distinct widths from smallest to largest.','请按从小到大填写三个不同的尺寸。'),
  dpi:word('Use a whole number from 100 to 2400 DPI.','请输入 100 至 2400 的整数 DPI。'),
  gauge:word('Enter 30–75 mm, at most two decimal places.','请输入 30 至 75 毫米，最多两位小数。'),
  pending:word('Settings changed. Update the proof before testing or exporting.','设置已更改，请先更新试印单，再测试或导出。'),
  download:word('The file could not be made. Check browser download permissions.','文件生成失败，请检查浏览器的下载权限。')
 });
 function banner(){
  const msg=messages()[issue]||(issue?word('Check the settings and try again.','请检查设置后重试。'):m.input.sample?word('Example address only. Replace it before testing a real menu.','示例域名仅供演示。实测前请换成真实菜单。'):m.input.translated?word('The URL was normalized. Check the encoded address below.','网址已标准化，请核对下方实际编码。'):word('Proof ready. Check the destination before printing.','试印单已就绪，印前请核对网址。'));
  say('message',msg);$('message').classList.toggle('warn',!!issue||m.input.sample||m.input.translated);
 }
 function toSvg(card){
  const node=new DOMParser().parseFromString(Proof.svg(card),'image/svg+xml').documentElement;
  node.setAttribute('width',String(card.width*2)+'%');node.removeAttribute('height');
  node.setAttribute('aria-hidden','true');return document.importNode(node,true);
 }
 function detail(){
  const c=m.cards[selected];
  Array.from($('matrix').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  say('current',c.label+'   ·   '+c.width+' mm   /   '+c.grid.level+'   ·   V'+c.grid.version+'   ·   '+c.grid.n+' × '+c.grid.n);
  say('scaleLine',word('Module ','模块 ')+c.pitch.toFixed(3)+' mm   ·   '+word('Clear edge ','单边留白 ')+c.zone.toFixed(2)+' mm');
 }
 function matrix(){
  $('matrix').replaceChildren();
  for(const c of m.cards){
   const b=element('button','qrbtn');b.type='button';
   const box=element('span','samplebox');box.append(toSvg(c));
   const fact=element('span','fact'),label=element('em');label.append(element('i','',c.label),word(' ECC ',' 纠错 ')+c.grid.level);
   fact.append(label,element('b','',c.width+' mm'),element('span','',c.pitch.toFixed(3)+word(' mm / module',' 毫米 / 模块')),
    element('span',c.dots<4?'pitchwarn':'',c.dots.toFixed(2)+word(' dots / module',' 点 / 模块')+(c.dots<4?' ↓':'')));
   b.append(box,fact);b.onclick=()=>{selected=c.idx;detail();};$('matrix').append(b);
  }
  detail();
 }
 function mark(b,i){
  const v=m.marks[i],caption={'.':'—',P:'✓ '+word('Pass','通过'),N:'× '+word('Fail','失败')};
  b.dataset.v=v;b.textContent=caption[v];
  b.setAttribute('aria-label',[m.cards[Math.floor(i/3)].label,[$('tests').rows[0].cells[i%3+1].textContent],v==='.'?word('Untested','未测'):caption[v]].join(' · '));
 }
 function table(){
  $('marks').replaceChildren();
  for(const c of m.cards){
   const tr=element('tr'),th=element('th','',c.label+' · '+c.width+' mm');th.scope='row';tr.append(th);
   for(let j=0;j<3;j++){
    const i=c.idx*3+j,b=element('button'),td=element('td');b.type='button';mark(b,i);
    b.onclick=()=>{
     if(dirty)return;
     m.marks=m.marks.slice(0,i)+({'.':'P',P:'N',N:'.'})[m.marks[i]]+m.marks.slice(i+1);
     mark(b,i);summary();
    };
    td.append(b);tr.append(td);
   }
   $('marks').append(tr);
  }
 }
 function reading(){
  const r=$('ruler');
  if(r.validity.badInput)throw Error('gauge');
  return r.value===''?null:Proof.gauge(r.value);
 }
 function summary(){
  say('tested',m.marks.replaceAll('.','').length+' / 18');
  let scale=null,err=false;
  try{scale=reading();}catch{err=true;}
  const r=Proof.result(m,scale??1),c=r.ok;
  $('ruler').setAttribute('aria-invalid',String(err));
  say('ratio',err?messages().gauge:scale===null?word('Optional · Assumes 100%','可不填，按 100% 估算'):word('Actual scale ','实测缩放 ')+(scale*100).toFixed(2)+'%');
  $('ratio').classList.toggle('warn',err||r.off);
  $('csv').disabled=err||dirty;
  let warn=true,tip;
  if(dirty)tip=messages().pending;
  else if(err)tip=messages().gauge;
  else if(r.off)tip=word('Scale differs by more than 1%. Reprint at actual size and repeat the scans.','缩放偏差超过 1%。请按实际尺寸重印，再重新扫码。');
  else if(m.input.sample)tip=word('Sample only. A print decision needs your own menu and phone tests.','当前是演示，换成真实菜单并实测后才能判断。');
  else if(!r.good.length){tip=word('Mark all three checks on at least one code as passed before choosing a size.','请实测三个位置，找到至少一个三项都通过的码。');warn=false;}
  else if(!c)tip=word('The passing codes fall below four dots per module. Try a larger size or a higher print resolution.','通过的尺寸每个模块不足四个打印点。请试更大尺寸或更高打印分辨率。');
  else if(scale===null)tip=word('Measure the 50 mm ruler to confirm the physical size.','请量一下纸上的 50 毫米标尺，确认实际尺寸。');
  else{
   tip=word('Smallest passing option at ≥4 dots per module: ','三项通过且每模块至少四个打印点的最小备选为 ')+c.label+' / '+c.grid.level+' · '+(c.width*scale).toFixed(2)+word(' mm measured. Retest with another phone.',' 毫米（按实测缩放折算）。请换手机复核。');
   warn=false;
  }
  say('verdict',tip);$('verdict').classList.toggle('warn',warn);
 }
 function lock(state){
  dirty=state;
  for(const id of [...out,'ruler','reset'])$(id).disabled=dirty;
  for(const b of document.querySelectorAll('#matrix button, #marks button'))b.disabled=dirty;
  $('matrix').hidden=dirty;$('details').hidden=dirty;
  document.querySelector('.readout').hidden=dirty;$('stamp').hidden=dirty;
  if(dirty)$('details').open=false;
 }
 function redraw(){
  document.documentElement.lang=zh?'zh-Hans':'en';
  document.title=word('Menu Scan Proof · Print a QR test sheet at three sizes','Menu Scan Proof · 菜单二维码试印单');
  for(const [e,en] of labels)e.textContent=zh?copy[e.dataset.i]:en;
  say('lang',word('简体中文','English'));
  say('payload',m.input.url);
  say('idn',m.input.idn?word('Internationalized domain. Check each part of the ASCII domain before printing.','含国际化域名，请逐段确认字符转换后的域名。'):word('Confirm that this URL can be shared with anyone.','请确认这个网址可以公开分享。'));
  say('domain',m.input.host);say('paperInfo',m.paper+'   ·   '+m.dpi+' DPI   ·   '+m.input.length+' B   ·   ID '+m.id);
  const match=m.input.length<=106&&m.input.host.length<=64;
  say('fit',dirty?'':m.input.sample?word('Enter a menu URL to compare the length limits.','输入菜单网址后可对比长度限制。'):!match?word('Your current URL exceeds the length limits of the batch product. Do not buy it for this URL.','当前链接超过批量工具的长度限制，请勿为这个链接购买。'):word('Length fits. Check the link in the free two-table version and physically test 46 mm / M before buying.','长度符合。购买前请先用免费双桌版验证链接并实测 46 毫米 M 级码。'));
  matrix();table();lock(dirty);banner();summary();
 }
 function ask(){
  return (m.marks===blank&&!$('ruler').value)||confirm(word('This clears all scan marks and the ruler value. Continue?','这会清空全部扫码记录和标尺读数。继续吗？'));
 }
 function resetErrors(){
  for(const id of inputs)$(id).removeAttribute('aria-invalid');
 }
 function invalidate(){
  resetErrors();issue='pending';lock(true);say('fit','');summary();banner();
 }
 function snapshot(){return inputs.map(id=>$(id).value);}
 function make(sample=false){
  resetErrors();
  const vals=sample?[Proof.example,'A4','300','24','34','46']:snapshot();
  const [raw,paper,dpi,...widths]=vals;
  let next;
  try{
   if(!/^\d{3,4}$/.test(dpi))throw Error('dpi');
   next=Proof.layout(raw,widths,Number(dpi),paper);
  }catch(e){
   issue=e.message;lock(true);
   let bad=({'order':'w1','size':widths.map((v,i)=>{try{Proof.dimension(v);}catch{return 'w'+(i+1);}}).find(Boolean),'dpi':'dpi','paper':'paper'})[issue]||'link';
   $(bad).setAttribute('aria-invalid','true');banner();summary();$(bad).focus();return;
  }
  const same=m&&m.input.url===next.input.url&&m.dpi===next.dpi&&m.paper===next.paper&&String(m.sizes)===String(next.sizes);
  if(m&&!same&&!ask())return;
  if(same)next.marks=m.marks;
  else{$('ruler').value='';selected=4;}
  if(sample)inputs.forEach((id,i)=>{$(id).value=vals[i];});
  m=next;issue='';dirty=false;redraw();$('details').open=m.input.translated||m.input.idn;
 }
 const file=(name,mime,value)=>{
  const url=URL.createObjectURL(new Blob([value],{type:mime})),a=element('a');
  a.href=url;a.download='menu-proof-'+m.id+'-'+name;a.hidden=true;
  document.body.append(a);
  try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 };
 function exportFile(kind){
  if(dirty)return;
  try{
   const c=m.cards[selected];
   if(kind==='svg')file(c.label+'-'+c.width+'mm.svg','image/svg+xml',Proof.svg(c));
   else if(kind==='csv'){
    const measured=reading();file('scans.csv','text/csv;charset=utf-8',Proof.csv(m,measured??1,measured!==null));
   }else file(m.paper+'-'+word('en','zh')+(kind==='report'?'-marked':'')+'.pdf','application/pdf',Press.pdf(papers,kind==='report'?m:{...m,marks:blank},zh));
   issue='';banner();
  }catch{issue='download';banner();}
 }
 for(const id of inputs){$(id).oninput=invalidate;$(id).onchange=invalidate;}
 for(const id of out)$(id).onclick=()=>exportFile(id);
 $('ruler').oninput=summary;
 $('make').onclick=()=>make(false);
 $('demo').onclick=()=>make(true);
 $('reset').onclick=()=>{if(ask()){m.marks=blank;$('ruler').value='';table();summary();}};
 $('licenses').onclick=()=>{$('terms').hidden=!$('terms').hidden;};
 say('terms',rights);
 $('lang').onclick=()=>{zh=!zh;try{history.replaceState(null,'',zh?'#zh':'#en');}catch{}redraw();};
 window.addEventListener('hashchange',()=>{if(/^#(en|zh)$/.test(location.hash)){zh=location.hash==='#zh';redraw();}});
 make(true);
})();
