/* lacre: a viagem feita com as mãos. Carregar e lacrar, levar o carro até o destino, assinar o recebimento. */
import {cena,G,lim,mix,calmo,dedo,paraPalco} from '../motor.js';
const FECHAR='Feche o baú',ABRIR='Abra de novo';
/* quadro 1: traseira da Fiorino dentro do quadro de 576x430. A foto tem 752x840: vão das portas em 93,59 (565x571), portas de 76 a 429 e de 429 a 676, altura de 43 a 648 */
const E=.67,VX=288-376*E,VY=-10,px=n=>+(n*E).toFixed(2),BX=VX+93*E,BY=VY+59.5*E,BL=565.5*E,BA=571.5*E,ABRE=106;
/* embalagens dentro do baú, de trás para a frente: arquivo, posição e tamanho em % da imagem do interior, quanto anda com o mouse */
const PK=[['termica',12.9,30.465,33,3,'caixas térmicas'],['case',64.6,52.127,22.2,3.5,'case do cilindro'],['cilindro',62.2,58.259,13.5,6,'cilindro dry shipper'],['caixa',30.4,49.456,30.7,6.5,'caixas homologadas UN 3373']];
/* quadro 2: rota traçada pelas ruas do mapa (px da imagem de 1100x1000), da coleta à entrega */
const MZ=576/1100,MY=-46.8,RUA=[[54,730],[62,700],[81,665],[104,634],[129,600],[167,552],[224,500],[263,450],[297,400],[332,350],[365,300],[389,262],[405,241],[434,200],[475,139]].map(([x,y])=>[x*MZ,y*MZ+MY]);
/* quadro 3: rubrica de demonstração, sem nome nenhum */
const RUBRICA=['M34 88C52 36 88 6 98 26C106 46 62 104 46 96C34 88 84 58 112 72C128 80 120 100 134 90C148 78 150 62 160 74C168 86 170 98 184 80C196 62 204 58 206 76C208 98 224 94 238 70C254 40 274 4 286 14C296 26 250 98 262 102C276 104 288 66 302 64C314 62 308 94 324 88C342 78 346 60 360 72C374 86 398 88 452 40','M92 112C190 98 320 100 438 84'];
const CERTO='<svg class="ok" viewBox="0 0 44 44" aria-hidden="true"><path d="M8 23.5 18.5 34 37 11"/></svg>';

cena({id:'lacre',nome:'Do lacre à assinatura',passos:2,
 html:`<h2 class="a" style="left:72px;top:72px;width:1776px;font-size:104px">Do lacre à assinatura.</h2>
 <div class="a qd q1" style="left:72px"><div class="carro"><div class="cav"><div class="int"><img class="b0" src="img/bau-0.webp" alt=""><img class="b1" src="img/bau-1.webp" alt="">${PK.map(k=>`<div class="pk" style="left:${k[1]}%;top:${k[2]}%;width:${k[3]}%"><img src="img/bau-${k[0]}.webp" alt="${k[5]}"></div>`).join('')}</div><i class="breu"></i><i class="borda"></i></div><img class="tras" src="img/van-tras.webp" alt="Traseira da Fiorino da Biologística, com as portas do baú">
  <div class="v3 portas"><div class="porta e"><img src="img/porta-e.webp" alt=""><img class="dn" src="img/porta-e2.webp" alt=""><i class="sm"></i></div><div class="porta d"><img src="img/porta-d.webp" alt=""><img class="dn" src="img/porta-d2.webp" alt=""><i class="sm"></i></div></div></div>
  <button class="abre" type="button" aria-label="Abrir e fechar as portas da Fiorino"></button>
  <div class="selo"><i class="alvo"></i><i class="fita"><svg viewBox="0 0 208 36" aria-hidden="true"><path d="M10 18H76C78 18 79 15 81 15C83 15 84 20 86.500 20C89 20 90 11 92 5C93 3 94 9 94.500 16C95 24 96 31 98 31C100 31 100 23 101 19C102 15 104 15 106 18C108 21 110 21 112 18C114 16 116 18 118 18H188M180 12Q184 16 188 18Q184 20 180 24"/></svg></i><button class="puxa pega" type="button" aria-label="Fechar o lacre"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path class="sg" d="M20 15l9 9-9 9"/><path class="cf" d="M14 24.500 21 31.500 34.500 17"/></svg></button></div>
  <button class="chip c1" type="button">${FECHAR}</button></div>
 <h3 class="a t" style="left:72px">Coletamos.${CERTO}</h3><p class="a x" style="left:72px">Todos os tipos de materiais da saúde, em caixa térmica, caixa homologada e dry shipper.</p>
 <div class="a qd q2" style="left:672px"><img class="mp" src="img/mapa.webp" alt="Mapa real com os pontos de coleta e de entrega">
  <svg class="rota" viewBox="0 0 576 430" aria-hidden="true"><path class="falta"/><path class="foi"/><circle class="onda" cx="${406*MZ}" cy="${152*MZ+MY}" r="17"/></svg>
  <div class="vt"><i></i><img src="img/van-topo-p.webp" alt=""></div><button class="chip c2" type="button">Arraste o carro</button></div>
 <h3 class="a t" style="left:672px">Você acompanha.${CERTO}</h3><p class="a x" style="left:672px">Mapa, motorista e horário de cada ponto, por um link.</p>
 <div class="a qd q3" style="left:1272px"><img class="en" src="img/entrega.webp" alt="Entrega de caixa UN 3373 a profissional de saúde">
  <div class="papel"><i class="risco"></i><p class="as">Assine aqui</p><p class="av">Demonstração: nada é gravado.</p><button class="limpa" type="button">Limpar</button></div></div>
 <h3 class="a t" style="left:1272px">Entregamos.${CERTO}</h3><p class="a x" style="left:1272px">Foto, horário, temperatura e o nome de quem recebeu.</p>`,
 css:`.qd{top:232px;width:576px;height:430px;border-radius:8px;overflow:hidden;background:#3A0F1B}.qd img,.qd i,.qd svg{position:absolute;display:block}
  .t{top:692px;width:576px;font-size:48px}.x{top:758px;width:556px;font-size:30px;color:var(--AP)}
  .ok{display:inline-block;width:40px;height:40px;margin:0 0 -5px 14px;overflow:visible}.ok path{fill:none;stroke:var(--AM);stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
  .q1{background:radial-gradient(ellipse 430px 340px at 50% 46%,#7E3343 0,#571E2C 52%,#431521 100%)}.carro{position:absolute;inset:0;pointer-events:none}.tras{left:${VX}px;top:${VY}px;width:${px(752)}px;height:${px(840)}px}
  .v3{position:absolute;inset:0;perspective:1000px;perspective-origin:288px 140px;pointer-events:none}
  .cav{position:absolute;left:${BX}px;top:${BY}px;width:${BL}px;height:${BA}px;overflow:hidden;background:#1A050B;pointer-events:none}.int{position:absolute;left:-3%;top:-3%;width:106%;height:106%}.int .b0,.int .b1{left:0;top:0;width:100%;height:100%}.b1{opacity:0}.pk{position:absolute}.pk img{position:relative;width:100%;height:auto}
  .breu{inset:0;background:#1A050B}.borda{inset:0;box-shadow:inset 0 0 22px 7px rgba(20,4,10,.62)}
  .porta{position:absolute;top:${VY+43*E}px;height:${px(605)}px;transform-style:preserve-3d}.porta.e{left:${VX+76*E}px;width:${px(353)}px;transform-origin:0 50%}.porta.d{left:${VX+429*E}px;width:${px(247)}px;transform-origin:100% 50%}.porta img{left:0;top:0;width:100%;height:100%;backface-visibility:hidden}
  .porta .sm{inset:0;background:#1A050B;opacity:0;backface-visibility:hidden;border-radius:18px 0 0 16px}.porta.d .sm{border-radius:0 18px 16px 0}
  .porta .dn{transform:rotateY(180deg)}
  .abre{position:absolute;inset:0;width:100%;height:100%}.abre:focus-visible{outline-offset:-8px}
  .selo{position:absolute;left:219px;top:181px;width:208px;height:36px;visibility:hidden}
  .fita{inset:0;border-radius:6px;background:linear-gradient(180deg,#D42A3A,#BE1E2D 45%,#9C1522);box-shadow:0 3px 8px rgba(20,4,10,.45)}.fita svg{inset:0;width:208px;height:36px}.fita path{fill:none;stroke:#FFF1D2;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
  .alvo{right:-4px;top:-5px;width:46px;height:46px;border-radius:9px;border:3px dashed #7E3343}
  .puxa{position:absolute;left:12px;top:-14px;width:64px;height:64px}.puxa svg{left:8px;top:8px;width:48px;height:48px;overflow:visible;filter:drop-shadow(0 3px 5px rgba(20,4,10,.5))}.puxa circle{fill:var(--LU)}.puxa path{fill:none;stroke:var(--VM);stroke-width:4.600;stroke-linecap:round;stroke-linejoin:round}
  .chip{position:absolute;right:16px;bottom:0;min-height:52px;padding:0 20px;border-radius:8px;background:rgba(20,4,10,.8);color:var(--LU);font-size:24px;line-height:1.2;font-weight:600;white-space:nowrap;transition:background-color .2s,color .2s}.chip::after{content:"";position:absolute;inset:-7px}
  @media(hover:hover) and (pointer:fine){.c2:hover,.c1:hover{background:#7E3343}}
  .mp{left:0;top:${MY}px;width:576px;height:${1000*MZ}px;pointer-events:none}.rota{inset:0;width:576px;height:430px;pointer-events:none}.rota path{fill:none;stroke-linecap:round;stroke-linejoin:round}
  .falta{stroke:#BE1E2D;stroke-opacity:.34;stroke-width:4;stroke-dasharray:.1 9}.foi{stroke:#BE1E2D;stroke-width:6}.onda{fill:none;stroke:#BE1E2D;stroke-width:3;opacity:0}
  .vt{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.vt img{left:-29px;top:-10.900px;width:58px;height:21.800px}.vt i{left:-30px;top:-9px;width:62px;height:25px;border-radius:9px;background:radial-gradient(closest-side,rgba(46,7,17,.5),rgba(46,7,17,0))}
  .c1{bottom:7px}.c2{bottom:84px}
  .en{left:-48px;top:-181px;width:671px;height:612px}.papel{position:absolute;left:16px;top:222px;width:544px;height:196px;border-radius:8px;background:var(--LU);box-shadow:0 -6px 26px rgba(20,4,10,.34);color:var(--NO)}
  .risco{left:24px;top:118px;width:496px;height:2px;background:rgba(46,7,17,.55)}.papel p{position:absolute;left:24px;font-size:24px;line-height:1.3;white-space:nowrap}.as{top:124px;font-weight:650;color:var(--VM)}.av{top:155px;color:var(--CZ)}
  .limpa{position:absolute;right:8px;top:125px;width:124px;height:64px;font-size:24px;font-weight:650;color:var(--NO)}.limpa::before{content:"";position:absolute;inset:6px 8px;border-radius:8px;border:2px solid rgba(46,7,17,.35);transition:background-color .2s}
  @media(hover:hover) and (pointer:fine){.limpa:hover::before{background:rgba(46,7,17,.08)}}
  /* a etapa da vez fica acesa e as outras duas escurecem */
  .qd,.t,.x{transition:filter .45s,box-shadow .45s}&[data-f="1"] :is(.q1,.q3),&[data-f="2"] :is(.q1,.q2){filter:brightness(.42)}&[data-f="1"] .q2,&[data-f="2"] .q3{box-shadow:0 0 0 4px var(--AM)}
  &[data-f="1"] :is(h3,p.x):not(:nth-of-type(2)),&[data-f="2"] :is(h3,p.x):not(:nth-of-type(3)){filter:brightness(.5)}`,
 monta(c){
  /* ---- quadro 1 ---- */
  c.d={e:0,d:0,s:0};c.pe=c.$('.porta.e');c.pd=c.$('.porta.d');c.breu=c.$('.breu');c.b0=c.$('.b0');c.b1=c.$('.b1');c.pks=c.$$('.pk');c.pim=c.$$('.pk img');c.v3=c.$('.portas');c.selo=c.$('.selo');c.fita=c.$('.fita');c.puxa=c.$('.puxa');c.c1=c.$('.c1');c.ol={x:0,y:0};
  c.portas=()=>{const{e,d}=c.d;c.pe.style.transform=`rotateY(${(-ABRE*e).toFixed(2)}deg)`;c.pd.style.transform=`rotateY(${(ABRE*d).toFixed(2)}deg)`;c.pe.lastChild.style.opacity=(.42*Math.sin(Math.min(1.57,e*1.85))).toFixed(3);c.pd.lastChild.style.opacity=(.42*Math.sin(Math.min(1.57,d*1.85))).toFixed(3);c.breu.style.opacity=(.92*(1-lim(Math.max(e,d)*2.2,0,1))).toFixed(3)};
  c.fitaVai=()=>{const x=mix(0,CURSO,c.d.s);c.fita.style.clipPath=`inset(-6px ${(208-44-x).toFixed(1)}px -10px 0)`;c.puxa.style.transform=`translateX(${x.toFixed(1)}px)`};
  const clica=()=>c.fase==='aberta'?fecha(c):c.fase==='pronta'?sela(c):c.fase==='lacrada'?abre(c):0;c.on('.abre','click',()=>{if(c.fase!=='pronta')clica()});c.on(c.c1,'click',clica);
  c.on('.abre','pointerenter',()=>{if(c.fase==='aberta')G.to(c.d,{d:.9,e:.94,duration:.4,onUpdate:c.portas})});c.on('.abre','pointerleave',()=>{if(c.fase==='aberta')G.to(c.d,{d:1,e:1,duration:.4,onUpdate:c.portas})});
  c.arrasta(c.puxa,{eixo:'x',pode:()=>c.fase==='pronta',inicio(){G.killTweensOf(c.d,'s');c.s0=c.d.s},move(d){const v=c.s0+d.dx/CURSO;c.d.s=v<0?-.06*(1-Math.exp(v*4)):v>1?1+.05*(1-Math.exp((1-v)*4)):v;c.fitaVai()},
   solta(d){if(d.andou<6||c.d.s>.72||d.vx>700)sela(c);else G.to(c.d,{s:0,duration:.35,onUpdate:c.fitaVai})}});
  c.on(c.puxa,'keydown',e=>{if((e.key==='Enter'||e.key===' ')&&c.fase==='pronta'){e.preventDefault();sela(c)}});
  /* ---- quadro 2 ---- */
  c.r={k:0};c.vt=c.$('.vt');c.foi=c.$('.foi');const p=RUA;let s=`M${p[0].map(v=>v.toFixed(1))}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],q=p[i+1],z=p[i+2]||q;s+=`C${[b[0]+(q[0]-a[0])/6,b[1]+(q[1]-a[1])/6,q[0]-(z[0]-b[0])/6,q[1]-(z[1]-b[1])/6,q[0],q[1]].map(v=>v.toFixed(1))}`}
  c.foi.setAttribute('d',s);c.$('.falta').setAttribute('d',s);const L=c.foi.getTotalLength(),N=160;c.L=L;c.K0=50*MZ/L+.012;c.pts=Array.from({length:N+1},(_,i)=>{const k=i/N,a=c.foi.getPointAtLength(k*L);return[a.x,a.y]});c.foi.style.strokeDasharray=`${L} ${L}`;
  c.ponto=k=>{const f=lim(k,0,1)*N,i=Math.min(N-1,f|0);return[mix(c.pts[i][0],c.pts[i+1][0],f-i),mix(c.pts[i][1],c.pts[i+1][1],f-i)]};
  c.anda=()=>{const k=c.r.k,[x,y]=c.ponto(k),t=c.ponto(k-.035),f=c.ponto(k+.035);c.vt.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(Math.atan2(f[1]-t[1],f[0]-t[0])*57.2958).toFixed(2)}deg)`;c.foi.style.strokeDashoffset=(L*(1-k)).toFixed(1)};
  const acha=(x,y,k)=>{let m=1e9,r=k;for(let i=0;i<=N;i++){const j=i/N,d=Math.hypot(c.pts[i][0]-x,c.pts[i][1]-y)+Math.abs(j-k)*60;if(d<m){m=d;r=j}}const i=Math.round(r*N),a=c.pts[Math.max(0,i-1)],b=c.pts[Math.min(N,i+1)],l=(b[0]-a[0])**2+(b[1]-a[1])**2,u=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l;return lim((Math.max(0,i-1)+u*(Math.min(N,i+1)-Math.max(0,i-1)))/N,c.K0,1)};
  c.arrasta('.q2',{pode:e=>!e.target.closest('.chip'),inicio(d){mexeu(c,2);G.killTweensOf(c.r);const[x,y]=c.ponto(c.r.k),px=d.x-672,py=d.y-232;c.perto=Math.hypot(px-x,py-y)<58;c.of=c.perto?[x-px,y-py]:[0,0];if(!c.perto)G.to(c.r,{k:acha(px,py,c.r.k),duration:.4,onUpdate:c.anda})},
   move(d){const k=acha(d.x-672+c.of[0],d.y-232+c.of[1],c.r.k);if(!c.perto){if(Math.abs(k-c.r.k)<.03||d.andou>40)c.perto=true;G.killTweensOf(c.r);c.r.k=mix(c.r.k,k,.5)}else c.r.k=k;c.anda();if(k>.985)chegou(c)},
   solta(d){if(c.r.k>.86)leva(c,1,.6);else if(Math.hypot(d.vx,d.vy)>260){const v=(d.vx*.55-d.vy*.83)/c.L;leva(c,lim(c.r.k+v*.22,c.K0,1),.7)}}});
  c.on('.c2','click',()=>{mexeu(c,2);if(c.r.k>.97)c.r.k=c.K0;leva(c,1,2.4*(1-c.r.k)+.4)});
  /* ---- quadro 3: caneta ---- */
  const t=c.fol=c.tela(544,122,{pai:c.$('.papel'),x:0,y:0});t.el.setAttribute('aria-label','Área para assinar');t.el.setAttribute('role','img');const g=t.g;g.lineCap=g.lineJoin='round';g.strokeStyle='#2E0711';
  const ns=document.createElementNS('http://www.w3.org/2000/svg','path');c.rub=RUBRICA.map(d=>{ns.setAttribute('d',d);const l=ns.getTotalLength(),n=Math.round(l/3.2),q=Array.from({length:n+1},(_,i)=>{const a=ns.getPointAtLength(l*i/n);return{x:a.x*.95+42,y:a.y*.95+2}});q.forEach((a,i)=>{const b=q[Math.max(0,i-3)],e=q[Math.min(n,i+3)],u=Math.atan2(a.y-b.y,a.x-b.x),v=Math.atan2(e.y-a.y,e.x-a.x);let r=Math.abs(v-u);if(r>3.14)r=6.28-r;a.r=r});let w=2.4;q.forEach((a,i)=>{w+=(lim(2.3+a.r*3.6,2.2,5.4)-w)*.22;a.w=w*Math.min(1,(i+3)/9)*Math.min(1,(n-i+2)/10)});return q});
  c.pinga=(a,b,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()};
  c.branco=()=>{g.clearRect(0,0,544,122);c.tinta=0};
  const local=e=>{const q=paraPalco(e);return{x:q.x-1288,y:q.y-454,t:e.timeStamp||performance.now()}};
  const risca=e=>{const q=local(e),o=c.cn;if(!o)return;const s={x:mix(o.x,q.x,.62),y:mix(o.y,q.y,.62)},ds=Math.hypot(s.x-o.x,s.y-o.y);if(ds<.6)return;const v=ds/Math.max(4,q.t-o.t),alvo=lim(5.8-v*2.4,2,5.6),w=mix(o.w,alvo,.3),m={x:(o.x+s.x)/2,y:(o.y+s.y)/2},n=Math.max(1,Math.ceil(ds/3));
   /* curva do meio anterior ao meio atual, com a espessura mudando aos poucos */
   let a=o.m;for(let i=1;i<=n;i++){const k=i/n,b={x:(1-k)*(1-k)*o.m.x+2*(1-k)*k*o.x+k*k*m.x,y:(1-k)*(1-k)*o.m.y+2*(1-k)*k*o.y+k*k*m.y};c.pinga(a,b,mix(o.w,w,k));a=b}c.cn={x:s.x,y:s.y,m,w,t:q.t};c.tinta+=ds};
  c.arrasta(t.el,{inicio(d){mexeu(c,3);if(!c.minha){c.branco();c.minha=true}const q=local(d.e);c.cn={...q,m:{x:q.x,y:q.y},w:3};c.pinga(q,{x:q.x+.1,y:q.y+.1},3.4)},move(d){for(const e of d.e.getCoalescedEvents?.()||[])risca(e);if(!d.e.getCoalescedEvents?.().length)risca(d.e)},solta(){const o=c.cn;c.cn=null;if(o&&c.tinta>90)feito(c,2)}});
  c.on('.limpa','click',()=>{mexeu(c,3);c.minha=true;c.branco();desfaz(c,2)});
  c.oks=c.$$('.ok path');c.sg=c.$('.sg');c.cf=c.$('.cf')},
 /* etapas da seta: Coletamos, Você acompanha, Entregamos */
 passo(c,n,o){if(!window.__cel?.pe)c.el.dataset.f=n;if(o.ja)return;if(n===1&&o.dir>0){if(c.fase==='aberta'){fecha(c);G.delayedCall(1,()=>sela(c))}mexeu(c,2);if(!c.feitos[1])leva(c,1,2.2)}if(n===2&&o.dir>0&&!c.minha){mexeu(c,3);const r={k:0};c.t3=G.to(r,{k:1,duration:1.7,delay:.35,ease:'sine.inOut',onUpdate:()=>rubrica(c,r.k),onComplete:()=>feito(c,2)})}},
 entra(c){const tl=G.timeline();c.el.dataset.f=0;c.fase='indo';c.feitos=[0,0,0];c.minha=false;c.t1=c.t2=c.t3=null;Object.assign(c.d,{e:0,d:0,s:0});c.portas();c.fitaVai();c.r.k=c.K0;c.anda();c.branco();c.c1.textContent=FECHAR;
  G.set(c.pim,{y:0,autoAlpha:0});G.set(c.b1,{opacity:0});G.set(c.selo,{autoAlpha:0});G.set(c.oks,{drawSVG:'0%',autoAlpha:0});G.set(c.cf,{drawSVG:'0%',autoAlpha:0});G.set(c.sg,{autoAlpha:1});G.set('.chip',{autoAlpha:1});G.set(c.c1,{autoAlpha:0});
  tl.add(c.titulo('h2',{dur:.95}),0).from('.qd',{autoAlpha:0,y:64,duration:.85,stagger:{each:.1,ease:'power1.out'}},.08).from(['.carro','.mp','.en'],{scale:1.12,duration:1.3,stagger:.1,ease:'sai'},.08)
   .from(c.$$('.t').flatMap((e,i)=>[e,c.$$('.x')[i]]),{autoAlpha:0,y:24,duration:.7,stagger:.05},.3);
  /* demonstração, uma vez: portas, van, rubrica. Quem mexe num quadro assume o lugar dela */
  if(calmo.matches){abre(c);rubrica(c,1)}else{
   c.t1=portasAbrem(c);
   c.t2=G.timeline().to(c.r,{k:.36,duration:1.5,ease:'passa',onUpdate:c.anda});
   const o={k:0};c.t3=G.timeline().to(o,{k:1,duration:1.7,ease:'sine.inOut',onUpdate:()=>rubrica(c,o.k)});
   tl.add(c.t1,.8).add(c.t2,2.9).add(c.t3,3.9)}
  return tl},
 quadro(c,t,dt){/* as portas são pintadas aqui também: se um quadro longo pular o fim da animação, nenhuma fica para trás */const z=c.d.e+c.d.d*7;if(z!==c.zp){c.zp=z;c.portas()}
  const k=1-Math.exp(-dt*6),o=c.ol,x=o.x,y=o.y;o.x=mix(x,calmo.matches?0:dedo.nx,k);o.y=mix(y,calmo.matches?0:dedo.ny,k);if(Math.abs(o.x-x)+Math.abs(o.y-y)>.0004){c.v3.style.perspectiveOrigin=`${(288+o.x*46).toFixed(1)}px ${(140+o.y*20).toFixed(1)}px`;const m=k=>`translate(${(-o.x*k).toFixed(2)}px,${(-o.y*k*.45).toFixed(2)}px)`;c.b0.style.transform=c.b1.style.transform=m(2);c.pks.forEach((e,i)=>{e.style.transform=m(PK[i][4])})}},
 fim(c){for(const t of[c.t1,c.t2,c.t3])t?.kill()}
});
const CURSO=146;
/* desenha a rubrica até k (0 a 1), sempre do zero, para não depender do quadro anterior */
function rubrica(c,k){const tot=c.rub.reduce((s,q)=>s+q.length,0);let n=Math.round(tot*k);c.fol.g.clearRect(0,0,544,122);for(const q of c.rub){const m=Math.min(q.length-1,n);for(let i=1;i<=m;i++)c.pinga(q[i-1],q[i],q[i].w);n-=q.length;if(n<=0)break}}
/* a pessoa mexeu no quadro n: a demonstração dele para onde está */
function mexeu(c,n){const t=c['t'+n];if(t){t.kill();c['t'+n]=null}}
function feito(c,i){if(c.feitos[i])return;c.feitos[i]=1;G.set(c.oks[i],{autoAlpha:1});G.fromTo(c.oks[i],{drawSVG:'0%'},{drawSVG:'100%',duration:.45,ease:'power2.out'});
 if(c.feitos.every(Boolean)){const v=c.van;G.timeline({delay:.4}).to(v,{farol:.08,facho:0,duration:.08,repeat:5,yoyo:true}).to(v,{farol:1,facho:1,duration:.12}).fromTo(c.oks,{scale:1},{scale:1.22,transformOrigin:'50% 50%',duration:.18,stagger:.07,yoyo:true,repeat:1,ease:'power2.out'},0)}}
function desfaz(c,i){c.feitos[i]=0;G.to(c.oks[i],{autoAlpha:0,duration:.2})}
/* quadro 1: as portas abrem e as embalagens entram uma a uma */
function portasAbrem(c){const tl=G.timeline().to(c.d,{d:1,duration:.85,ease:'passa',onUpdate:c.portas},0).to(c.d,{e:1,duration:.8,ease:'passa'},.1);
 c.pim.forEach((e,i)=>{const t=.55+i*.2;tl.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.14,ease:'none'},t).fromTo(e,{y:-70},{y:0,duration:.42,ease:'power2.in'},t).to(e,{y:-5,duration:.09,ease:'power2.out',yoyo:true,repeat:1},t+.42).to(c.b1,{opacity:(i+1)/4,duration:.22,ease:'none'},t+.3)});
 return tl.add(()=>{c.fase='aberta';c.c1.textContent=FECHAR}).to(c.c1,{autoAlpha:1,duration:.25})}
/* depois de lacrada: tira o lacre e abre com a carga já dentro */
function abre(c){mexeu(c,1);G.killTweensOf(c.d);c.fase='indo';desfaz(c,0);if(calmo.matches){c.t1=portasAbrem(c).progress(1);return}
 c.t1=G.timeline().to(c.c1,{autoAlpha:0,duration:.18},0).to(c.d,{s:0,duration:.3,ease:'passa',onUpdate:c.fitaVai},0).to(c.selo,{autoAlpha:0,duration:.16},.2).set(c.sg,{autoAlpha:1},.4).set(c.cf,{autoAlpha:0},.4).to(c.d,{d:1,duration:.75,ease:'passa',onUpdate:c.portas},.3).to(c.d,{e:1,duration:.7,ease:'passa'},.4)
  .add(()=>{c.fase='aberta';c.c1.textContent=FECHAR}).to(c.c1,{autoAlpha:1,duration:.25})}
/* fecha as portas e oferece o lacre */
function fecha(c){mexeu(c,1);G.killTweensOf(c.d);c.fase='indo';const tl=c.t1=G.timeline(),p=c.portas;
 tl.to(c.c1,{autoAlpha:0,duration:.18},0).to(c.d,{e:0,duration:.6,ease:'passa',onUpdate:p},.05).to(c.d,{d:0,duration:.64,ease:'passa',onUpdate:p},.16).fromTo(c.$('.carro'),{y:0},{y:2.5,duration:.07,yoyo:true,repeat:1},.74)
  .add(()=>{c.fase='pronta';c.c1.textContent='Arraste o lacre'},.85).to([c.selo,c.c1],{autoAlpha:1,duration:.25},.85).set(c.sg,{autoAlpha:1},.6).set(c.cf,{autoAlpha:0},.6).fromTo(c.puxa.firstChild,{scale:.86},{scale:1,duration:.5,ease:'back.out(3)'},.85);
 if(!calmo.matches)tl.add(()=>c.laco(()=>{c.t1=G.to(c.d,{s:.09,duration:.55,ease:'sine.inOut',repeat:5,yoyo:true,onUpdate:c.fitaVai})}),1.55);if(calmo.matches)tl.progress(1)}
/* fecha o lacre */
function sela(c){if(c.fase!=='pronta')return;mexeu(c,1);G.killTweensOf(c.d);c.fase='lacrada';c.t1=G.timeline().to(c.d,{s:1,duration:lim((1-c.d.s)*.5,.12,.5),ease:'power2.out',onUpdate:c.fitaVai}).fromTo(c.selo,{scale:1},{scale:1.07,duration:.09,yoyo:true,repeat:1,ease:'power2.out'}).fromTo('.carro',{y:0},{y:2.5,duration:.06,yoyo:true,repeat:1},'<').add(()=>feito(c,0),'<').to(c.sg,{autoAlpha:0,duration:.12},'<').set(c.cf,{autoAlpha:1},'<').fromTo(c.cf,{drawSVG:'0%'},{drawSVG:'100%',duration:.35,ease:'power2.out'},'<').to(c.c1,{autoAlpha:0,duration:.18},'<').add(()=>{c.c1.textContent=ABRIR},'+=.2').to(c.c1,{autoAlpha:1,duration:.25})}
/* quadro 2 */
function leva(c,k,dur){G.to(c.r,{k,duration:calmo.matches?.01:Math.max(.25,dur),ease:'freia',onUpdate:c.anda,onComplete:()=>{if(k===1)chegou(c)}})}
function chegou(c){if(c.feitos[1])return;feito(c,1);G.fromTo(c.$('.onda'),{scale:.8,opacity:.9,transformOrigin:'50% 50%'},{scale:2.6,opacity:0,duration:.9,ease:'power2.out',repeat:calmo.matches?0:1})}
