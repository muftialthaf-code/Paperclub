import re
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

FONT='Tahoma'
NAVY=RGBColor(0x1f,0x3a,0x5f);TERRA=RGBColor(0xbc,0x4d,0x3a);MUTED=RGBColor(0x5b,0x65,0x79);GOLD=RGBColor(0xe0,0xa4,0x58);WHITE=RGBColor(255,255,255)
d=Document()
sec=d.sections[0];sec.page_width=Mm(210);sec.page_height=Mm(297)
for a in('left_margin','right_margin'):setattr(sec,a,Mm(13))
sec.top_margin=Mm(10);sec.bottom_margin=Mm(10)
# RTL section + default font
sp=sec._sectPr;bidi=OxmlElement('w:bidi');sp.append(bidi)
st=d.styles['Normal'];st.font.name=FONT;st.font.size=Pt(10)
rpr=st.element.get_or_add_rPr();rf=rpr.find(qn('w:rFonts'))
for k in('w:ascii','w:hAnsi','w:cs','w:eastAsia'):rf.set(qn(k),FONT)
cs=OxmlElement('w:szCs');cs.set(qn('w:val'),'20');rpr.append(cs)

def shade(cell,hexcol):
    tcPr=cell._tc.get_or_add_tcPr();sh=OxmlElement('w:shd');sh.set(qn('w:val'),'clear');sh.set(qn('w:color'),'auto');sh.set(qn('w:fill'),hexcol);tcPr.append(sh)
def borders(cell,color='E3DDD0',sz='6',none=False):
    tcPr=cell._tc.get_or_add_tcPr();b=OxmlElement('w:tcBorders')
    for e in('top','left','bottom','right'):
        x=OxmlElement('w:'+e);x.set(qn('w:val'),'nil' if none else 'single');x.set(qn('w:sz'),sz);x.set(qn('w:color'),color);b.append(x)
    tcPr.append(b)
def margins(cell,mm=3):
    tcPr=cell._tc.get_or_add_tcPr();m=OxmlElement('w:tcMar')
    for e in('top','left','bottom','right'):
        x=OxmlElement('w:'+e);x.set(qn('w:w'),str(int(mm*56.7)));x.set(qn('w:type'),'dxa');m.append(x)
    tcPr.append(m)
def rtl_par(p,align='right'):
    pPr=p._p.get_or_add_pPr();b=OxmlElement('w:bidi');pPr.insert(0,b)
    p.alignment=WD_ALIGN_PARAGRAPH.RIGHT if align=='right' else WD_ALIGN_PARAGRAPH.CENTER
def run(p,text,size=10,bold=False,color=None,rtl=True):
    r=p.add_run(text);r.font.size=Pt(size);r.font.name=FONT;r.bold=bold
    rp=r._r.get_or_add_rPr();rf=OxmlElement('w:rFonts')
    for k in('w:ascii','w:hAnsi','w:cs'):rf.set(qn(k),FONT)
    rp.insert(0,rf)
    if rtl:rp.append(OxmlElement('w:rtl'))
    if bold:
        b=OxmlElement('w:bCs');rp.append(b)
    szc=OxmlElement('w:szCs');szc.set(qn('w:val'),str(int(size*2)));rp.append(szc)
    if color is not None:r.font.color.rgb=color
    return r
def para(container,text='',size=10,bold=False,color=None,after=3,before=0,align='right',spacing=1.25):
    p=container.add_paragraph();rtl_par(p,align);pf=p.paragraph_format;pf.space_after=Pt(after);pf.space_before=Pt(before);pf.line_spacing=spacing
    if text:run(p,text,size,bold,color)
    return p
def first(cell):
    # reuse the empty first paragraph
    p=cell.paragraphs[0];return p
def cellpar(cell,text,size=10,bold=False,color=None,after=3,align='right',isfirst=False,spacing=1.25):
    if isfirst:
        p=cell.paragraphs[0];rtl_par(p,align);p.paragraph_format.space_after=Pt(after);p.paragraph_format.line_spacing=spacing
        if text:run(p,text,size,bold,color)
        return p
    return para(cell,text,size,bold,color,after,align=align,spacing=spacing)
def table(rows,cols,widths_mm,gap=False):
    t=d.add_table(rows=rows,cols=cols);t.alignment=WD_TABLE_ALIGNMENT.RIGHT;t.autofit=False
    tblPr=t._tbl.tblPr;bv=OxmlElement('w:bidiVisual');tblPr.append(bv)
    lay=OxmlElement('w:tblLayout');lay.set(qn('w:type'),'fixed');tblPr.append(lay)
    for row in t.rows:
        for i,w in enumerate(widths_mm):row.cells[i].width=Mm(w)
    for gc,w in zip(t._tbl.tblGrid.findall(qn('w:gridCol')),widths_mm):gc.set(qn('w:w'),str(int(w*56.7)))
    return t
def spacer(pt=4):
    p=d.add_paragraph();p.paragraph_format.space_after=Pt(0);p.paragraph_format.space_before=Pt(0);p.paragraph_format.line_spacing=Pt(pt);return p
def img(cell,path,w_mm,first_par=True,align='center'):
    p=cell.paragraphs[0] if first_par else cell.add_paragraph();rtl_par(p,align);p.paragraph_format.space_after=Pt(2);p.add_run().add_picture(path,width=Mm(w_mm));return p
def mixed(p,parts,size=10,color=None):
    for txt,col in parts:run(p,txt,size,True if col else False,col or color)

W=184  # usable width mm
A='ar/'
# ---------- PAGE 1 ----------
t=table(1,2,[90,94])
c0,c1=t.rows[0].cells  # in bidi table: first cell is on the right
for c in(c0,c1):borders(c,none=True)
cellpar(c0,'Paperclub',16,True,NAVY,after=6,isfirst=True,align='right')
cellpar(c1,'للكافيهات والمطاعم',8,True,TERRA,after=6,isfirst=True,align='left')
# hero
t=table(1,2,[98,86])
r,l=t.rows[0].cells
for c in(r,l):borders(c,none=True)
cellpar(r,'ألعاب للطاولة',8,True,TERRA,after=4,isfirst=True)
p=cellpar(r,'',24,True,NAVY,after=8,spacing=1.2)
run(p,'خلّ كل طاولة عندها شي تسوّيه ',24,True,NAVY);run(p,'غير الجوال.',24,True,TERRA)
cellpar(r,'Paperclub موقع ألعاب يصير باسم كافيهك. الضيف يصوّر رمز QR ويدخل رمز اليوم، ويلعبون مع بعض بالعربي أو بالإنجليزي. ما يحتاجون ينزّلون تطبيق، ولا يفتحون حساب، وأنت ما تشتري أي جهاز.',11,False,MUTED,after=4,spacing=1.4)
img(l,A+'word/hero.png',80)
cellpar(l,'شاشات حقيقية من المنتج، بهوية كافيه تجريبي',7.5,False,MUTED,align='center',after=0)
spacer(11)
# facts
facts=[('٢٤+','لعبة للعايلة والربع والألغاز'),('عربي + EN','واجهة عربية كاملة من اليمين لليسار'),('٠','تطبيقات تنزّلها أو حسابات تفتحها'),('رمز واحد','لكل كافيه، على صفحة بهويتك')]
t=table(1,4,[46,46,46,46])
for c,(a,b) in zip(t.rows[0].cells,facts):
    borders(c);shade(c,'FFFFFF');margins(c,2.5)
    cellpar(c,a,14,True,NAVY,after=1,isfirst=True);cellpar(c,b,8,False,MUTED,after=0)
spacer(15)
para(d,'كيف يشتغل',15,True,NAVY,after=4)
n_map={'١':'1','٢':'2','٣':'3','٤':'4'}
steps=[('١','صوّروا رمز الطاولة','بطاقة مطبوعة على كل طاولة، باسم كافيهك وبلغتين. الضيف يصوّرها بكاميرا جواله.'),
('٢','أدخلوا رمز اليوم','الموظف يعطيهم رمز من ٦ أرقام يتغيّر كل ٢٤ ساعة. وعلامة NFC ورا الكاونتر تعرضه بلمسة وحدة، بدون لابتوب.'),
('٣','اختاروا لعبة','قائمة قصيرة بهويتك: ألعاب كل واحد على جواله، وألعاب سريعة بالسوالف، وألعاب ورق إذا وفّرتوا الأقلام.'),
('٤','العبوا مع بعض','الطاولة كلها تلعب وتضحك وتتناقش. ما فيه مؤقت يقطع عليهم قعدتهم، وقائمتك تطلع داخل الألعاب.')]
t=table(1,4,[46,46,46,46])
for c,(n,h,b) in zip(t.rows[0].cells,steps):
    borders(c);shade(c,'FFFFFF');margins(c,2.5)
    cellpar(c,n+'  '+h,10.5,True,NAVY,after=3,isfirst=True);cellpar(c,b,9,False,MUTED,after=4,spacing=1.35);img(c,A+'word/step'+n_map[n]+'.png',38,first_par=False)
spacer(15)
# example (dark)
t=table(1,2,[78,106])
r,l=t.rows[0].cells
for c in(r,l):shade(c,'1F3A5F');borders(c,'1F3A5F');margins(c,4)
cellpar(r,'مثال · تصويت الطاولة',8,True,GOLD,after=2,isfirst=True)
cellpar(r,'كل واحد يصوّت من جواله',13,True,WHITE,after=3)
cellpar(r,'واحد منهم يفتح الطاولة، والباقي ينضمون بتصوير الرمز اللي على شاشته. بعد عدّ تنازلي تنكشف الإجابات مع الأسماء. يناسب «تفضل وش» و«مين الأكثر» و«رأي جريء»، وحتى الاختيار بين صنفين من قائمتك.',9.4,False,RGBColor(0xcd,0xd6,0xe6),after=0,spacing=1.4)
img(l,A+'word/minis.png',86)
spacer(11)
p=para(d,'Paperclub للكافيهات   ·   صفحة ١ من ٢',7.5,False,MUTED,align='center',after=0)
d.add_page_break()
# ---------- PAGE 2 ----------
t=table(1,2,[90,94])
c0,c1=t.rows[0].cells
for c in(c0,c1):borders(c,none=True)
cellpar(c0,'Paperclub',16,True,NAVY,after=4,isfirst=True)
cellpar(c1,'وش يستفيد كافيهك',8,True,TERRA,after=4,isfirst=True,align='left')
p=para(d,'',19,True,NAVY,after=6,spacing=1.2)
run(p,'سبب يخلّيهم يقعدون أكثر، ',19,True,NAVY);run(p,'ويرجعون لك.',19,True,TERRA)
vals=[('⏳','يعبّي وقت الانتظار','الدقايق اللي قبل ما يوصل الأكل وبعده تصير جزء من الزيارة، بدل ما يمدّون إيدهم للجوال.'),
('☕','قائمتك داخل الألعاب','أطباقك ومشروباتك تطلع في أسئلة المسابقات و«وش تختار» والتحديات، وقريباً يقدر الضيف يقيّم أصنافك بدون ما يكشف اسمه.'),
('🎨','هويتك أنت','شعارك فوق، وألوان الصفحة تُختار تلقائياً من شعارك، واسمك على كل شاشة. ورمز واحد لكل الكافيه.'),
('👨‍👩‍👧','يناسب كل الطاولات','المستويات تتدرّج من تسخين إلى أعمق، فالعوايل اللي معهم عيال والربع الكبار كلهم يستمتعون.'),
('🏪','سهل التشغيل','شغّل الألعاب وأطفها، ورتّب التصنيفات، وحط عرض اليوم بنفسك. والسلاسل تضبطها مرة وحدة وكل فرع يرثها.'),
('📊','تشوف وش يستخدمون','تقارير لكل فرع تبيّن عدد المسحات والجلسات والألعاب، عشان تحكم من أرقامك أنت.')]
t=table(2,3,[61,61,62])
for i,(ic,h,b) in enumerate(vals):
    c=t.rows[i//3].cells[i%3];borders(c);shade(c,'FFFFFF');margins(c,3)
    cellpar(c,ic+'  '+h,10,True,NAVY,after=3,isfirst=True);cellpar(c,b,9.2,False,MUTED,after=0,spacing=1.35)
spacer(15)
# two boxes
t=table(1,2,[88,96])
r,l=t.rows[0].cells
borders(r);shade(r,'FFFFFF');margins(r,3.5)
for c in(l,):shade(c,'141720');borders(c,'141720');margins(c,3.5)
cellpar(r,'قريباً',8,True,TERRA,after=2,isfirst=True)
cellpar(r,'تقييم المنيو',13,True,NAVY,after=3)
cellpar(r,'الضيوف يقيّمون أطباقك ومشروباتك في لعبة سريعة وبدون أسماء. وتشوف وش اللي يعجبهم وش اللي يحتاج تحسين.',9.4,False,MUTED,after=4,spacing=1.4)
cellpar(r,'توضيحي',7,True,MUTED,after=2)
cellpar(r,'شاي كرك   ★★★★★',9,True,NAVY,after=2);cellpar(r,'كيكة التمر   ★★★★☆',9,True,NAVY,after=0)
cellpar(l,'الطاولة الطويلة',8,True,GOLD,after=2,isfirst=True)
cellpar(l,'لغز على جوال كل واحد',13,True,RGBColor(0xe9,0xb8,0x64),after=3)
cellpar(l,'«آخر طلب» لغز مدته ٤٠ دقيقة، يناسب من ٣ إلى ٦ من الربع. كل لاعب يصوّر رمزه الخاص وتطلع له بطاقته السرية، والأدلة توصل على جوال الكل، فما أحد يحتاج يمرّر جواله. بالإنجليزي والعربي النجدي.',9.4,False,RGBColor(0xc3,0xc0,0xb8),after=4,spacing=1.4)
img(l,A+'word/lo.png',76,first_par=False)
spacer(15)
# lists
t=table(1,2,[92,92])
a,b=t.rows[0].cells
for c in(a,b):borders(c,none=True);margins(c,1)
def bullets(c,title,items,isf=True):
    cellpar(c,title,14,True,NAVY,after=4,isfirst=True)
    for h,rest in items:
        p=cellpar(c,'',9,after=3,spacing=1.35);run(p,'●  ',7,False,TERRA)
        if h:run(p,h,9,True,RGBColor(0x1b,0x24,0x37))
        run(p,rest,9.4,False,MUTED)
bullets(a,'آمن وبسيط',[('بدون حسابات ولا بيانات شخصية',' للضيوف. اللعب مجهول.'),('رمز اليوم',' يحصر اللعب بالناس اللي فعلاً في الكافيه، ويتغيّر تلقائياً.'),('دخول الفريق بخطوة تحقق ثانية','، وأدوار (مالك ومدير وموظف) محصورة بفرعه.')])
bullets(b,'وش عليك',[('','ترسل لنا الشعار والاسم وأصناف قائمتك (اختياري).'),('','تطبع بطاقة الطاولة اللي نجهزها لك (A5 أو A4).'),('','تشارك رمز اليوم، أو تخلي علامة NFC ورا الكاونتر. بدون أجهزة ولا تركيب.')])
spacer(11)
# pilot
t=table(1,2,[108,76])
r,l=t.rows[0].cells
borders(r);shade(r,'F9F3E8');margins(r,4);shade(l,'1F3A5F');borders(l,'1F3A5F');margins(l,4)
cellpar(r,'وين وصلنا',8,True,TERRA,after=2,isfirst=True)
cellpar(r,'نبدأ بتجربة',14,True,NAVY,after=3)
cellpar(r,'Paperclub جديد، ونفضّل نثبت قيمته في كافيهك بدل ما نعطيك وعود. في التجربة تشوف لكل لعبة: كم لعبة انفتحت، وكم جولة انلعبت، وكم وحدة تركوها قبل نهاية الجولة الأولى. هذي أعداد ألعاب مو أشخاص، وما نحفظ أسماء ولا نقاط.',9.4,False,MUTED,after=4,spacing=1.4)
cellpar(r,'الأسعار نتفق عليها وجهاً لوجه. النصوص العربية قيد المراجعة من متحدثين أصليين. وما قسنا بعد أثر الألعاب على المبيعات أو مدة الجلسة، فما نعد بأي أرقام.',8,False,MUTED,after=0,spacing=1.4)
cellpar(l,'في اجتماعنا',8,True,GOLD,after=2,isfirst=True)
cellpar(l,'عرض سريع خلال دقيقتين',12,True,WHITE,after=3)
cellpar(l,'نصوّر الرمز وندخل رمز اليوم ونلعب جولة وحدة وقائمتك داخلها، على جوالك. جب لنا الشعار وكم صنف مفضّل، ونوريك كافيهك.',9.2,False,RGBColor(0xcd,0xd6,0xe6),after=0,spacing=1.4)
spacer(11)
para(d,'Paperclub للكافيهات   ·   صفحة ٢ من ٢',7.5,False,MUTED,align='center',after=0)
d.save('../Paperclub-for-Cafes-AR.docx')
