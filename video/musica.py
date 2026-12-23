# Música y efectos originales, sintetizados con numpy/scipy -> musica.wav
import numpy as np, os
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=45; N=SR*D; rng=np.random.default_rng(4)
mus=np.zeros(N); fx=np.zeros(N)
def add(b,t,x,g=1.):
    i=int(t*SR)
    if 0<=i<N: x=x[:N-i]; b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def filt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def pluck(m,d=.7):
    t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*14)*np.sin(4*np.pi*f*t)))*np.exp(-t*6)*np.minimum(1,t*400)
def pad(m,d):
    t=T(d); f=hz(m); x=sum(np.sin(2*np.pi*f*r*t+p)/h for r,p,h in[(1,0,1),(1.004,1,1),(2,2,4),(.997,3,1)]); return x*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
def bass(m,d=.45):
    t=T(d); f=hz(m); return np.tanh(1.6*np.sin(2*np.pi*f*t))*np.exp(-t*4)*np.minimum(1,t*200)*np.minimum(1,(d-t)*40)
def kick():
    t=T(.3); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))/3.2))*np.exp(-t*13)
def hat(): t=T(.06); return filt(rng.normal(size=len(t)),7500,'highpass')*np.exp(-t*70)
def clap(): t=T(.18); return filt(rng.normal(size=len(t)),[900,3800],'bandpass')*np.exp(-t*24)
B=.6; BAR=4*B  # 100 bpm
night=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]]
day=[[60,64,67,71],[55,59,62,67],[57,60,64,67],[53,57,60,64]]
for b in range(int(D/BAR)+1):
    t0=b*BAR
    if t0>=43: break
    dawn=t0>=31; ch=(day if dawn else night)[b%4]
    for m in ch: add(mus,t0,pad(m,BAR+.4),.03)
    beat=(8<=t0<27) or t0>=33
    seq=[0,2,1,3,2,3,1,2]
    for k in range(8):
        if t0>=3: add(mus,t0+k*B/2,pluck(ch[seq[k]]+12+(12 if dawn and k%4==3 else 0)),.10 if k%2 else .14)
    if beat:
        for k in range(4):
            add(mus,t0+k*B,kick(),.42)
            add(mus,t0+(k+.5)*B,hat(),.10)
            if k%2: add(mus,t0+k*B,clap(),.13)
        for k in(0,1.5,2.5): add(mus,t0+k*B,bass(ch[0]-12 if ch[0]>50 else ch[0]),.24)
for m in(48,60,64,67,72): add(mus,43.2,pluck(m,1.8),.16)
# efectos
def pop(f=620): t=T(.12); return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*38)
def whoosh(d): 
    n=int(d*SR); x=rng.normal(size=n); e=np.sin(np.linspace(0,np.pi,n))**2
    return (filt(x,[250,1400],'bandpass'))*e
def bell(m,d=1.1): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9))*np.exp(-t*4.5)
def buzz(): t=T(.28); return np.tanh(3*np.sin(2*np.pi*150*t))*np.exp(-t*9)
def click(): t=T(.025); return filt(rng.normal(size=len(t)),2200,'highpass')*np.exp(-t*190)
for i in range(12): add(fx,.25+i*.12,pop(420+i*45),.22)
add(fx,2.5,click(),.6)
for a,b in[(2.7,4.2),(8.4,9.4),(12.6,13.4),(16.1,16.9),(19.8,20.6),(22.9,23.7),(37.3,38.7)]: add(fx,a,whoosh(b-a),.22)
for i in range(1,6): add(fx,3.9+(6-i)*.3,pop(300+60*(6-i)),.25)
for i in range(3): add(fx,11.2+i*.22,pop(560+i*90),.28)
for i in range(5): add(fx,14.05+i*.32,pop(520+i*70),.28)
add(fx,17.9,buzz(),.12); add(fx,18.5,bell(79),.12)
for i in range(30): add(fx,20.75+i*.066+rng.uniform(-.01,.01),click(),rng.uniform(.2,.4))
add(fx,24.1,bell(84,.6),.10); add(fx,25.05,buzz(),.17); add(fx,26.6,bell(84),.12)
t=T(.2); add(fx,27.65,np.sin(2*np.pi*190*t)*np.exp(-t*25)+0,.4); add(fx,27.65,click(),.7)
add(fx,28.2,whoosh(2.5),.28)
for i,m in enumerate((72,76,79,84)): add(fx,30.7+i*.09,bell(m),.10)
for i in range(3): add(fx,33.85+i*.12,pop(480+i*80),.22)
add(fx,34.4,bell(79),.16); add(fx,35.0,bell(83),.16); add(fx,35.7,pop(420),.4)
for i in range(9): add(fx,35.97+i*.066,click(),.3)
for i in range(6): add(fx,41.4+i*.12,pop(440+i*70),.2)
ir=rng.normal(size=int(1.4*SR))*np.exp(-np.arange(int(1.4*SR))/SR*4.5); ir=filt(ir,3500,'lowpass'); ir/=np.sqrt((ir**2).sum())
dry=mus+fx; ir2=np.roll(ir,331)
wet=[fftconvolve(filt(dry,200,'highpass'),k)[:N]*.16 for k in(ir,ir2)]
x=np.stack([dry+w for w in wet],1); x=np.tanh(x/np.abs(x).max()*1.5); x*=.84/np.abs(x).max()
f=int(.7*SR); x[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'musica.wav'),SR,(x*32767).astype(np.int16))
