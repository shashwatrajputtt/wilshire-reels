import numpy as np,subprocess
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;D=22.2;N=int(D*sr);rg=np.random.default_rng(4);mus=np.zeros(N);fx=np.zeros(N);duckk=np.ones(N)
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
b=60/118;ro=[55,55,65.41,49];nb=int(D/b)
for i in range(nb):
    t=i*b
    if 1.36<=t<2.1: continue       # stop on RUKO
    if t>19.7: continue
    f=ro[(i//4)%4]; put(mus,kick(),t,.85); duckk[int(t*sr):int(t*sr)+int(.16*sr)]=.45
    if i%2:put(mus,clap(),t,.32)
    for k in(0,.5):put(mus,hat(),t+k*b+.25*b*0,.12+.1*(k>0))
    put(mus,bass(f,b*.45),t+b*.5,.32);put(mus,bass(f,b*.22),t+b*.75,.22)
    ch=[f*4,f*4*1.1892,f*4*1.4983,f*8]
    for k in range(4):put(mus,pl(ch[(i+k*3)%4]),t+k*b/4,.055)
for f in(110,130.8,164.8,220):put(mus,pl(f,2.2)*1,19.72,.22)
put(mus,kick(),19.72,1)
def whoosh(d=.35):t=T(d);n=rg.normal(size=len(t));e=np.sin(np.pi*t/d)**2;return (flt(n,[500,2500],'band')*e+flt(n,[2500,8000],'band')*e**3*.6)
def pop(f=520):t=T(.12);return np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*40))))*np.exp(-t*34)
def hit():t=T(.9);return np.sin(2*np.pi*(38*t+7*(1-np.exp(-t*18))))*np.exp(-t*4.5)+flt(rg.normal(size=len(t)),1800)*np.exp(-t*16)*.6
def ding():t=T(.8);return(np.sin(2*np.pi*1318*t)+.6*np.sin(2*np.pi*1976*t))*np.exp(-t*7)
def coin():t=T(.25);return(np.sin(2*np.pi*3100*t)+np.sin(2*np.pi*4370*t))*np.exp(-t*22)
def clank():t=T(.4);return sum(np.sin(2*np.pi*f*t) for f in(740,1130,1870,2650))*np.exp(-t*13)*.5+flt(rg.normal(size=len(t)),2500,'high')*np.exp(-t*30)
for t in(2.1,4.62,8.1,11.28,14.88,17.1,19.72):put(fx,whoosh(),t-.17,.5)
for t in(.3,6.5,10.5,14.95):put(fx,whoosh(.5),t-.05,.25)
for t in(1.4,3.74,10.24,13.9,16.14,18.14):put(fx,hit(),t,.55)
for t in(4.68,8.16,11.34,2.44,5.44,9.28,12.7,17.14,16.46):put(fx,pop(),t,.4)
for i in range(9):put(fx,coin(),3.32+.59+i*.05,.08);put(fx,pop(700+40*i),12.12+i*.07,.12)
put(fx,clank(),10.42,.28)
for t in(7.5,14.98+.1,15.11+.1,15.24+.1,19.36):put(fx,ding(),t,.16)
for i in range(4):put(fx,pop(1500),18.96+i*.09,.22)
raw=subprocess.run(['ffmpeg','-v','error','-i','vo.mp3','-af','highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32);vo=np.zeros(N);vo[:min(N,len(v))]=v[:N];vo/=abs(vo).max()
env=np.maximum(flt(abs(vo),6),0);env/=env.max();d=1-.5*np.clip(env*3,0,1)
mus/=abs(mus).max();m=vo*.9+mus*d*.3+fx*.42*(1-.25*np.clip(env*3,0,1))
m[-int(.4*sr):]*=np.linspace(1,0,int(.4*sr));m=np.tanh(m*1.1);w=np.stack([m,m],1)/abs(m).max()*.9
wavfile.write('mix.wav',sr,(w*32767).astype(np.int16))
