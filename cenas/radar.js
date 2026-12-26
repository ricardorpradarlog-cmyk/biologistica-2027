/* radar: a noite passa com a van. A posição dela na estrada (c.s.x) manda em tudo: escuro, céu, sol, faróis e etapas. */
import {cena,G,medida,lim,mix,calmo,bioritmo} from '../motor.js';
import {Foto} from '../foto.js';
const X=[81,445,809,1173,1537],ET=[['Pedido','Local de coleta e entrega, material e insumos'],['Coleta','Fotos, temperatura, volumes e geolocalização'],['Trajeto','Posição no mapa e percurso gravado'],['Entrega','Foto, horário, temperatura e quem recebeu'],['Comprovante','Documento em PDF']];
/* o que o Radar guarda em cada parada: título, imagem, linhas, posição e largura do cartão, lado da van em que ele fica. Valores de exemplo, os mesmos da conversa com a B.I.A */
const TK=[['Pedido do cliente','',[['Coleta','Hospital de origem'],['Entrega','Hospital de destino'],['Material','Amostras, de 2 a 8 °C'],['Insumos','Caixa e insumo refrigerante']],176,436,556,0,122],
 ['Registro da coleta','tk-coleta',[['Fotos','anexadas'],['Temperatura','3,1 °C'],['Volumes','2'],['Geolocalização','no ponto']],540,440,586,0,205],
 ['Em viagem','tk-mapa',[['Posição','ao vivo no mapa'],['Percurso','gravado pelo GPS']],904,488,604,0,126],
 ['Registro da entrega','tk-entrega',[['Foto','anexada'],['Horário','15:44'],['Quem recebeu','nome e função'],['Temperatura','3,3 °C']],438,474,636,1,196],
 ['Comprovante em PDF','tk-pdf',[['Do pedido à entrega,',''],['tudo num documento só','']],914,486,524,1,0]];
/* enquadramento: o asfalto fica no foco, por isso não anda com o mouse; ZY abaixo da foto levanta a estrada; OY é a altura que não muda quando a foto cresce para cobrir a tela */
const Z=1.1,ZY=1188,FOCO=.43,OY=778,SOL=1712;
/* medidos na foto (px de 1920x1080): borda de baixo do asfalto, linha branca do outro lado, crista dos morros */
const par=s=>s.trim().split(' ').map(p=>p.split(',').map(Number));
const PERTO=par('-60,679 33,680 100,681 150,683 184,685 213,688 240,691.6 267,695 296,699 322,703 347,707.6 373,711.8 397,715.7 421,720 444,724.8 466,729.5 490,735 514,740.6 540,746.3 564,751.6 589,756.8 613,761.8 640,767.2 667,772.6 695,778 723,782.6 753,787 784,791.2 814,795 846,798.6 879,802.2 913,805.8 947,809 981,811.8 1017,814 1051,815.7 1088,817 1125,818 1160,819 1197,819.7 1232,820 1267,819.7 1303,819 1338,818 1372,817 1400,816.2 1440,815 1475,814 1510,813.3 1545,813.2 1580,813.8 1613,814.7 1648,815.7 1683,817.2 1718,819.4 1754,822.8 1789,826.6 1824,831 1861,836 1900,842 1980,857');
const LONGE=par('-60,667 50,667.5 100,668 150,669.5 200,671 250,673.5 300,677 350,682 400,687.5 450,694.5 500,702.5 550,711.5 600,721 650,731 700,740 750,749 800,756.8 850,763.4 900,769.4 950,774.4 1000,779 1050,782 1100,784.4 1150,786 1200,786 1250,785.4 1300,784 1350,781.6 1400,780.4 1450,779.6 1500,779.4 1550,779.6 1600,780.4 1650,782.4 1700,785.4 1750,789.4 1800,794 1850,800 1900,808.4 1980,825');
const CRISTA=par('-60,466 35,466 60,467.5 75,470 90,472.5 100,476 113,482 128,488 142,493.5 150,492.5 170,487 195,484 225,486 250,484 270,481.5 290,478.5 303,477.5 320,480 340,486 360,490.5 385,494 403,492 430,497 450,503 470,506.5 490,504 510,501.5 525,497 545,493 562,490 578,488 600,488.5 620,492.5 635,498 647,507 660,518 675,523 690,526.5 700,524 715,519 730,517 750,520 765,523 785,524.5 800,522 815,519.5 830,518 845,519 860,525 870,529.5 890,530 910,531 930,533.5 940,530 950,525.5 965,522 985,521 1000,520.5 1015,515 1030,513 1042,513 1050,517.5 1063,516 1080,521 1092,528 1100,530 1115,532 1130,532.5 1150,530 1170,527 1185,528 1200,532 1240,533 1280,533 1322,532 1335,527 1350,527 1365,521.5 1380,526 1395,527 1415,519.5 1437,513.5 1447,519 1465,523 1478,518.5 1502,517.5 1515,522 1535,525 1555,523 1575,515 1590,512.5 1610,514 1628,518 1650,521.5 1680,525.5 1720,529 1750,527.5 1765,523 1800,524 1815,520.5 1850,522 1870,525 1890,530 1980,533');
/* linha suave a partir dos pontos medidos: um valor por px da foto, de -60 a 1980 */
function suave(p){let a=new Float32Array(2041),k=0;for(let i=0;i<=2040;i++){const x=i-60;while(k<p.length-2&&x>p[k+1][0])k++;const[u,v]=p[k],[m,n]=p[k+1];a[i]=mix(v,n,lim((x-u)/(m-u),0,1))}
 for(let r=0;r<2;r++){const b=new Float32Array(2041);for(let i=0;i<=2040;i++){let s=0;for(let j=-16;j<=16;j+=2)s+=a[lim(i+j,0,2040)];b[i]=s/17}a=b}return x=>{const f=lim(x+60,0,2039.99),i=f|0;return mix(a[i],a[i+1],f-i)}}
const perto=suave(PERTO),longe=suave(LONGE),passe=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};
/* o desenho do pulso, em pares relativos ao começo dele */
const PULSO=bioritmo(0,0,1,1).split('C').slice(1).map(s=>s.trim().split(' ').map(Number));
const larg=x=>mix(94,126,passe(40,1130,x));                       // a van cresce quando a estrada chega mais perto
const elas=x=>x<X[0]?X[0]-64*(1-Math.exp((x-X[0])/110)):x>X[4]?X[4]+150*(1-Math.exp((X[4]-x)/230)):x;
const maisPerto=x=>X.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(X[b]-x)?i:b,0);

function leva(c,n,ja){const s=c.s;assume(c);G.killTweensOf(s);if(ja){s.x=X[n];return}const d=X[n]-s.x,v=c.vel,junto=v*d>0&&Math.abs(v)>90;
 if(Math.abs(d)>.5)G.to(s,{x:X[n],duration:junto?lim(2.6*d/v,.5,1.5):lim(.7+Math.abs(d)/560,.7,2.2),ease:junto?'freia':'passa'})}
/* a cena passa a mandar na van. Vindo na sombra da van gigante a troca não aparece; por outro caminho ela some da linha antes */
function assume(c,leve){if(c.dono)return;const ir=()=>{c.dono=true;c.lig=1;c.van.poe({x:-200,y:640,opacidade:1,facho:1,farol:1,mira:0})};
 if(leve&&!calmo.matches&&getComputedStyle(document.querySelector('#passagem')).visibility==='hidden')c.faz(()=>G.to(c.van,{opacidade:0,duration:.2,ease:'power1.out',onComplete(){if(c.ativa)ir()}}));else ir()}

cena({id:'radar',nome:'Radar',passos:4,passagem:true,vanLivre:true,cor:'#14040A',
 fundo:`<div class="ceu"><i class="noite"></i><i class="aurora"></i><i class="brasa"></i><i class="sol"></i></div><div class="morros"><i class="vale"></i></div><i class="clarao"></i><i class="veu"></i>`,
 html:`<svg class="a via" aria-hidden="true"><defs><clipPath id="r-asf"><path/></clipPath><linearGradient id="r-cob"><stop offset="0" stop-color="#1E0A11" stop-opacity="0"/><stop offset=".07" stop-color="#1E0A11"/><stop offset="1" stop-color="#1E0A11"/></linearGradient><radialGradient id="r-poca"><stop offset="0" stop-color="#FFE9BE" stop-opacity=".95"/><stop offset=".4" stop-color="#FFD695" stop-opacity=".5"/><stop offset="1" stop-color="#F2A64A" stop-opacity="0"/></radialGradient></defs>
  <g clip-path="url(#r-asf)"><rect class="cobre-asf" y="560" width="2600" height="330" fill="url(#r-cob)"/><ellipse class="poca" rx="1" ry="1" fill="url(#r-poca)"/></g>
  <path class="resto"/><path class="base"/><path class="halo2"/><path class="halo"/><path class="feito"/><path class="toque pega"/></svg>
  ${X.map((x,i)=>`<div class="a mk" style="left:${x}px" aria-hidden="true"><i class="h0"></i><i class="h1"></i><i class="an"></i><i class="pt"></i></div>`).join('')}
  <h2 class="a" style="left:72px;top:90px;width:1500px;font-size:124px">A noite passa.</h2>
  <h2 class="a" style="left:250px;top:222px;width:1600px;font-size:124px">Você acompanha.</h2>
  <p class="a sub" style="left:254px;top:372px;width:1500px;font-size:34px">O Radar, sistema próprio da Biologística, mostra cada etapa da viagem.</p>
  ${TK.map(([a,f,l,x,y,w,d,c])=>`<div class="a tk${d?' dir':''}${c?'':' so'}" style="left:${x}px;top:${y}px;width:${w}px;--c:${c}px"><p class="tt"><b class="larga">${a}</b><span>Exemplo</span></p><div class="tb">${f?`<img src="img/${f}.webp" alt="">`:''}<ul>${l.map(([q,v])=>`<li><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 14 10.500 20.500 22 6"/></svg><span>${q}</span>${v?`<b>${v}</b>`:''}</li>`).join('')}</ul></div><i></i></div>`).join('')}
  ${ET.map(([a,b],i)=>`<button class="a et" type="button" style="left:${X[i]-9}px"><span><b class="larga">${a}</b><em>${b}</em></span></button>`).join('')}`,
 css:`.ceu,.ceu i,.morros,.vale,.clarao,.veu{position:absolute;display:block;pointer-events:none}
  .ceu,.morros{left:0;top:0;width:1920px;height:1080px;will-change:transform}.sol,.clarao{will-change:transform,opacity}.noite,.aurora,.brasa,.vale{will-change:opacity}.via{will-change:transform}
  .noite{left:-60px;top:-40px;width:2040px;height:620px;background:linear-gradient(180deg,#160207 0,#25050E 44%,#3D0F1B 80%,#4C1723 100%)}
  .vale{left:-60px;top:360px;width:2040px;height:440px;background:linear-gradient(94deg,rgba(38,7,15,.3) 0,rgba(38,7,15,.5) 42%,rgba(38,7,15,.8) 78%,rgba(38,7,15,.84) 100%);-webkit-mask-image:linear-gradient(180deg,#000 48%,transparent);mask-image:linear-gradient(180deg,#000 48%,transparent)}
  .aurora{left:-60px;top:-40px;width:2040px;height:620px;background:linear-gradient(97deg,rgba(104,36,48,.56) 0,rgba(142,72,74,.5) 40%,rgba(196,116,88,.46) 66%,rgba(242,166,98,.5) 100%)}
  .brasa{left:987px;top:-338px;width:1600px;height:1600px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,232,184,.95) 0,rgba(255,206,130,.72) 7%,rgba(250,176,92,.46) 18%,rgba(242,150,84,.24) 36%,rgba(226,110,84,.08) 62%,rgba(226,110,84,0) 100%)}
  .sol{left:1735px;top:410px;width:104px;height:104px;border-radius:50%;background:radial-gradient(closest-side,#FFFEF8 0,#FFF8E4 78%,#FFE9BC 93%,rgba(255,220,150,0) 100%)}
  .clarao{left:1187px;top:-138px;width:1200px;height:1200px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,206,140,.42) 0,rgba(250,180,110,.16) 38%,rgba(250,170,100,0) 100%)}
  .veu{left:-20px;top:-60px;width:1960px;height:1240px;background:linear-gradient(180deg,rgba(20,4,10,0) 67%,rgba(20,4,10,.6) 74%,rgba(20,4,10,.9) 81%,#14040A 92%),radial-gradient(ellipse 780px 300px at 1130px 350px,rgba(72,18,30,.46),rgba(72,18,30,0)),linear-gradient(168deg,rgba(46,7,17,.7) 0,rgba(46,7,17,.42) 26%,rgba(46,7,17,0) 56%)}
  .via{left:0;top:0;width:1920px;height:1080px;overflow:visible;pointer-events:none}.via path{fill:none;stroke-linecap:round;stroke-linejoin:round}
  .via .resto{stroke:#FFF1D2;stroke-opacity:.3;stroke-width:2}.via .feito{stroke:#F2A64A;stroke-width:4.2}.via .halo{stroke:#F2A64A;stroke-width:10}.via .halo2{stroke:#F2A64A;stroke-opacity:.09;stroke-width:20}
  .via .base{stroke:#2E0711;stroke-width:10}
  .via .toque{stroke:#000;stroke-opacity:0;stroke-width:104;pointer-events:stroke;stroke-linecap:butt}
  .mk{width:0;height:0;pointer-events:none!important}.mk i{position:absolute;display:block}
  .mk .h0,.mk .h1{left:-1px;top:0;width:2px;background:var(--AM);transform-origin:50% 0}.mk .h0{opacity:.42}.mk .h1{left:-1.5px;width:3px}
  .mk .pt,.mk .an{left:-10px;top:-10px;width:20px;height:20px;border-radius:50%}.mk .pt{background:var(--AM)}.mk .an{border:3px solid var(--AM)}
  .et{top:808px;width:340px;height:140px;text-align:left}.et span{position:absolute;left:0;top:12px;width:336px}
  .et b{display:block;font-size:36px;color:var(--LU);transition:color .2s}@media(hover:hover) and (pointer:fine){.et:hover b{color:var(--AM)}}.tk{visibility:hidden;padding:20px 24px 20px;border-radius:12px;background:var(--LU);color:var(--NO);pointer-events:none;transform-origin:0 100%}.tk.dir{transform-origin:100% 100%}.tk>i{position:absolute;left:-13px;bottom:26px;width:28px;height:28px;background:var(--LU);transform:rotate(45deg);border-radius:4px}.tk.dir>i{left:auto;right:-13px}
  .tt{display:flex;justify-content:space-between;align-items:baseline}.tt b{font-size:31px;line-height:1.2;white-space:nowrap}.tt span{font-size:24px;color:var(--CZ)}.tb{display:flex;align-items:center;gap:20px;margin-top:12px}.tb img{flex:none;width:148px;height:148px;border-radius:8px;object-fit:cover}.so .tb img{width:112px;height:140px;object-position:50% 0;outline:1.5px solid rgba(46,7,17,.18)}.tk ul{margin:0;padding:0;list-style:none}
  .tk li{display:flex;align-items:center;height:37px;font-size:25px;line-height:1.2;white-space:nowrap}.tk li svg{flex:none;width:24px;height:24px;margin-right:11px;fill:none;stroke:var(--VM);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.tk li span,.tk li b{flex:none}.tk li span{width:var(--c);color:var(--CZ)}.tk li b{font-weight:650}.so li span{width:auto;color:var(--NO);font-weight:600}
  .et em{display:block;width:328px;margin-top:8px;font-style:normal;font-size:26px;line-height:1.36;color:var(--LU2)}`,
 monta(c){
  c.f=new Foto(c,{img:'img/serra.webp',alt:'Estrada na serra: noite estrelada à esquerda e amanhecer à direita',forca:12,foco:FOCO,zoom:Z-1,cx:.5,cy:ZY/1080});
  c.s={x:X[0]};c.vel=0;c.lig=1;c.o={v:0};c.dono=false;
  c.q={};for(const k of['ceu','morros','noite','vale','aurora','brasa','sol','clarao','resto','base','feito','halo','halo2','toque','poca','cobre-asf'])c.q[k]=c.$('.'+k);
  c.mk=c.$$('.mk').map(e=>({e,h0:e.children[0],h1:e.children[1],an:e.children[2],pt:e.children[3]}));c.tx=c.$$('.et span');c.ets=c.$$('.et');c.tks=c.$$('.tk');c.tk=-1;
  const cr=CRISTA.map(([x,y])=>`${(960+(x-960)*Z).toFixed(1)}px ${(ZY+(y-ZY)*Z).toFixed(1)}px`).join(',');c.q.ceu.style.clipPath=`polygon(-200px -90px,${cr},2100px -90px)`;c.q.morros.style.clipPath=`polygon(-200px 1100px,${cr},2100px 1100px)`;
  /* estrelas por cima do céu inteiro; as do lado do sol apagam primeiro */
  const t=c.est=c.tela(1920,470,{pai:c.q.ceu,max:1});c.q.sol.before(t.el);let r=7;const al=()=>(r=(r*16807)%2147483647)/2147483647;
  t.l=Array.from({length:230},()=>{const x=al()*1920,y=Math.pow(al(),1.25)*460;return{x,y,r:.5+Math.pow(al(),3)*1.7,a:.35+al()*.65,f:al()*6.3,v:.6+al()*1.6,ate:.2+.42*(1-x/1920)+.3*(1-y/460)+al()*.08}});
  const usa={inicio(d){assume(c);G.killTweensOf([c.s,c.o]);c.pega=true;c.px=d.x;c.o.v=c.s.x-d.x;if(Math.abs(c.o.v)>70)G.to(c.o,{v:0,duration:.4})},move(d){c.px=d.x},
   solta(d){c.pega=false;G.killTweensOf(c.o);const clique=d.andou<6;if(clique&&d.el===c.van.el){pisca(c);c.s.x=lim(c.s.x,X[0],X[4])}const n=maisPerto(clique&&d.el!==c.van.el?d.x:c.s.x+lim(d.vx,-1500,1500)*.17);c.vel=clique?0:d.vx;n===c.passo?leva(c,n):c.irPasso(n)}};
  c.arrasta(c.van.el,{eixo:'x',...usa});c.arrasta(c.q.toque,{eixo:'x',...usa});
  c.ets.forEach((e,i)=>c.on(e,'click',()=>i===c.passo?leva(c,i):c.irPasso(i)))},
 mede(c){const K=medida.cobre,A=-medida.sx-90,B=1920+medida.sx+90;c.fundo.style.transformOrigin=`50% ${OY}px`;
  const naFoto=x=>960+(x-960)/K/Z,sobe=(x,y)=>{const p=c.f.naTela(x,y,FOCO);return OY+(p.y-OY)*K};
  c.A=A;c.tab=[];for(let x=A;x<=B+6;x+=6){const f=naFoto(x);c.tab.push(sobe(f,perto(f)-mix(3,5.5,passe(150,700,f))))}
  c.chao=x=>{const f=lim((x-A)/6,0,c.tab.length-1.001),i=f|0;return mix(c.tab[i],c.tab[i+1],f-i)};
  const lin=(f,a,b,p=12)=>{let s='';for(let x=a;x<=b;x+=p)s+=`${s?'L':'M'}${x.toFixed(1)} ${f(x).toFixed(1)}`;return s};c.lin=lin;
  c.q.resto.setAttribute('d',lin(c.chao,A,B));c.q.toque.setAttribute('d',lin(x=>c.chao(x)-24,A,B,24));
  let v='';for(let x=B;x>=A;x-=12){const f=naFoto(x);v+=`L${x.toFixed(1)} ${(sobe(f,perto(f))-.5).toFixed(1)}`}
  c.$('#r-asf path').setAttribute('d',lin(x=>{const f=naFoto(x);return sobe(f,longe(f))-1},A,B)+v+'Z');
  c.mk.forEach((m,i)=>{const y=c.chao(X[i])+7,h=812-y;m.e.style.top=y.toFixed(1)+'px';m.h0.style.height=m.h1.style.height=h.toFixed(1)+'px'});c.p=NaN},
 entra(c,{passo}){const tl=G.timeline(),v=c.van;c.p=NaN;c.pega=false;c.vel=0;c.o.v=0;c.ult=null;c.tk=-1;G.set(c.tks,{autoAlpha:0});
  tl.add(c.titulo('h2',{dur:1,passo:.12}),0).add(c.chega('.sub',{y:26}),.28);
  tl.from(c.mk.map(m=>m.e),{autoAlpha:0,y:-16,duration:.6,stagger:{each:.07,ease:'power1.out'}},.42).from(c.ets,{autoAlpha:0,y:26,duration:.75,stagger:{each:.075,ease:'power1.out'}},.48);
  if(passo){c.s.x=X[passo];c.dono=true;c.de={x:v.x,y:v.y,w:v.w};c.lig=0;tl.fromTo(c,{lig:0},{lig:1,duration:1.05,ease:'passa'},0)}
  else{c.s.x=-140-medida.sx;c.dono=false;c.lig=1;tl.call(()=>assume(c,true),null,.01).fromTo(c.s,{x:-140-medida.sx},{x:X[0],duration:1.5,ease:'freia'},.02);c.dica('Arraste o carro',150,738,{espera:2.4})}
  return tl},
 passo(c,n,{ja}){leva(c,n,ja)},
 quadro(c,t,dt){const s=c.s,q=c.q,f=c.f,u=f.u;if(c.pega)s.x=elas(c.px+c.o.v);const x=s.x,w=larg(x);c.vel=mix(c.vel,(x-(c.ult??x))/dt,Math.min(1,dt*18));c.ult=x;
  const p=lim((x-X[0])/(X[4]-X[0]),0,1.04);
  /* cartão da parada: abre quando a van para, fecha quando ela sai */
  if(c.ativa){const n=maisPerto(x),ok=c.dono&&c.lig>.98&&!c.pega&&Math.abs(x-X[n])<7&&Math.abs(c.vel)<70;if(ok&&c.tk!==n){c.tk=n;c.faz(()=>cartao(c,n))}else if(!ok&&c.tk>=0){c.tk=-1;c.faz(()=>{G.to(c.tks,{autoAlpha:0,duration:.16,ease:'none',overwrite:true})})}}
  /* van: as duas rodas no asfalto */
  const xt=x-.3235*w,xf=x+.3203*w,yt=c.chao(xt),yf=c.chao(xf),giro=Math.atan2(yf-yt,xf-xt)*57.2958,y=mix(yt,yf,.3235/.6438);
  if(c.ativa&&c.dono){const v=c.van,k=c.lig,d=c.de;if(k<1){v.x=mix(d.x,x,k);v.y=mix(d.y,y,k);v.w=mix(d.w,w,k);v.giro=giro*k}else{v.x=x;v.y=y;v.w=w;v.giro=giro}
   const dia=passe(.5,.86,p);if(!c.pisca){v.facho=1-dia;v.farol=1-.7*dia}v.el.style.filter=p<.9?`brightness(${mix(.8,1,passe(.1,.85,p)).toFixed(3)})`:''}
  /* céu, sol e luz seguem a posição, sem degrau */
  if(!(Math.abs(x-c.p)<.4)){c.p=x;const m=passe(.08,.96,p),h=passe(.34,1,p);
   u.escuro=mix(.66,-.1,passe(0,.95,p));u.vida=mix(.86,1.04,m);u.temp=mix(-.06,.24,m);u.luz=[(960+(SOL-960)*Z)/1920,.42,1.05*h,.3+.36*h];
   q.vale.style.opacity=(1-passe(.06,.74,p)).toFixed(3);q.noite.style.opacity=(.97*(1-passe(.02,.8,p))).toFixed(3);q.aurora.style.opacity=passe(.25,1,p).toFixed(3);q.brasa.style.opacity=(.9*passe(.3,1,p)).toFixed(3);q.clarao.style.opacity=(.85*passe(.5,1,p)).toFixed(3);
   q.sol.style.transform=q.clarao.style.transform=`translateY(${(58-88*passe(.46,1.02,p)).toFixed(1)}px)`;
   q.base.style.opacity=(.5*passe(.45,.9,p)).toFixed(3);q['cobre-asf'].style.opacity=(.93*(1-passe(.3,.62,p))).toFixed(3);
   c.mk.forEach((k,i)=>{const a=lim(.5+(182-Math.abs(x-X[i]))/80,0,1),b=a*a*(3-2*a),foi=x>X[i]-20;k.a=b;c.tx[i].style.opacity=mix(.68,1,b).toFixed(3);k.h1.style.transform=`scaleY(${b.toFixed(3)})`;k.pt.style.opacity=mix(foi?.9:.6,1,b).toFixed(2);k.pt.style.transform=`scale(${mix(.8,1.1,b).toFixed(3)})`;
    const on=b>.5;if(k.on!==on){k.on=on;on?c.ets[i].setAttribute('aria-current','step'):c.ets[i].removeAttribute('aria-current')}});
   q['cobre-asf'].setAttribute('transform',`translate(${(x-.2*w).toFixed(1)} 0)`);q.poca.setAttribute('transform',`translate(${(xf+.86*w).toFixed(1)} ${(c.chao(xf+.86*w)-6).toFixed(1)}) rotate(${Math.atan2(c.chao(xf+1.7*w)-yf,1.7*w)*57.3}) scale(${1.05*w} ${.15*w})`)}
  q.poca.style.opacity=(.72*c.van.facho*c.van.farol).toFixed(3);
  /* o fundo do céu acompanha a paralaxe do que está longe */
  const z=f.naTela(0,0,.03),z0=(1-Z)*960,z1=(1-Z)*ZY;q.ceu.style.transform=q.morros.style.transform=`translate(${(z.x-z0).toFixed(2)}px,${(z.y-z1).toFixed(2)}px)`;
  if(window.motor.pula)return;
  /* caminho feito: linha âmbar no asfalto e o bioritmo logo atrás da van, no mesmo compasso da linha do rodapé */
  const bt=(t%2.3)/2.3,b=calmo.matches?0:Math.exp(-(((bt-.62)/.035)**2))+.6*Math.exp(-(((bt-.74)/.04)**2)),lo=passe(90,330,x),k=mix(.47,w/168,lo),ini=xt-(82.6+mix(9,33,lo))*k;
  let d=ini>c.A+12?c.lin(c.chao,c.A,ini):`M${ini.toFixed(1)} ${c.chao(ini).toFixed(1)}`;d+=`L${ini.toFixed(1)} ${c.chao(ini).toFixed(1)}`;
  for(const n of PULSO){d+='C';for(let i=0;i<6;i+=2){const px=ini+n[i]*k;d+=`${px.toFixed(1)} ${(c.chao(px)+n[i+1]*k*(1+.16*b)).toFixed(1)} `}}d+=`L${xt.toFixed(1)} ${yt.toFixed(1)}`;
  q.feito.setAttribute('d',d);q.halo.setAttribute('d',d);q.halo2.setAttribute('d',d);q.base.setAttribute('d',d);q.halo.style.strokeOpacity=(.16+.2*b).toFixed(3);
  const on=c.mk.find(m=>m.a>.02);for(const m of c.mk){const a=calmo.matches?0:m.a,r=(t*.62)%1;m.an.style.opacity=(a*(1-r)*.9).toFixed(3);m.an.style.transform=`scale(${(1+r*2.1).toFixed(3)})`}
  /* estrelas */
  const e=c.est;if(p>.86){if(e.on){e.g.clearRect(0,0,1920,470);e.on=0}return}e.on=1;e.g.clearRect(0,0,1920,470);e.g.fillStyle='#FFF1D2';
  for(const o of e.l){const a=o.a*lim((o.ate-p)*7,0,1)*(calmo.matches?1:.72+.28*Math.sin(t*o.v+o.f));if(a<.02)continue;e.g.globalAlpha=a;if(o.r<1)e.g.fillRect(o.x-o.r,o.y-o.r,o.r*2,o.r*2);else{e.g.beginPath();e.g.arc(o.x,o.y,o.r,0,7);e.g.fill()}}e.g.globalAlpha=1},
 sai(c,{tl}){c.pega=false;const e=c.van.el,o={v:c.van.el.style.filter?parseFloat(c.van.el.style.filter.slice(11)):1};tl.to(o,{v:1,duration:.5,ease:'none',onUpdate(){e.style.filter=o.v<.995?`brightness(${o.v})`:''}},0)},
 fim(c){c.van.el.style.filter='';c.pisca=null}
});
/* o cartão nasce do lado da van e as linhas vão sendo marcadas */
function cartao(c,n){const e=c.tks[n],l=e.querySelectorAll('li'),v=e.querySelectorAll('li path');G.to(c.tks.filter(q=>q!==e),{autoAlpha:0,duration:.12,overwrite:true});if(calmo.matches){G.set(e,{autoAlpha:1,scale:1,y:0});G.set(v,{drawSVG:'100%'});return}
 G.timeline().fromTo(e,{autoAlpha:0,scale:.93,y:10},{autoAlpha:1,scale:1,y:0,duration:.45,ease:'sai',overwrite:true},0).fromTo(l,{autoAlpha:0,x:-10},{autoAlpha:1,x:0,duration:.34,stagger:.09,ease:'sai'},.12).fromTo(v,{drawSVG:'0%'},{drawSVG:'100%',duration:.28,stagger:.09,ease:'power2.out'},.3)}
/* clique na van: pisca o farol */
function pisca(c){if(c.pisca)return;const v=c.van;c.pisca=G.timeline({onComplete(){c.pisca=null}}).to(v,{farol:.1,facho:0,duration:.07,repeat:3,yoyo:true}).to(v,{farol:1,facho:1,duration:.12})}
