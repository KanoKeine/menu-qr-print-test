"""Independent raster and structure checks. Run at the project root after building."""
from pathlib import Path
import json, tempfile, subprocess, sys, math
import pypdfium2 as pdfium
from pypdf import PdfReader
from zxingcpp import read_barcodes, BarcodeFormat

layers=json.loads(Path('templates/paper.json').read_text(encoding='utf-8'))
def verify(folder):
    subprocess.run(['node','test/fixture.cjs',str(folder)],check=True)
    records=json.loads((folder/'sheets.json').read_text(encoding='utf-8'))
    decodes=0
    scanned=0
    for row in records:
        layer=layers[row['stock']+'-'+row['lang']]
        file=folder/(row['id']+'.pdf')
        reader=PdfReader(str(file),strict=True)
        assert len(reader.pages)==1
        page=reader.pages[0]
        assert len(page['/Contents'])==2
        assert '/Annots' not in page and '/OpenAction' not in reader.trailer['/Root']
        info=page.extract_text()
        assert row['sheet'] in info and '50 mm' in info and 'ECC' in info
        assert abs(float(page.mediabox.width)*25.4/72-layer['w'])<.001
        assert abs(float(page.mediabox.height)*25.4/72-layer['h'])<.001
        doc=pdfium.PdfDocument(str(file))
        pdf=doc[0]
        dpi=row['dpi']
        ratio=dpi/25.4
        bmp=pdf.render(scale=dpi/72)
        im=bmp.to_pil().convert('RGB')
        def box(x,y,w,h):
            return tuple(round(q*ratio) for q in (x,y,x+w,y+h))
        for i,((cx,cy,tx),(size,cells,label)) in enumerate(zip(layer['cells'],row['cards'])):
            decoded=read_barcodes(im.crop(box(cx-26,cy-26,52,52)),formats=BarcodeFormat.QRCode)
            assert len(decoded)==1 and decoded[0].text==row['url'],(row['id'],label,[k.text[:52] for k in decoded])
            assert decoded[0].ec_level==('Q' if i%2 else 'M')
            decodes+=1
            # Compare ink bounds against the four-module margin at the actual raster resolution.
            sub=im.crop(box(cx-size/2,cy-size/2,size,size)).convert('L').point(lambda p:255 if p<128 else 0)
            left,up,right,bottom=sub.getbbox()
            border=4*ratio*size/cells
            for v in [left,up,sub.width-right,sub.height-bottom]:
                assert abs(border-v)<=2.1,(row['id'],label,border,v)
            for j in range(3):
                val=row['marks'][i*3+j]
                mark=im.crop(box(tx+j*9.6+.45,cy+19.95,3.2,3.2))
                p=sum(1 for r,g,b in mark.get_flattened_data() if g-r>50)
                n=sum(1 for r,g,b in mark.get_flattened_data() if r-g>50)
                assert (p>6)==(val=='P') and (n>6)==(val=='N'),(row['id'],label,j,val,p,n)
                scanned+=1
        bmp.close()
        pdf.close()
        doc.close()
    print(len(records),'PDFs,',decodes,'codes with full payload and quiet zone,',scanned,'marks passed')
if len(sys.argv)==1:
    with tempfile.TemporaryDirectory() as folder:verify(Path(folder))
else:
    folder=Path(sys.argv[1])
    folder.mkdir(exist_ok=False)
    verify(folder)
