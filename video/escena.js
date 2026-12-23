// Todo el vídeo es una función del tiempo: render(t) dibuja el fotograma del segundo t.
const MARCA = 'Turno Noche';
const DUR = 45;
// [inicio, fin, texto]  *palabra* = resaltada
const CAPS = [
  [0.15, 2.9, 'Te acuestas con *doce* pendientes.'],
  [3.2, 5.9, 'Y el edificio sigue *trabajando.*'],
  [6.1, 9.0, 'En cada piso, un agente de IA con *una tarea.*'],
  [9.3, 12.7, 'Recepción ordena los reportes por *urgencia.*'],
  [13.0, 16.2, 'Calendario arma el *preventivo* de la semana.'],
  [16.5, 19.9, 'Almacén ve lo que *falta* y prepara el pedido.'],
  [20.2, 23.0, 'Bitácora *redacta* el informe.'],
  [23.3, 27.3, 'Inspección lo revisa y *devuelve* lo que no cuadra.'],
  [27.6, 30.7, 'Nada se compra ni se envía *sin tu permiso.*'],
  [31.0, 33.6, 'Por la mañana, solo *tres decisiones.*'],
  [33.9, 37.6, 'Apruebas. Apruebas. Y esta la *cambias.*'],
  [37.9, 41.0, 'Tú diriges. Ellos hacen el *turno de noche.*'],
  [42.0, 45.1, '¿Qué tarea le darías *al primero?*'],
];
const C = {ink:'#0E1130',night:'#12163A',wall:'#2A3170',wall2:'#343D86',slab:'#1B2050',yel:'#FFD25E',cor:'#FF7A59',mint:'#6FE0C0',vio:'#9C8CFF',sky:'#6CB8FF',cream:'#FFF4E0',skin:'#C98A62',hair:'#2B1C1A'};
const FH = 760;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const p=(t,a,d)=>cl((t-a)/d);
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
const mix=(a,b,k)=>a+(b-a)*k;
const hex=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=f(a),y=f(b);return'rgb('+x.map((v,i)=>Math.round(mix(v,y[i],k))).join()+')'};
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const O=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const L=(d,s,w,e='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const P=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const T=(x,y,s,txt,f=C.ink,a='start',e='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" ${e}>${txt}</text>`;
const G=(x,y,inner,s=1,r=0,o=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${inner}</g>`;
const check=(x,y,s,c)=>L(`M${x-s} ${y} l${s*.7} ${s*.7} l${s*1.3} ${-s*1.4}`,c,s*.55);

// Cámara: [segundo, centro y, zoom]
const fy=i=>i*FH+FH/2;
const CAM=[[0,fy(0)+20,1.06],[2.7,fy(0)+20,1],[4.2,1750,.265],[8.4,1750,.275],[9.4,fy(1),1],[12.6,fy(1),1.04],[13.4,fy(2),1],[16.1,fy(2),1.04],[16.9,fy(3),1],[19.8,fy(3),1.04],[20.6,fy(4),1],[22.9,fy(4),1.04],[23.7,fy(5),1],[27.2,fy(5),1.04],[28.0,fy(5),1.02],[30.7,fy(0),1],[37.3,fy(0),1.03],[38.7,1750,.265],[45,1750,.28]];
function cam(t){let i=0;while(i<CAM.length-2&&t>=CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1],k=io(p(t,a[0],b[0]-a[0]));return[mix(a[1],b[1],k),Math.exp(mix(Math.log(a[2]),Math.log(b[2]),k))]}

function robot(kind,col,t,arm=0){ // origen: pies
  const b=Math.sin(t*5)*5, bl=(t%2.7)<.12?.1:1, w=Math.sin(t*9)*arm;
  let s=`<ellipse cx="0" cy="4" rx="105" ry="13" fill="${C.ink}" opacity=".35"/>`;
  s+=R(-52,-46,32,46,C.ink,10)+R(20,-46,32,46,C.ink,10);
  s+=L(`M-72 ${-160+b} q-52 30 -40 ${74+w*.4}`,col,28)+L(`M72 ${-160+b} q60 ${-6-w} 84 ${-46-w}`,col,28)+O(156,-206+b-w,21,C.cream);
  s+=R(-84,-206+b,168,172,col,46)+R(-46,-162+b,92,66,C.ink,18,'opacity=".22"');
  const eye=(x,y,r=13)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.35*bl}" fill="${C.ink}"/>`;
  let h='';
  if(kind=='rec'){h=P('M-96 0 a96 96 0 0 1 192 0 z',C.cream)+R(-112,-6,224,28,col,14)+O(0,-104,15,col)+eye(-34,-40)+eye(34,-40)}
  if(kind=='cal'){h=R(-94,-124,188,146,C.cream,22)+P('M-94 -84 v-18 a22 22 0 0 1 22 -22 h144 a22 22 0 0 1 22 22 v18 z',col)+R(-56,-146,17,46,C.ink,8)+R(39,-146,17,46,C.ink,8)+eye(-34,-38)+eye(34,-38)}
  if(kind=='alm'){h=R(-92,-108,184,130,'#E2A86B',10)+P('M-92 -108 l-36 -44 h92 l36 44 z','#C98B4E')+P('M92 -108 l36 -44 h-92 l-36 44 z','#F0BE85')+eye(-34,-42)+eye(34,-42)}
  if(kind=='bit'){h=P('M-62 -96 v-88 h96 l28 28 v60 z','#fff')+R(-34,-156,60,9,C.vio,4)+R(-34,-134,74,9,C.vio,4)+R(-104,-104,208,126,C.cream,40)+eye(-34,-42)+eye(34,-42)}
  if(kind=='ins'){h=O(0,-52,86,C.cream)+O(0,-52,60,col)+O(0,-52,46,C.ink)+O(Math.sin(t*2)*15,-52,23,C.yel)+O(-14+Math.sin(t*2)*15,-66,9,'#fff')}
  else h+=L('M-14 -12 q14 12 28 0',C.ink,7);
  return s+G(0,-216+b*1.4,h,1,Math.sin(t*2.3)*3);
}
const panel=(x,y,w,h,title,col)=>R(x+10,y+12,w,h,C.ink,26,'opacity=".35"')+R(x,y,w,h,C.cream,26)+P(`M${x} ${y+66} v-40 a26 26 0 0 1 26 -26 h${w-52} a26 26 0 0 1 26 26 v40 z`,col)+T(x+26,y+47,36,title);

const TAG=[['PEDIDO',C.cor],['PREVENTIVO',C.mint],['INFORME',C.vio]];

function bedroom(t,d){
  let s='';const asleep=t<30.9, off=p(t,2.5,.25)*(1-d);
  // ventana
  s+=R(90,110,250,300,C.ink,22)+R(104,124,222,272,hex('#1A2160','#FFC59A',d),12);
  s+=G(0,0,O(215,mix(200,430,d),42,'#FFF1C4')+O(215,mix(520,300,d),62,C.yel),1).replace('<g','<g clip-path="url(#win)"');
  s+=R(210,124,10,272,C.ink)+R(104,255,222,10,C.ink);
  // cama
  s+=R(70,470,34,240,'#8A4B3C',12)+R(90,590,700,90,'#8A4B3C',18)+R(110,680,30,56,'#6B372D')+R(735,680,30,56,'#6B372D');
  s+=R(100,540,680,80,C.cream,30);
  if(asleep){const br=Math.sin(t*1.9)*7;
    s+=G(200,520,R(-80,-34,190,82,'#fff',38),1,-8);
    s+=O(230,478,62,C.skin)+P('M168 486 a64 64 0 0 1 108 -54 q-26 22 -64 20 q-16 14 -14 40 z',C.hair)+O(228,492,11,'#B87650')+L('M246 478 q10 9 20 0',C.ink,6)+L('M252 508 q8 5 14 0',C.ink,5);
    s+=P(`M270 560 q30 ${-90-br} 180 ${-86-br} q210 0 330 60 v90 h-510 z`,C.cor)+P(`M270 560 q30 ${-90-br} 92 ${-90-br} q-26 50 -12 156 h-80 z`,'#FFA68E');
    if(t>3)for(let i=0;i<3;i++){const k=((t*.45+i/3)%1);s+=T(310+k*110+Math.sin(k*8)*14,420-k*190,34+k*40,'z',C.cream,'middle',`opacity="${Math.sin(k*3.14)*.9}"`)}
  }else{const u=back(p(t,30.9,.5)),sip=io(p(t,32.2,.4))*(1-io(p(t,33.2,.4)));
    s+=P('M330 640 q30 -70 160 -70 h290 v70 z',C.cor);
    s+=G(290,600,P('M-86 20 q0 -170 86 -170 q86 0 86 170 z',C.sky)+R(-20,-176,40,40,'#B87650',12)+O(0,-218,66,C.skin)+P('M-68 -214 q-6 -84 70 -82 q74 2 66 80 q-20 -38 -60 -38 q-50 0 -76 40 z',C.hair)+O(-20,-212,7,C.ink)+O(26,-212,7,C.ink)+L('M-12 -186 q15 15 32 0',C.ink,6)
      +G(0,-sip*66,L(`M62 -100 q46 60 40 12`,C.sky,30)+R(74,-134,56,56,C.yel,10)+L('M130 -120 q24 0 0 28',C.yel,9)+L(`M92 -150 q${Math.sin(t*4)*10} -16 0 -32 M112 -150 q${-Math.sin(t*4)*10} -16 0 -32`,'#fff',5,'opacity=".7"')),u);
  }
  // pila de pendientes
  if(t<3.4){const names=['Fuga','A/C','Filtros','Llave','Bomba','Luz','Puerta','Ducha','Pintura','Drenaje','Motor','Informe'],cs=[C.yel,C.sky,C.mint,C.vio,C.cor];
    let n=0;for(let i=0;i<12;i++){const k=p(t,.05+i*.12,.3);if(k>0)n++;const fall=p(t,2.5+(i%4)*.05,.5);
      s+=G(620+Math.sin(i*2.3)*30+Math.sin(t*3+i*.2)*i*1.2,mix(-300,500-i*37,out(k))+fall*fall*30,R(-120,-20,240,40,cs[i%5],8)+T(-104,11,31,names[i]),1,Math.sin(i*1.7)*4,1-fall)}
    const pop=1+.25*(1-p(t,.05+(n-1)*.12,.15));s+=G(412,215,O(0,0,68,C.cor)+T(0,27,78,n,C.cream,'middle'),pop,0,1-p(t,2.5,.3));
  }
  // lámpara
  s+=L('M420 0 v50',C.ink,8)+P('M360 108 q0 -60 60 -60 q60 0 60 60 z',C.yel);
  s+=R(40,0,810,FH,'#0A0D2B',0,`opacity="${off*.45}"`);
  return s;
}
function recep(t){const u=t-9.4;let s=G(210,700,robot('rec',C.cor,t,18));
  s+=panel(385,130,440,480,'REPORTES',C.cor);
  const it=[['Bombilla','pasillo 3','SEMANA',C.mint,0,2],['Fuga de agua','hab. 214','URGENTE',C.cor,1,0],['A/C no enfría','hab. 118','HOY',C.yel,2,1]];
  for(const[a,b,c,col,from,to]of it){const k=io(p(u,1.1+from*.12,.55)),e=back(p(u,.2+from*.15,.35)),g=back(p(u,1.8+to*.22,.3));
    s+=G(605+Math.sin(k*3.14)*(to-from)*22,275+mix(from,to,k)*132,R(-200,-56,400,112,'#fff',18)+R(-200,-56,14,112,col,7)+T(-168,-8,36,a)+T(-168,34,32,b,'#5A5F8A')+G(112,24,R(-80,-24,160,48,col,24)+T(0,11,29,c,C.ink,'middle'),g),e)}
  return s}
function calen(t){const u=t-13.3;let s=G(210,700,robot('cal',C.mint,t,26));
  s+=panel(385,130,440,480,'SEMANA',C.mint);
  const d=['L','M','X','J','V'],w=['Filtros','Bombas','Extintores','Azotea','Generador'],c=[C.sky,C.cor,C.yel,C.vio,C.mint];
  d.forEach((q,i)=>{const y=222+i*74,k=out(p(u,.5+i*.32,.35)),g=back(p(u,.75+i*.32,.25));s+=R(405,y,400,62,'#fff',14)+T(436,y+44,38,q,'#5A5F8A','middle')+R(468,y+6,Math.max(0,250*k),50,c[i],12)+(k>.6?T(484,y+43,35,w[i]):'')+G(765,y+31,O(0,0,22,C.ink)+check(-3,2,9,C.yel),g)});
  return s}
function almac(t){const u=t-16.8;let s=G(210,700,robot('alm',C.yel,t,12));
  s+=panel(385,130,440,480,'INVENTARIO',C.yel);
  [['Bombillas',.8],['Correas',.62],['Filtros A/C',.14]].forEach(([n,v],i)=>{const y=222+i*92,k=out(p(u,.3+i*.2,.6)),low=i==2;const sh=low?Math.sin(u*40)*7*(p(u,1.1,.05)-p(u,1.5,.05)):0;
    s+=G(sh,0,T(410,y+34,35,n)+R(410,y+46,390,24,'#E4DCC9',12)+R(410,y+46,390*v*k,24,low?C.cor:C.mint,12)+(low&&u>1.1?T(800,y+34,33,'FALTAN',C.cor,'end'):''))});
  const g=back(p(u,1.7,.4));s+=G(605,548,R(-200,-52,400,104,C.ink,18)+T(-176,-4,33,'Borrador',C.cream)+T(-176,36,33,'12 filtros',C.yel)+R(80,-24,102,50,C.yel,25)+T(131,12,30,'LISTO',C.ink,'middle'),g);
  return s}
function bitac(t){const u=t-20.5;let s=G(210,700,robot('bit',C.vio,t,34));
  s+=panel(385,130,440,480,'INFORME',C.vio);
  const ls=['Resumen de la noche','3 reportes en orden','5 tareas en agenda','1 pedido pendiente','Falta tu visto bueno'];let n=Math.floor(cl(u-.25,0,9)*48);
  ls.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n));const y=258+i*70;if(n>=0){const cur=n>0&&n<=l.length||(i==4&&n>l.length&&t%.6<.3);s+=T(412,y,i?35:37,q+(cur?`<tspan fill="${C.cor}">|</tspan>`:''),i==4?'#6A56E8':C.ink)}n-=l.length});
  return s}
function inspe(t){const u=t-23.6;let s=G(200,700,robot('ins',C.sky,t,10));
  s+=R(330,560,520,34,C.ink,17);for(let i=0;i<9;i++)s+=O(355+i*58,577,10,C.wall2);
  // documentos: dos pasan, uno vuelve y regresa corregido
  const doc=(x,ty,mk,r=0,z=1)=>G(x,460,R(-78,-100,156,196,'#fff',14)+R(-78,-100,156,44,TAG[ty][1],14)+R(-54,-32,108,13,'#D8D3C6',6)+R(-54,-6,84,13,'#D8D3C6',6)+R(-54,20,98,13,'#D8D3C6',6)+mk,z,r);
  const ok=k=>G(0,40,O(0,0,42,C.mint)+check(-4,3,18,C.ink),back(k)),no=k=>G(0,34,R(-84,-28,168,56,C.cor,12)+T(0,13,34,'REVISA',C.ink,'middle'),back(k),-9);
  const xs=(a)=>mix(390,590,io(p(u,a,.4)))+mix(0,353,io(p(u,a+.75,.4)));
  if(u<1.45)s+=doc(xs(.1),0,ok(p(u,.5,.25)),0,1-p(u,1.2,.2));
  if(u>.9&&u<3){const bk=io(p(u,1.95,.45));s+=doc(mix(mix(390,590,io(p(u,1.0,.4))),280,bk),2,no(p(u,1.45,.25)),-bk*12,1-out(p(u,2.3,.25)))}
  if(u>2.55&&u<3.75)s+=doc(xs(2.6),2,ok(p(u,3.0,.25)),0,1-p(u,3.65,.1));
  s+=G(590,400,O(0,0,150,'none',`stroke="${C.yel}" stroke-width="20"`)+O(0,0,140,C.yel,'opacity=".12"')+L('M106 -106 l70 -70',C.yel,30),1+Math.sin(t*3)*.015);
  return s}

// montacargas que lleva el trabajo de piso en piso
const LIFT=[[0,-1],[8.6,1],[12.5,1],[13.4,2],[16.0,2],[16.9,3],[19.7,3],[20.6,4],[22.8,4],[23.7,5],[28.2,5],[30.6,0],[45,0]];
function lift(t){if(t<8)return'';let i=0;while(i<LIFT.length-2&&t>=LIFT[i+1][0])i++;const a=LIFT[i],b=LIFT[i+1],f=mix(a[1],b[1],io(p(t,a[0],b[0]-a[0])));
  const y=f*FH+440;let s=L(`M943 -40 V${y}`,C.cream,6,'opacity=".5"')+R(868,y,150,230,C.yel,24)+R(882,y+16,122,198,C.ink,14);
  const have=[t>19.6,t>16,t>22.8];let n=0;have.forEach((h,j)=>{if(h&&t<33.8){s+=G(943,y+190-n*48,R(-50,-40,100,42,TAG[j][1],8)+R(-36,-23,54,8,C.ink,4));n++}});
  const k=back(p(t,27.6,.3))*(1-p(t,30.9,.3));if(k>0)s+=G(943,y+115,R(-38,-10,76,64,C.cor,14)+L('M-22 -10 v-22 a22 22 0 0 1 44 0 v22',C.cor,13)+O(0,20,10,C.ink),k*1.25);
  return s}

function decisions(t){if(t<33.8||t>37.9)return'';let s=R(0,0,1080,1920,C.night,0,`opacity="${.72*p(t,33.8,.3)*(1-p(t,37.5,.35))}"`);
  const it=[['Pedido de filtros','Almacén · 12 unidades','Aprobar',C.cor,34.4],['Preventivo semanal','Calendario · 5 tareas','Aprobar',C.mint,35.0],['Informe del turno','Bitácora · 1 página','Cambiar',C.vio,35.7]];
  it.forEach(([a,b,c,col,tt],i)=>{const e=back(p(t,33.85+i*.12,.4)),k=back(p(t,tt,.25)),pr=1-.05*Math.sin(p(t,tt-.1,.25)*3.14),ex=io(p(t,37.4+i*.05,.4)),ed=i==2;
    s+=G(540-ex*1100,720+i*270+(1-e)*500,R(-440,-112,890,236,C.ink,36,'opacity=".5"')+R(-450,-118,900,236,C.cream,36)+R(-450,-90,18,180,col,9)+T(-400,-28,54,a)+T(-400,28,38,b,'#5A5F8A')
      +(k>0?G(280,0,R(-130,-52,260,104,ed?C.yel:C.mint,52)+T(ed?0:28,17,46,ed?'Cambiar':'Listo',C.ink,'middle')+(ed?'':check(-72,2,18,C.ink)),k):R(150,-52,260,104,C.ink,52)+T(280,17,46,c,C.cream,'middle'))
      +(ed&&t>35.95?T(-400,86,38,'«Añade fotos de la hab. 214»'.slice(0,Math.floor((t-35.95)*45)),'#6A56E8'):''),pr)});
  // dedo
  const pts=[[33.9,900,1750],[34.3,830,750],[34.6,830,750],[34.9,830,1020],[35.2,830,1020],[35.6,830,1290],[35.9,830,1290],[36.5,960,1700]];let i=0;while(i<pts.length-2&&t>=pts[i+1][0])i++;const q=io(p(t,pts[i][0],pts[i+1][0]-pts[i][0]));
  const x=mix(pts[i][1],pts[i+1][1],q),y=mix(pts[i][2],pts[i+1][2],q);let tap=0;for(const z of[34.4,35.0,35.7])tap=Math.max(tap,Math.sin(p(t,z-.12,.26)*3.14)),s+=O(830,z==34.4?720:z==35.0?990:1260,30+130*p(t,z,.4),'none',`stroke="${C.yel}" stroke-width="10" opacity="${t>z?1-p(t,z,.4):0}"`);
  s+=G(x,y,O(0,0,44,C.skin,`stroke="${C.ink}" stroke-width="8"`),1-.2*tap,0,1-p(t,36.3,.2));
  return s}

function logo(t){const k=back(p(t,41.1,.5));if(k<=0)return'';
  let s=R(0,0,1080,1920,C.night,0,`opacity="${.9*p(t,41,.4)}"`);
  let w='';for(let i=0;i<6;i++){const x=(i%2)*96-92,y=Math.floor(i/2)*96-140,on=p(t,41.4+i*.12,.15);w+=R(x,y,80,80,i==1?C.night:hex('#343D86',i%3?C.yel:C.cor,on),14);if(i==1)w+=O(x+42,y+40,27,C.yel)+O(x+54,y+32,23,C.night)}
  s+=G(540,960,R(-130,-180,252,336,C.wall,34)+w,k*1.25);
  const n=out(p(t,41.4,.5));s+=T(540,1310+(1-n)*60,142,MARCA,C.cream,'middle',`opacity="${n}" letter-spacing="-5"`);
  const m=out(p(t,41.8,.5));s+=T(540,1395,48,'Agentes que preparan. Tú decides.',C.yel,'middle',`opacity="${m}"`);
  return s}

function world(t){const d=io(p(t,28.6,2.2)),[cy,z]=cam(t);let s=`<defs><clipPath id="win"><rect x="104" y="124" width="222" height="272" rx="12"/></clipPath><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hex('#0D1030','#4A6FD0',d)}"/><stop offset="1" stop-color="${hex('#39327E','#FFB88A',d)}"/></linearGradient><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset=".87" stop-color="${C.night}"/><stop offset="1" stop-color="${C.night}" stop-opacity="0"/></linearGradient></defs>`;
  s+=R(0,0,1080,1920,'url(#sk)');
  for(let i=0;i<60;i++){const x=(i*397)%1080,y=(i*211)%1200;s+=O(x,y,2+i%3,'#fff',`opacity="${(1-d)*(.4+.4*Math.sin(t*2+i))}"`)}
  s+=G(870,mix(620,-200,d),O(0,0,78,'#FFF1C4')+O(-22,-14,15,'#EBD9A0')+O(24,22,21,'#EBD9A0'))+O(870,mix(2100,640,d),92,C.yel);
  // ciudad de fondo
  const f=1+(z-.265)*.5;let sk='';for(let i=0;i<9;i++){const h=420+((i*373)%520),x=i*130-30;sk+=R(x,1790-h,122,h+300,hex('#1D2358','#6A6FB8',d),8);for(let j=0;j<h/70-1;j++)for(let q=0;q<2;q++)if((i*7+j*5+q*3)%4==0)sk+=R(x+22+q*46,1830-h+j*70,30,36,hex('#FFD25E','#FFE9C9',d),5,'opacity=".55"')}
  s+=G(540,1790,G(-540,-1790,sk),f);
  let w='';
  w+=R(-3000,6*FH+26,7000,3000,hex('#0A0D28','#3C4A78',d));
  const gy=6*FH;w+=L(`M-80 ${gy+190} h420 v150 h500 v-120 h400`,hex('#2A3170','#5F70A8',d),44)+L(`M-80 ${gy+440} h260 v-60 M180 ${gy+440} h1000`,hex('#232A5C','#52639A',d),30)+[[340,gy+265],[840,gy+280]].map(([x,y])=>R(x-34,y-20,68,40,hex('#39427F','#7484BC',d),8)).join('');
  // azotea
  w+=R(150,-150,240,150,C.slab,12)+O(235,-76,50,C.wall2)+G(235,-76,[0,90,180,270].map(a=>`<path transform="rotate(${a})" d="M0 0 q30 -16 40 6 q-20 8 -40 -6z" fill="${C.cream}"/>`).join(''),1,t*200)+R(620,-210,150,190,'#8A4B3C',14)+R(640,-20,14,20,C.ink)+R(736,-20,14,20,C.ink);
  w+=R(10,-26,1060,6*FH+60,C.slab,18);
  const draw=[()=>bedroom(t,d),()=>recep(t),()=>calen(t),()=>almac(t),()=>bitac(t),()=>inspe(t)];
  const nm=['','RECEPCIÓN','CALENDARIO','ALMACÉN','BITÁCORA','INSPECCIÓN'];
  const wc=[hex('#3A3F8C','#8587D6',d),'#5B3F7A','#2C5A78','#5C4A6E','#443C94','#2F4C8E'];
  const vis=i=>{const sy=1010+(fy(i)-cy)*z;return sy>-FH*z&&sy<1920+FH*z};
  for(let i=0;i<6;i++){if(!vis(i))continue;let q=R(40,14,1000,FH-28,wc[i],10);
    if(i){q+=R(40,14,810,FH-28,C.yel,10,'opacity=".07"')+R(76,48,56,56,C.ink,14)+T(104,90,42,6-i,C.yel,'middle')+T(150,90,40,nm[i],C.cream)}
    q+=R(40,FH-50,810,36,C.ink,0,'opacity=".35"');
    q+=G(0,i?-6:-10,draw[i]());
    const lit=i?p(t,3.9+(6-i)*.3,.12)*(1-.35*d*(t>37?1:0)):1;q+=R(40,14,1000,FH-28,'#0A0D2B',10,`opacity="${(1-lit)*.86}"`);
    w+=G(0,i*FH,q)}
  w+=R(858,10,170,6*FH-20,C.ink,14,'opacity=".6"')+lift(t);
  s+=`<g transform="translate(540 1010) scale(${z}) translate(-540 ${-cy})">${w}</g>`;
  s+=R(0,0,1080,640,'url(#top)');
  return s+decisions(t)+logo(t)}

function caption(t){const el=document.getElementById('cap'),c=CAPS.find(c=>t>=c[0]&&t<c[1]);if(!c){el.innerHTML='';return}
  // agrupa las palabras resaltadas en un solo bloque
  const parts=c[2].split('*');let k=0,h='';parts.forEach((seg,i)=>{const ws=i%2?[seg]:seg.trim().split(' ').filter(Boolean);for(const w of ws){const q=out(p(t,c[0]+k*.13,.22));k+=i%2?1.4:1;
    const m=i%2?out(p(t,c[0]+(k-1.4)*.13+.08,.3)):0;
    h+=`<span style="opacity:${q};transform:translateY(${(1-q)*34}px);${m>.4?'color:'+C.ink:''}">${i%2?`<i style="transform:scaleX(${m})"></i>`:''}${w}</span>`}});
  el.style.opacity=1-p(t,c[1]-.15,.15);if(t>44)el.style.opacity=1;el.innerHTML=h}

window.render=t=>{document.getElementById('s').innerHTML=world(t);caption(t)};
if(!navigator.webdriver){const a=performance.now();(function f(){render(((performance.now()-a)/1000)%DUR);requestAnimationFrame(f)})()}
