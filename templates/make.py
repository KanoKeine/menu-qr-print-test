"""Build four static press layers. Runtime content is added offline on the user's device."""
import base64, sys, io, json, re, hashlib
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pypdf import PdfReader
from fontTools.ttLib import TTFont as Font
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

font=Path(sys.argv[1])
if hashlib.sha256(font.read_bytes()).hexdigest()!='a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da':
    raise ValueError('Pass the specified Noto Sans SC variable TTF')
tx=''.join(set(Path(__file__).read_text(encoding='utf-8')))+''.join(chr(j) for j in range(32,127))
ff=Font(font,recalcTimestamp=False)
remover=subset.Subsetter()
remover.populate(text=tx)
remover.subset(ff)
ff=instantiateVariableFont(ff,{'wght':540},inplace=True)
buf=io.BytesIO()
ff.save(buf)
buf.seek(0)
pdfmetrics.registerFont(TTFont('SansSC',buf))
mm=72/25.4
ink='#112F2F'
teal='#007065'
mid='#385351'
sub='#56706D'
sand='#FAEFE0'
line='#A0B5AC'
punch='#BD4526'
white='#FFFFFF'

def layer(w,h,zh=False):
    data=io.BytesIO()
    c=canvas.Canvas(data,pagesize=(w*mm,h*mm),pageCompression=1,invariant=1)
    c.setTitle('Menu Scan Proof | Print at actual size')
    c.setAuthor('Kanokeine Tools')
    c.setCreator('Menu Scan Proof 1.0')
    def txt(x,y,t,size,f='Helvetica',color=ink,align='left',maxwidth=300):
        if any(ord(g)>127 for g in t):f='SansSC'
        sl=pdfmetrics.stringWidth(t,f,size)/mm
        assert sl<maxwidth,(t,sl,maxwidth)
        c.setFont(f,size)
        c.setFillColor(HexColor(color))
        {'left':c.drawString,'right':c.drawRightString,'center':c.drawCentredString}[align](x*mm,(h-y)*mm,t)
    def rect(x,y,a,b,col):
        c.setFillColor(HexColor(col))
        c.rect(x*mm,(h-y-b)*mm,a*mm,b*mm,stroke=0,fill=1)
    def rule(x,y,xx,yy,color=ink,width=.25):
        c.setLineWidth(width*mm)
        c.setStrokeColor(HexColor(color))
        c.line(x*mm,(h-y)*mm,xx*mm,(h-yy)*mm)
    def lang(en,cn):return cn if zh else en
    def frameicon(x,y):
        for dx,dy in ((0,0),(3.5,0),(0,3.5)):
            rect(x+dx,y+dy,2.8,2.8,teal)
            rect(x+dx+.7,y+dy+.7,1.4,1.4,white)
        rect(x+3.5,y+3.5,1.4,1.4,punch)
        rect(x+4.9,y+4.9,1.4,1.4,punch)
    frameicon(13,11.7)
    txt(22.5,16.4,'KANOKEINE   /   PRINT LAB',9,'Helvetica-Bold',teal)
    txt(w-13,16.4,('A4' if w==210 else 'US LETTER')+'    /    1 : 1     /    01',9,'Helvetica-Bold',ink,'right')
    txt(13,29.1,lang('Menu scan proof','菜单二维码试印表'),23,'Helvetica-Bold',ink,maxwidth=114)
    txt(13,37.2,lang('Print at 100%. Cut along the dotted lines and cover the other codes before scanning.',
                     '请按原始尺寸打印，关闭适合页面。沿虚线剪开或遮住其余码，逐个测试。'),9.3,color=mid,maxwidth=w-33)
    rule(13,41,w-13,41,ink,.45)
    # Header row is filled by the application with domain, sample flag, ID and DPI.
    top=53
    foot=43.5
    row=(h-top-foot)/3
    col=(w-26)/2
    c.setDash(1.8*mm,1.3*mm)
    for i in range(4):rule(13,top+row*i,w-13,top+row*i,line,.26)
    for i in range(3):rule(13+i*col,top,13+i*col,top+3*row,line,.26)
    c.setDash()
    cells=[]
    for i in range(3):
        for j in range(2):
            x=13+j*col
            yc=top+row*(i+.5)
            tx=x+57
            for dx,dy in [(-1,-1),(1,-1),(-1,1),(1,1)]:
                cx=x+29+dx*26.5
                cy=yc+dy*26.5
                rule(cx,cy,cx-dx*2.2,cy,line,.22)
                rule(cx,cy,cx,cy-dy*2.2,line,.22)
            rect(tx,yc-24,9.8,6.7,teal if j==0 else punch)
            txt(tx+4.9,yc-19.4,('B' if j else 'A')+str(i+1),9.4,'Helvetica-Bold',white,'center')
            txt(tx+12.3,yc-19.45,('ECC  Q' if j else 'ECC  M'),9,'Helvetica-Bold',ink)
            txt(tx,yc-4,lang('incl. clear border','含四格留白'),8.2,color=mid)
            txt(tx,yc+10.5,lang('dots per module','每格打印点数'),8.2,color=mid)
            for b in range(3):
                x1=tx+b*9.6
                txt(x1+1.9,yc+17.8,str(b+1),8,'Helvetica-Bold',teal,'center')
                c.setLineWidth(.25*mm);c.setStrokeColor(HexColor(sub))
                c.rect(x1*mm,(h-yc-23.6)*mm,4.1*mm,4.1*mm,stroke=1,fill=0)
            cells.append([x+29,yc,tx])
    y=h-foot
    txt(13,y+8.7,lang('1   Close up','1   近距离'),10,'Helvetica-Bold',teal,maxwidth=46)
    txt(65,y+8.7,lang('2   From the seat','2   坐在桌前'),10,'Helvetica-Bold',teal,maxwidth=54)
    txt(124,y+8.7,lang('3   Tilted under light','3   灯光下斜扫'),10,'Helvetica-Bold',teal,maxwidth=70)
    txt(13,y+15.0,lang('Mark each test. A pass means the correct menu opened. Try another phone before a full print run.',
                      '逐项记录。只有打开正确菜单才算通过。正式印刷前换一部手机，在实际桌面上再测一次。'),9.1,color=mid,maxwidth=w-26)
    rule(13,y+20.3,w-13,y+20.3,line)
    s=w-63
    rule(s,y+30,s+50,y+30,ink,.35)
    for i in range(51):
        v=3.7 if i%10==0 else 2.5 if i%5==0 else 1.3
        rule(s+i,y+30,s+i,y+30-v,ink,.2)
    txt(s+25,y+35.3,'50 mm',9,'Helvetica-Bold',ink,'center')
    txt(13,y+28.2,lang('Check the scale first','先量右侧标尺'),11,'Helvetica-Bold',ink)
    txt(13,y+34.1,lang('Measure between the end ticks. If it is off, reprint at actual size.',
                        '测量两端刻线的间距，若不足或超过 50 毫米，请按原始尺寸重印。'),8.8,color=mid,maxwidth=s-17)
    c.showPage();c.save()
    raw=data.getvalue()
    reader=PdfReader(io.BytesIO(raw),strict=True)
    page=reader.pages[0];pid=page.indirect_reference.idnum
    root=reader.trailer.raw_get('/Root').idnum
    obj=re.search(rb'(?m)^'+str(pid).encode()+rb' 0 obj\s*([\s\S]*?)\s*endobj',raw)[1]
    assert re.search(rb'/Contents \d+ 0 R',obj)
    refs={str(o.get_object()['/BaseFont']):str(k) for k,o in page['/Resources']['/Font'].items()}
    return dict(w=w,h=h,cells=cells,base=base64.b64encode(raw).decode(),page=pid,root=root,
                prev=int(raw.split(b'startxref')[-1].strip().splitlines()[0]),size=reader.trailer['/Size'],
                fonts=[refs['/Helvetica'],refs['/Helvetica-Bold']],desc=obj.decode('ascii'))
layers={}
for w,h,k in ((210,297,'A4'),(215.9,279.4,'Letter')):
    for z in (False,True):layers[k+('-zh' if z else '-en')]=layer(w,h,z)
Path('templates/paper.json').write_text(json.dumps(layers,separators=(',',':')),encoding='utf8')
print('Press layers built',len(layers),len(json.dumps(layers)))
