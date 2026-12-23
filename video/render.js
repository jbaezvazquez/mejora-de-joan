// node render.js            → turno-noche.mp4
// node render.js 1.5 10 ... → solo capturas de esos segundos, en la carpeta $OUT
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process'),{pathToFileURL}=require('url');
const {chromium}=require('playwright');
const FPS=30,DUR=45,N=4,times=process.argv.slice(2).map(Number);
const tmp=process.env.OUT||fs.mkdtempSync(path.join(require('os').tmpdir(),'turno-'));
fs.mkdirSync(tmp,{recursive:true});
(async()=>{
  const b=await chromium.launch(),total=times.length||FPS*DUR;let next=0;
  await Promise.all(Array.from({length:Math.min(N,total)},async()=>{
    const pg=await b.newPage({viewport:{width:1080,height:1920}});
    pg.on('pageerror',e=>{console.error(e);process.exit(1)});
    await pg.goto(pathToFileURL(path.join(__dirname,'escena.html')).href);
    await pg.evaluate(()=>Promise.all([document.fonts.load('600 20px B'),document.fonts.load('800 20px B')]));
    for(let i;(i=next++)<total;){
      await pg.evaluate(t=>render(t),times.length?times[i]:i/FPS);
      await pg.screenshot({path:path.join(tmp,String(i).padStart(5,'0')+'.jpg'),type:'jpeg',quality:95});
    }}));
  await b.close();
  if(times.length)return console.log(tmp);
  execFileSync('ffmpeg',['-y','-v','error','-framerate',FPS,'-i',path.join(tmp,'%05d.jpg'),'-i',path.join(__dirname,'musica.wav'),'-t',DUR,'-c:v','libx264','-crf','19','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(__dirname,'turno-noche.mp4')],{stdio:'inherit'});
  fs.rmSync(tmp,{recursive:true});
})();
