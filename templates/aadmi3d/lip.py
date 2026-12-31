import numpy as np,subprocess,json
r=subprocess.run(['ffmpeg','-v','error','-i','vo.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(r,np.float32);n=int(len(x)/16000*30)+1;O=[];Wd=[]
for i in range(n):
    c=int(i/30*16000);s=x[max(0,c-320):c+400]
    if len(s)<200:O.append(0);Wd.append(0);continue
    e=np.sqrt((s**2).mean());S=abs(np.fft.rfft(s*np.hanning(len(s)),1024))**2;f=np.fft.rfftfreq(1024,1/16000)
    lo=S[(f>250)&(f<1100)].sum();mid=S[(f>1500)&(f<3200)].sum();hi=S[f>4000].sum();t=S.sum()+1e-9
    O.append(e*(1-.7*min(1,hi/t*2)));Wd.append(mid/(lo+mid+1e-9))
O=np.array(O);O=np.clip(O/np.percentile(O,92),0,1.15)**.75;O[O<.12]=0
k=np.array([.2,.6,.2]);O=np.convolve(O,k,'same');Wd=np.convolve(Wd,k,'same');Wd=np.clip(Wd/np.percentile(Wd,90),0,1)
json.dump({'o':[round(float(v),3) for v in O],'w':[round(float(v),3) for v in Wd]},open('lip.json','w'));print(n,O.mean())
