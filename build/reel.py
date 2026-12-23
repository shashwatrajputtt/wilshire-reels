import sys, math, json, subprocess, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from multiprocessing import Pool

W, H, FPS = 1080, 1920, 30
NAVY=(11,31,75); NAVY2=(20,46,104); GOLD=(245,185,33); CREAM=(246,235,208)
RED=(214,40,40); GREEN=(46,158,91); INK=(18,22,40)
FB='/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
DUR=35.6
LEAD=0.25; SP=1.25

words=json.load(open('/tmp/claude-0/s/words.json'))
for w in words:
    w['s']=w['start']/SP+LEAD; w['e']=w['end']/SP+LEAD
# caption chunks
chunks=[];cur=[]
for w in words:
    cur.append(w)
    if len(cur)>=4 or w['text'][-1] in '।?,':
        chunks.append(cur);cur=[]
if cur: chunks.append(cur)

@functools.lru_cache(None)
def font(sz): return ImageFont.truetype(FB, sz)
def ease_out_back(x):
    c1=1.9; c3=c1+1; x=min(max(x,0),1)
    return 1+c3*(x-1)**3+c1*(x-1)**2
def clip(x): return min(max(x,0),1)

@functools.lru_cache(None)
def text_el(txt, sz, fill, stroke=0, sfill=None, pad=20):
    f=font(sz); d=ImageDraw.Draw(Image.new('RGBA',(10,10)))
    lines=txt.split('\n'); lh=int(sz*1.25)
    ws=[d.textbbox((0,0),l,font=f,stroke_width=stroke)[2] for l in lines]
    w=max(ws)+2*pad; h=lh*len(lines)+2*pad
    im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    for i,l in enumerate(lines):
        d.text((w//2,pad+lh*i+lh//2),l,font=f,fill=fill,anchor='mm',stroke_width=stroke,stroke_fill=sfill or fill)
    return im

@functools.lru_cache(None)
def card_el(txt, sz, bg, fg, padx=50, pady=30, border=None, bw=8):
    f=font(sz); d=ImageDraw.Draw(Image.new('RGBA',(10,10)))
    lines=txt.split('\n'); lh=int(sz*1.3)
    w=max(d.textbbox((0,0),l,font=f)[2] for l in lines)+2*padx; h=lh*len(lines)+2*pady
    m=24
    im=Image.new('RGBA',(w+2*m,h+2*m),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((m+10,m+12,m+w+10,m+h+12),fill=(0,0,0,90))
    d.rectangle((m,m,m+w,m+h),fill=bg, outline=border, width=bw if border else 0)
    for i,l in enumerate(lines):
        d.text((m+w//2,m+pady+lh*i+lh//2),l,font=f,fill=fg,anchor='mm')
    return im

def put(base, el, cx, cy, t, t0, scale=1.0, ang=0, dur=0.32, frm=2.4, hold_float=0):
    if t<t0: return 0
    p=clip((t-t0)/dur); s=ease_out_back(p)
    s=(frm+(1-frm)*s) if frm else s
    s*=scale
    a=int(255*clip((t-t0)/0.08))
    e=el
    if s!=1: e=e.resize((max(1,int(e.width*s)),max(1,int(e.height*s))),Image.BILINEAR)
    if ang or p<1:
        e=e.rotate(ang+(1-p)*(-12 if ang>=0 else 12),expand=True,resample=Image.BILINEAR)
    if hold_float: cy=cy+math.sin(t*3)*hold_float
    if a<255:
        al=e.getchannel('A').point(lambda v:v*a//255); e=e.copy(); e.putalpha(al)
    base.alpha_composite(e,(int(cx-e.width/2),int(cy-e.height/2)))
    return 1

# ---------- backgrounds
@functools.lru_cache(None)
def paper_bg():
    rng=np.random.RandomState(3)
    a=np.zeros((H,W,3),np.float32); a[:]=CREAM
    a+=rng.randn(H,W,1).astype(np.float32)*4
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
    d=ImageDraw.Draw(im)
    for y in range(120,H,60):  # faint newsprint lines
        d.line((60,y,W-60,y),fill=(200,188,160,110),width=3)
    for x in range(0,W,36):
        for y in range(0,H,36):
            r=3+ (x*7+y*3)%3
            d.ellipse((x-r,y-r,x+r,y+r),fill=(222,208,176,255))
    return im.convert('RGBA')
@functools.lru_cache(None)
def grid_bg():
    im=Image.new('RGBA',(W,H),NAVY); d=ImageDraw.Draw(im)
    for x in range(0,W,60): d.line((x,0,x,H),fill=(30,62,130,255),width=2)
    for y in range(0,H,60): d.line((0,y,W,y),fill=(30,62,130,255),width=2)
    return im
def burst_bg(t,c1=NAVY,c2=NAVY2,n=28):
    im=Image.new('RGBA',(W,H),c1); d=ImageDraw.Draw(im)
    cx,cy=W/2,H*0.42; R=2600; off=t*0.25
    for i in range(0,n,2):
        a0=2*math.pi*i/n+off; a1=2*math.pi*(i+1)/n+off
        d.polygon([(cx,cy),(cx+R*math.cos(a0),cy+R*math.sin(a0)),(cx+R*math.cos(a1),cy+R*math.sin(a1))],fill=c2)
    return im

# ---------- figures
def person(kind, s=1.0):
    im=Image.new('RGBA',(300,460),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.ellipse((90,330,210,372),fill=(0,0,0,70))
    body=(70,120,190) if kind=='p' else (240,240,235)
    d.rounded_rectangle((85,190,215,350),20,fill=body,outline=INK,width=6)
    d.ellipse((95,60,205,170),fill=(224,172,122),outline=INK,width=6)
    d.ellipse((125,105,137,117),fill=INK); d.ellipse((165,105,177,117),fill=INK)
    d.arc((125,125,175,160),20,160,fill=INK,width=5)
    if kind=='p':
        d.rectangle((88,40,212,72),fill=(60,60,70),outline=INK,width=5)
        d.rectangle((100,100,140,122),outline=INK,width=4); d.rectangle((162,100,202,122),outline=INK,width=4)
        d.rectangle((215,250,265,300),fill=CREAM,outline=INK,width=4)
    else:
        d.ellipse((85,30,215,95),fill=GOLD,outline=INK,width=6)
        d.rectangle((95,80,205,92),fill=GOLD)
    return im if s==1 else im.resize((int(300*s),int(460*s)),Image.BILINEAR)
def envelope():
    im=Image.new('RGBA',(360,260),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((10,30,350,240),fill=CREAM,outline=INK,width=8)
    d.line((10,30,180,150),fill=INK,width=8); d.line((350,30,180,150),fill=INK,width=8)
    return im
def station():
    im=Image.new('RGBA',(420,330),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(10,120),(210,20),(410,120)],fill=CREAM,outline=INK)
    d.line([(10,120),(210,20),(410,120),(10,120)],fill=INK,width=8)
    d.rectangle((40,120,380,310),fill=CREAM,outline=INK,width=8)
    d.rectangle((60,150,360,200),fill=GOLD,outline=INK,width=5)
    d.rectangle((175,215,245,310),fill=NAVY,outline=INK,width=5)
    for x in (70,290): d.rectangle((x,215,x+70,270),fill=(120,170,230),outline=INK,width=5)
    return im
def gavel():
    im=Image.new('RGBA',(420,360),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(150,40),(300,40),(340,120),(190,120)],fill=GOLD,outline=INK)
    d.line([(150,40),(300,40),(340,120),(190,120),(150,40)],fill=INK,width=8)
    d.line((250,130,120,290),fill=(150,100,60),width=34); d.line((250,130,120,290),fill=INK,width=4)
    d.rounded_rectangle((20,300,300,340),10,fill=(150,100,60),outline=INK,width=6)
    return im
def doc(lines=7):
    im=Image.new('RGBA',(300,390),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((10,10,290,380),fill=CREAM,outline=INK,width=7)
    for i in range(lines): d.line((40,60+i*45,260-(i%3)*35,60+i*45),fill=INK,width=6)
    return im
def magnifier():
    im=Image.new('RGBA',(300,300),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.line((190,190,270,270),fill=INK,width=30); d.ellipse((20,20,210,210),fill=(255,255,255,70),outline=GOLD,width=18)
    return im
def check_badge(sz=170):
    im=Image.new('RGBA',(sz,sz),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.ellipse((4,4,sz-4,sz-4),fill=GREEN,outline=CREAM,width=8)
    d.line((sz*.25,sz*.52,sz*.43,sz*.7,sz*.75,sz*.32),fill=CREAM,width=int(sz*.1),joint='curve')
    return im
def cross_badge(sz=170):
    im=Image.new('RGBA',(sz,sz),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.ellipse((4,4,sz-4,sz-4),fill=RED,outline=CREAM,width=8)
    d.line((sz*.3,sz*.3,sz*.7,sz*.7),fill=CREAM,width=int(sz*.1)); d.line((sz*.7,sz*.3,sz*.3,sz*.7),fill=CREAM,width=int(sz*.1))
    return im
def pen():
    im=Image.new('RGBA',(420,200),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(20,170),(60,110),(380,40),(400,80),(80,150)],fill=GOLD,outline=INK)
    d.line([(20,170),(60,110),(380,40),(400,80),(80,150),(20,170)],fill=INK,width=7)
    return im
def squiggle(w=520,h=140,col=NAVY):
    im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    pts=[(10+i*5, h/2+math.sin(i*0.33)*38*math.sin(i*0.05+0.5)) for i in range((w-20)//5)]
    d.line(pts,fill=col,width=9,joint='curve'); return im
def stamp(txt,sz,col,w=None):
    f=font(sz); d=ImageDraw.Draw(Image.new('RGBA',(10,10)))
    tw=d.textbbox((0,0),txt,font=f)[2]; pw=tw+90; ph=int(sz*1.5)
    im=Image.new('RGBA',(pw+20,ph+20),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((10,10,pw+10,ph+10),14,outline=col,width=12)
    d.rounded_rectangle((26,26,pw-6,ph-6),8,outline=col,width=4)
    d.text(((pw+20)//2,(ph+20)//2),txt,font=f,fill=col,anchor='mm')
    return im
def tape(w=260,h=60,ang=0):
    im=Image.new('RGBA',(w,h),(240,215,120,200)); return im.rotate(ang,expand=True)

# ---------- scenes: each returns (img, beats)
def S_part2(t):
    im=burst_bg(t);
    put(im,text_el("PART",250,GOLD,6,INK),540,620,t,0.25,ang=-4)
    put(im,text_el("2",760,CREAM,10,INK),540,1050,t,0.45,ang=3)
    put(im,card_el("कल से आगे…",80,GOLD,INK,border=INK),540,1480,t,0.85)
    return im
def S_story(t):
    im=paper_bg().copy()
    put(im,card_el("आरोप है कि…",110,NAVY,CREAM),540,330,t,1.37,ang=-3)
    put(im,person('p'),290,760,t,2.71); put(im,card_el("पटवारी + साथी\n(काल्पनिक नाम)",50,GOLD,INK),290,1080,t,2.85)
    put(im,person('k'),790,760,t,4.28); put(im,card_el("किसान की ज़मीन\n(काल्पनिक नाम)",50,NAVY,CREAM),790,1080,t,4.4)
    put(im,stamp("नकली समझौता",120,RED),540,1340,t,5.31,ang=-6,frm=3.2)
    return im
def S_money(t):
    im=grid_bg().copy()
    put(im,card_el("ज़मीन की कीमत",70,CREAM,NAVY),540,260,t,6.65)
    put(im,text_el("₹4 करोड़",250,GOLD,6,INK),540,520,t,6.75,ang=-3)
    put(im,card_el("काग़ज़ पर सिर्फ़…",80,NAVY2,CREAM,border=GOLD),540,880,t,7.96)
    put(im,text_el("₹1.01 करोड़",185,RED,6,CREAM),540,1180,t,9.0,ang=2,frm=3)
    return im
def S_q(t):
    im=burst_bg(t,NAVY,(28,58,128))
    k=clip((t-10.09)/2.2)
    put(im,text_el("?",1100,GOLD,10,INK),540,860,t,10.1,scale=1+0.25*k,frm=2.8)
    put(im,card_el("पुलिस तक पहुँचा कैसे?",84,CREAM,NAVY,border=GOLD),540,300,t,10.4,ang=-2)
    return im
def S_fir(t):
    im=paper_bg().copy()
    put(im,card_el("खबर के मुताबिक…",90,NAVY,CREAM),540,260,t,12.3,ang=2)
    put(im,envelope(),300,720,t,13.18,scale=1.0); put(im,card_el("शिकायत",84,GOLD,INK),300,980,t,13.3)
    put(im,station(),770,720,t,13.98); put(im,card_el("थाना तुकोगंज",70,NAVY,CREAM),770,980,t,14.1)
    put(im,stamp("केस दर्ज",190,NAVY),540,1250,t,14.87,ang=-7,frm=3.2)
    return im
def S_forge(t):
    im=grid_bg().copy()
    put(im,card_el("आरोप है",90,GOLD,INK),300,240,t,15.9,ang=-3)
    d=doc(); put(im,d,330,760,t,16.57,scale=1.3); put(im,card_el("स्टांप पेपर",80,CREAM,NAVY),330,1090,t,16.7)
    sp=Image.new('RGBA',(600,300),(0,0,0,0)); sp.alpha_composite(card_el("किसान के हस्ताक्षर:",50,CREAM,INK,padx=30),(0,0)); sp.alpha_composite(squiggle(),(30,120))
    put(im,sp,700,520,t,18.3,ang=-3)
    put(im,stamp("जाली दस्तख़त",110,RED),600,1290,t,18.49,ang=-6,frm=3)
    return im
def S_proof(t):
    im=burst_bg(t,NAVY,(24,52,118))
    put(im,text_el("आरोप",300,GOLD,6,INK),540,470,t,19.61,ang=-3)
    put(im,text_el("अभी साबित नहीं",140,CREAM,5,INK),540,780,t,20.2)
    put(im,gavel(),540,1180,t,21.53,scale=1.2,frm=3); put(im,card_el("फ़ैसला अदालत करेगी",70,GOLD,INK),540,1480,t,21.7)
    return im
def tipbadge(n): return card_el(f"सुरक्षा टिप {n}",62,GREEN,CREAM)
def S_tip1(t):
    im=grid_bg().copy()
    put(im,tipbadge(1),540,230,t,22.97)
    put(im,text_el("पढ़ नहीं सकते?",150,CREAM,5,INK),540,520,t,23.0)
    put(im,doc(),330,1010,t,24.5,scale=1.1)
    put(im,pen(),620,1010,t,25.49,scale=1.0,ang=-10)
    put(im,cross_badge(300),700,1030,t,25.9,frm=3)
    put(im,card_el("दस्तख़त / अंगूठा नहीं",78,GOLD,INK),540,1330,t,26.2)
    return im
def S_tip2(t):
    im=paper_bg().copy()
    put(im,tipbadge(2),540,230,t,27.29)
    put(im,doc(9),400,830,t,27.4,scale=1.5); put(im,magnifier(),640,980,t,27.9,scale=1.5,frm=3)
    put(im,check_badge(210),840,640,t,28.7,frm=3)
    put(im,card_el("ज़मीन का रिकॉर्ड\nसमय-समय पर चेक",76,NAVY,CREAM),540,1320,t,28.1)
    return im
def S_tip3(t):
    im=burst_bg(t)
    put(im,tipbadge(3),540,230,t,29.77)
    put(im,card_el("शिकायत\nलिखित में",96,GOLD,INK),540,620,t,29.9,ang=-2)
    put(im,card_el("कलेक्टर",84,CREAM,NAVY),300,1100,t,31.0)
    put(im,card_el("पुलिस",84,CREAM,NAVY),780,1100,t,31.7)
    put(im,text_el('→',160,GOLD,4,INK),540,1100,t,31.35); put(im,check_badge(190),540,1400,t,32.0,frm=3)
    return im
def S_end(t):
    im=burst_bg(t,NAVY,(18,42,98),n=20)
    put(im,text_el("WILSHIRE\nBUILDCON CO.",120,GOLD,4,INK),540,430,t,32.55)
    put(im,card_el("Buy. Sell. Rent. With Trust.",58,CREAM,NAVY),540,740,t,32.9)
    put(im,text_el("ज़मीन/प्रॉपर्टी का सवाल?",84,CREAM,3,INK),540,1000,t,33.3)
    put(im,card_el("WhatsApp +91 62612 27048",70,GREEN,CREAM),540,1210,t,33.6)
    put(im,card_el("Follow @wilshirebuildcon",64,GOLD,INK),540,1440,t,34.1)
    return im

SCENES=[(0,1.37,S_part2),(1.37,6.65,S_story),(6.65,10.09,S_money),(10.09,12.25,S_q),(12.25,15.85,S_fir),
        (15.85,19.61,S_forge),(19.61,22.97,S_proof),(22.97,27.29,S_tip1),(27.29,29.77,S_tip2),(29.77,32.5,S_tip3),(32.5,DUR,S_end)]
BEATS=[0.25,0.45,1.37,2.71,4.28,5.31,6.65,6.75,7.96,9.0,10.1,12.25,13.18,13.98,14.87,15.9,16.57,18.49,19.61,21.53,22.97,25.49,27.29,28.7,29.77,31.0,31.7,32.55,33.6]

def shot(t):
    for a,b,fn in SCENES:
        if a<=t<b: return a,fn
    return SCENES[-1][0],SCENES[-1][2]

def overlay(im,t,end):
    d=ImageDraw.Draw(im)
    # top label
    d.rectangle((0,0,W,62),fill=(6,16,44,235))
    d.text((W//2,31),"काल्पनिक नाम • असली मामले पर आधारित • आरोप अभी साबित नहीं",font=font(31),fill=CREAM,anchor='mm')
    d.rounded_rectangle((W-210,80,W-30,142),14,fill=GOLD); d.text((W-120,111),"PART 2/2",font=font(36),fill=INK,anchor='mm')
    # footer
    d.rectangle((0,H-92,W,H),fill=(6,16,44,235))
    d.text((W//2,H-46),"WILSHIRE BUILDCON CO. | INDORE",font=font(38),fill=GOLD,anchor='mm')
    if end: return
    # captions
    ch=None
    for c in chunks:
        if c[0]['s']-0.05<=t<=c[-1]['e']+0.25: ch=c; break
    if ch:
        f=font(76); sp=24
        ws=[d.textbbox((0,0),w['text'],font=f)[2] for w in ch]
        tot=sum(ws)+sp*(len(ws)-1)
        scale=1.0
        if tot>W-80: f=font(60); ws=[d.textbbox((0,0),w['text'],font=f)[2] for w in ch]; tot=sum(ws)+sp*(len(ws)-1)
        cy=1640
        d.rounded_rectangle((W//2-tot//2-36,cy-66,W//2+tot//2+36,cy+66),28,fill=(8,20,52,225),outline=GOLD,width=3)
        x=W//2-tot//2
        for w,wd in zip(ch,ws):
            on=w['s']-0.02<=t<=w['e']+0.12 or (t>w['e'] and w is ch[-1])
            col=GOLD if on else CREAM
            d.text((x+wd//2,cy),w['text'],font=f,fill=col,anchor='mm',stroke_width=2,stroke_fill=INK)
            x+=wd+sp

def frame(i):
    t=i/FPS
    a,fn=shot(t)
    im=fn(t).convert('RGBA')
    # camera punch
    k=0
    for b in BEATS:
        if 0<=t-b<0.5: k=max(k,math.exp(-(t-b)*9))
    z=1+0.07*k + 0.02*clip((t-a)/3)
    if z>1.001:
        cw,ch_=W/z,H/z; x0=(W-cw)/2; y0=(H-ch_)/2-20*k
        im=im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch_))).resize((W,H),Image.BILINEAR)
    # shake on beats
    sh=0
    for b in BEATS:
        if 0<=t-b<0.18: sh=max(sh,(0.18-(t-b))/0.18)
    if sh>0:
        dx=int(math.sin(t*90)*14*sh); dy=int(math.cos(t*70)*10*sh)
        im=ImageChops.offset(im,dx,dy)
    overlay(im,t,t>=32.5)
    return im.convert('RGB')

def work(i): return frame(i).tobytes()

if __name__=='__main__':
    out=sys.argv[1]
    n=int(DUR*FPS)
    if len(sys.argv)>2 and sys.argv[2]=='stills':
        for ts in sys.argv[3:]:
            frame(int(float(ts)*FPS)).save(f'/tmp/claude-0/s/still_{ts}.png')
        sys.exit()
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    with Pool(2) as p:
        for b in p.imap(work,range(n),chunksize=6): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
