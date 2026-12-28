// node build.js            -> genera los tres MP4
// node build.js check DIR  -> solo hojas de fotogramas para revisar
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const names={cansado:'1-estas-cansado',casi:'2-hoy-casi-no-vengo',vuelve:'3-volvio'},root=[41.2,49,43.65],SR=44100;
function wav(v,f,file){const N=v.dur*SR|0,a=new Float32Array(N);let seed=7;const noise=()=>(seed=(seed*16807)%2147483647)/1073741823.5-1;
 const add=(at,len,fn)=>{const s=at*SR|0;for(let i=0;i<len*SR&&s+i<N;i++)if(s+i>=0)a[s+i]+=fn(i/SR)};
 const kick=(at,g)=>add(at,.5,t=>g*Math.sin(2*Math.PI*(48*t+5*(1-Math.exp(-t*28))))*Math.exp(-t*8));
 const notes=[1,1.5,2,2.378,3];notes.forEach((m,j)=>add(0,v.dur,t=>{const open=.25+.75*Math.min(1,t/v.end),w=2*Math.PI*f*m*t;return .055*(j<3?1:open)*(Math.sin(w)+.5*Math.sin(w*2.003)+.25*open*Math.sin(w*3.997))*(.8+.2*Math.sin(t*(.6+j*.17)))}));
 for(let t=0;t<v.end-.6;t+=1){kick(t,.38);kick(t+.24,.22)}
 for(let t=v.end*.5;t<v.end-.6;t+=.25)add(t,.06,x=>.05*noise()*Math.exp(-x*70));
 for(const e of v.ev){kick(e,.4);for(const h of[523,1187,1873,2710])add(e,.7,t=>.028*Math.sin(2*Math.PI*h*t)*Math.exp(-t*9))}
 add(v.end-1.6,1.6,t=>.13*noise()*(t/1.6)**3);kick(v.end,.95);add(v.end,1.2,t=>.2*noise()*Math.exp(-t*7));
 [2,3,4,4.757,6].forEach(m=>add(v.end,v.dur-v.end,t=>.05*Math.sin(2*Math.PI*f*m*t)*Math.min(1,t*20)*Math.exp(-t*.5)));
 const b=Buffer.alloc(44+N*2);b.write('RIFF');b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
 for(let i=0;i<N;i++){const e=Math.min(1,(N-i)/(SR*.4));b.writeInt16LE(Math.tanh(a[i]*1.3)*e*30000|0,44+i*2)}fs.writeFileSync(file,b)}
(async()=>{const br=await chromium.launch(),pg=await br.newPage();await pg.goto('file://'+path.join(__dirname,'scene.html'));
 await pg.evaluate(()=>Promise.all(['600','700','800'].map(w=>document.fonts.load(w+' 40px Inter'))));
 const V=await pg.evaluate(()=>Object.fromEntries(Object.entries(V).map(([k,v])=>[k,{dur:v.dur,ev:v.ev,end:v.end}])));
 const shot=async(n,t)=>Buffer.from((await pg.evaluate(([n,t])=>{draw(n,t);return cv.toDataURL('image/jpeg',.94)},[n,t])).split(',')[1],'base64');
 let i=0;for(const n in V){const v=V[n],f=root[i++];
  if(process.argv[2]=='check'){for(let j=0;j<8;j++)fs.writeFileSync(path.join(process.argv[3],`${n}${j}.jpg`),await shot(n,(j+.55)*v.dur/8));continue}
  const w=path.join(os.tmpdir(),n+'.wav');wav(v,f,w);
  const p=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',w,'-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',path.join(__dirname,names[n]+'.mp4')],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((a,b)=>p.on('close',c=>c?b(Error('ffmpeg '+c)):a()));
  for(let j=0;j<v.dur*30;j++)if(!p.stdin.write(await shot(n,j/30)))await new Promise(r=>p.stdin.once('drain',r));
  p.stdin.end();await done;fs.unlinkSync(w);console.log(names[n])}
 await br.close()})().catch(e=>{console.error(e);process.exit(1)});
