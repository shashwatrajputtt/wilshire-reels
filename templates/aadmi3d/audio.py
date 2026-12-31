import numpy as np,subprocess
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;D=35.0;N=int(D*sr);rg=np.random.default_rng(4);mus=np.zeros(N);fx=np.zeros(N);duckk=np.ones(N)
def put(b,x,t,g=1):
    i=int(t*sr);
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:b[i:i+n]+=x[:n]*g
T=lambda d:np.arange(int(d*sr))/sr
flt=lambda x,f,k='low',o=2:sosfilt(butter(o,np.array(f)/(sr/2),k,output='sos'),x)
def kick():t=T(.32);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*11)
def clap():t=T(.2);return flt(rg.normal(size=len(t)),[900,5500],'band')*np.exp(-t*24)
def hat():t=T(.05);return flt(rg.normal(size=len(t)),7500,'high')*np.exp(-t*80)
def pl(f,d=.35):t=T(d);return sum(np.sin(2*np.pi*f*k*t)/k**1.4 for k in(1,2,3,4))*np.exp(-t*9)
def bass(f,d):t=T(d);return np.tanh(2*np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t))*np.minimum(1,t*200)*np.exp(-t*3)
b=60/112
def mar(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*30))*np.exp(-t*10)
prog=[(57,[0,3,7,12]),(53,[0,4,7,12]),(48,[0,4,7,12]),(55,[0,4,7,11])];hz=lambda m:440*2**((m-69)/12)
pat=[0,2,1,3,2,1,3,2]
for i in range(int(D/b)):
    t=i*b
    if 3.55<=t<5.3 or 22.45<=t<23.8 or t>32.2: continue
    r,c=prog[(i//4)%4];put(mus,kick(),t,.8);duckk[int(t*sr):int(t*sr)+int(.14*sr)]=.5
    if i%2:put(mus,clap(),t,.3)
    for h in(0,.5):put(mus,hat(),t+h*b,.1+.08*(h>0))
    put(mus,bass(hz(r-12),b*.4),t,.26);put(mus,bass(hz(r-12+(7 if i%4==3 else 0)),b*.25),t+b*.5,.2)
    for h in range(4):put(mus,mar(hz(r+12+c[pat[(i*4+h)%8]])),t+h*b/4,.1 if h%2 else .15)
for m in(48,55,60,64,67,72):put(mus,mar(hz(m+12),2),32.42,.3)
def sting():t=T(1.5);return sum(np.sin(2*np.pi*f*t*(1-.02*t)) for f in(110,116.5,164.8,233))*np.exp(-t*2.2)*.5
put(fx,sting(),4.08,.55)
def whoosh(d=.35):t=T(d);n=rg.normal(size=len(t));e=np.sin(np.pi*t/d)**2;return (flt(n,[500,2500],'band')*e+flt(n,[2500,8000],'band')*e**3*.6)
def pop(f=520):t=T(.12);return np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*40))))*np.exp(-t*34)
def hit():t=T(.9);return np.sin(2*np.pi*(38*t+7*(1-np.exp(-t*18))))*np.exp(-t*4.5)+flt(rg.normal(size=len(t)),1800)*np.exp(-t*16)*.6
def ding():t=T(.8);return(np.sin(2*np.pi*1318*t)+.6*np.sin(2*np.pi*1976*t))*np.exp(-t*7)
def coin():t=T(.25);return(np.sin(2*np.pi*3100*t)+np.sin(2*np.pi*4370*t))*np.exp(-t*22)
def clank():t=T(.4);return sum(np.sin(2*np.pi*f*t) for f in(740,1130,1870,2650))*np.exp(-t*13)*.5+flt(rg.normal(size=len(t)),2500,'high')*np.exp(-t*30)
for t in(3.7,5.36,6.55,9.62,10.72,13.44,16.5,20.04,23.86,26.12,29.24,32.4):put(fx,whoosh(),t-.17,.45)
for t in(2.86,4.08,4.4,7.56,15.0,17.42,22.62,24.9):put(fx,hit(),t,.55)
for t in(1.24,5.44,6.64,9.64,11.04,14.08,14.96,18.92,21.36,24.48,25.12,26.16,29.68,30.52,31.24,31.84):put(fx,pop(),t,.42)
for i in range(25):put(fx,pop(600+22*i),7.52+i*.035+.1,.09)
for i in range(22):put(fx,pop(900),17.4+i*.035,.07);put(fx,pop(420+15*i),16.55+i*.04,.08)
put(fx,flt(rg.normal(size=int(.35*sr)),1800,'high')*np.linspace(1,0,int(.35*sr)),22.84,.3)
for t in(1.34,28.46,31.26,31.86,32.75):put(fx,ding(),t,.17)
put(fx,clank(),15.27,.3)
for i in range(6):put(fx,coin(),21.42+i*.08,.08)
raw=subprocess.run(['ffmpeg','-v','error','-i','vo.mp3','-af','highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32);vo=np.zeros(N);vo[:min(N,len(v))]=v[:N];vo/=abs(vo).max()
env=np.maximum(flt(abs(vo),6),0);env/=env.max();d=1-.5*np.clip(env*3,0,1)
mus/=abs(mus).max();m=vo*.9+mus*d*.3+fx*.42*(1-.25*np.clip(env*3,0,1))
m[-int(.4*sr):]*=np.linspace(1,0,int(.4*sr));m=np.tanh(m*1.1);w=np.stack([m,m],1)/abs(m).max()*.9
wavfile.write('mix.wav',sr,(w*32767).astype(np.int16))
