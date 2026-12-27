import numpy as np, wave
import json
SR=44100; BPM=128
_ln=json.load(open('data/lines.json')); DUR=_ln['duration']
_w=json.load(open('data/words.json')); _tw=[w['s'] for w in _w if w['line']==6 and w['w'].startswith('झूठ')][0]; B=60/BPM
rng=np.random.RandomState(1)
n=int(SR*DUR); m=np.zeros(n,np.float32)
def add(t,x,g=1.0):
    i=int(t*SR); 
    if i>=n: return
    x=x[:n-i]; m[i:i+len(x)]+=x*g
def kick():
    t=np.arange(int(.28*SR))/SR; f=140*np.exp(-t*22)+45
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)).astype(np.float32)
def hat(): 
    t=np.arange(int(.05*SR))/SR; return (rng.randn(len(t))*np.exp(-t*90)*.35).astype(np.float32)
def clap():
    t=np.arange(int(.18*SR))/SR; return (rng.randn(len(t))*np.exp(-t*28)*.5).astype(np.float32)
def dhol():
    t=np.arange(int(.22*SR))/SR; f=190*np.exp(-t*14)+90
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)*.6+rng.randn(len(t))*np.exp(-t*60)*.15).astype(np.float32)
def bass(fr,l):
    t=np.arange(int(l*SR))/SR; x=np.sign(np.sin(2*np.pi*fr*t))*.25+np.sin(2*np.pi*fr*t)*.5
    return (x*np.exp(-t*3)*np.minimum(1,t*200)).astype(np.float32)
def stab(fr,l=.25):
    t=np.arange(int(l*SR))/SR; x=sum(np.sign(np.sin(2*np.pi*fr*k*t)) for k in (1,1.5,2))*.08
    return (x*np.exp(-t*9)).astype(np.float32)
def whoosh(l=.5):
    t=np.arange(int(l*SR))/SR; return (rng.randn(len(t))*(t/l)**2*np.exp(-t*2)*.5).astype(np.float32)
def impact():
    t=np.arange(int(1.0*SR))/SR; f=90*np.exp(-t*6)+30
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.5)*1.1+rng.randn(len(t))*np.exp(-t*18)*.3).astype(np.float32)
DROP0,DROP1=_tw-0.95,_tw-0.15
roots=[55,55,65.4,49]  # A1 A1 C2 G1
beats=int(DUR/B)
for b in range(beats):
    t=b*B
    if DROP0<=t<DROP1 or t>=32.6+B*3 and False: continue
    k=kick(); add(t,k,.9)
    add(t+B/2,hat(),1)
    if b%2==1: add(t,clap(),.8)
    if b%4 in (1,3): add(t+B*.75,dhol(),.8)
    bar=(b//4)%4; add(t+B/2,bass(roots[bar]*2,B*.45),.7)
    add(t+B*0.75,bass(roots[bar]*2,B*.2),.5)
    if b%4==0: add(t,stab(roots[bar]*8),.8)
    if b%4==2: add(t+B*.5,stab(roots[bar]*12),.6)
# drop: riser then impact
add(DROP0,whoosh(0.75),1.2); add(DROP1,impact(),1.0); add(DROP1,kick(),1.0)
for h in [l['start'] for l in _ln['lines']]:
    add(h-0.12,whoosh(.2),.5); add(h,kick(),.5)
# fade tail
f=np.minimum(1,(DUR-np.arange(n)/SR)/1.5); m*=f
m=np.tanh(m*1.1)*0.9
w=wave.open('audio/music.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype(np.int16).tobytes()); w.close()
