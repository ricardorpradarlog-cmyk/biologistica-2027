/* evolucao: a linha do rodapé vira estrada, as barras a empurram para cima e a van guia sobe de 2022 a 2026.
   Arraste a van (ou clique numa barra): o ano embaixo dela acende. */
import {cena,G,Van,medida,lim,mix,num,calmo} from '../motor.js';
const ANOS=[['2022',2654972],['2023',2071073],['2024',2497842],['2025',3321631],['2026*',3882970]];
const BASE=826,K=430/3882970,L=320,PASSO=364,X=ANOS.map((_,i)=>72+i*PASSO),CX=X.map(x=>x+L/2),TOPO=ANOS.map(([,v])=>BASE-v*K),VAO=9,PLANO=24,LARG=170,RODA=.322*LARG;
const suave=t=>t*t*(3-2*t);
/* altura da estrada em x: patamar no meio de cada barra e curva suave entre um ano e outro */
const alt=(R,x)=>{if(x<=CX[0])return R[0];if(x>=CX[4])return R[4];const i=Math.min(3,(x-CX[0])/PASSO|0),t=lim((x-CX[i]-PLANO)/(PASSO-2*PLANO),0,1);return R[i]+(R[i+1]-R[i])*suave(t)};
const f=n=>n.toFixed(1);
/* a mesma curva em Bézier: controles a 1/3 e 2/3 dão exatamente a função acima */
function estrada(R,ate=3600){let d=`M-1200 ${f(R[0])}`;for(let i=0;i<4;i++){const a=CX[i]+PLANO,b=CX[i+1]-PLANO,q=(b-a)/3;if(ate<=a)break;d+=`L${a} ${f(R[i])}`;if(ate>=b){d+=`C${f(a+q)} ${f(R[i])} ${f(b-q)} ${f(R[i+1])} ${b} ${f(R[i+1])}`;continue}
   const t=(ate-a)/(b-a),y0=R[i],h=R[i+1]-y0;/* recorta a curva em t */d+=`C${f(a+q*t)} ${f(y0)} ${f(a+2*q*t)} ${f(y0+h*t*t)} ${f(ate)} ${f(y0+h*suave(t))}`;return d}return d+`L${f(ate)} ${f(alt(R,ate))}`}
function barra(R,i){const x0=X[i],x1=x0+L,T=y=>Math.min(BASE,Math.max(R[i]+VAO,y+VAO));let d=`M${x0} ${BASE}`,p=[];for(let x=x0;x<=x1;x+=x<CX[i]-PLANO-1||x>=CX[i]+PLANO?(x1-x0)/32:PLANO*2)p.push([x,T(alt(R,x))]);p.push([x1,T(alt(R,x1))]);
  /* canto cortado pela estrada não leva arredondamento */const canto=y=>Math.min(y>R[i]+VAO+1.5?1:6,BASE-y),r=canto(p[0][1]),q=canto(p[p.length-1][1]);d+=`L${x0} ${f(p[0][1]+r)}Q${x0} ${f(p[0][1])} ${x0+r} ${f(p[0][1])}`;for(const[a,b]of p)if(a>x0+r&&a<x1-q)d+=`L${f(a)} ${f(b)}`;const u=p[p.length-1][1];return d+`L${x1-q} ${f(u)}Q${x1} ${f(u)} ${x1} ${f(u+q)}L${x1} ${BASE}Z`}
cena({id:'evolucao',nome:'Volumes por ano',vanLivre:true,
 html:`<h2 class="a" style="left:72px;top:84px;width:1300px;font-size:92px"><span class="pc">17%</span> mais volumes que<br>em 2025, em 11 meses.</h2>
 <p class="a sub" style="left:1240px;top:196px;width:608px">Volumes transportados por ano</p>
 <svg class="a graf" width="1920" height="1080" viewBox="0 0 1920 1080" aria-hidden="true"><defs><linearGradient id="ev-m" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="390" y2="${BASE}"><stop offset="0" stop-color="#7E3343" stop-opacity=".62"/><stop offset="1" stop-color="#7E3343" stop-opacity=".1"/></linearGradient></defs>
  <path class="morro" fill="url(#ev-m)"/>${ANOS.map(()=>'<path class="b" fill="#7E3343"/><path class="o" fill="#F2A64A" opacity="0"/>').join('')}
  <path class="via" stroke="#FFF1D2" stroke-opacity=".34" stroke-width="3" fill="none"/><path class="feita" stroke="#F2A64A" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
 ${ANOS.map(([a,v],i)=>`<button type="button" class="a col" aria-label="${a.replace('*','')}: ${num(v)} volumes" style="left:${X[i]}px;top:300px;width:${L}px;height:586px"></button><b class="a larga val" style="left:${X[i]+24}px;top:0">${num(v)}</b><p class="a ano" style="left:${X[i]}px;top:834px">${a}</p>`).join('')}
 <p class="a pe" style="left:900px;top:886px;width:948px">* 2026: janeiro a novembro. Os demais anos são completos.</p>`,
 css:`.ln-mask+.ln-mask{margin-top:-.34em}
 .pc{display:inline-block;white-space:nowrap}
 .sub{font-size:32px;line-height:1.36;color:var(--LU2);font-weight:600;text-align:right}
 .graf{left:0;top:0;overflow:visible;pointer-events:none}
 .val{font-size:56px;line-height:1.04;white-space:nowrap;transform-origin:0 0;pointer-events:none}
 .ano{font-size:30px;line-height:1.36;font-weight:500;pointer-events:none}.ano.on{font-weight:700}
 .pe{font-size:24px;line-height:1.36;color:var(--AP);text-align:right}
 .col{border-radius:6px}`,
 monta(c){Object.assign(c,{e:{x:CX[0],w:150,p:[0,0,0,0,0]},R:[0,0,0,0,0],a:[0,0,0,0,0],h:[0,0,0,0,0],b:c.$$('.b'),o:c.$$('.o'),val:c.$$('.val'),anos:c.$$('.ano'),via:c.$('.via'),feita:c.$('.feita'),morro:c.$('.morro')});
  c.ano=x=>lim(Math.round((x-CX[0])/PASSO),0,4);
  c.leva=(i,v=0)=>{const d=Math.abs(CX[i]-c.e.x);G.killTweensOf(c.e,'x');G.to(c.e,{x:CX[i],duration:calmo.matches?.01:v?lim(d/700,.45,.95):lim(d/950,.55,1.55),ease:v?'freia':'power2.inOut'})};
  /* arrastar a van: o x é do dedo, o y e a inclinação são da estrada */
  c.arrasta(c.van.el,{eixo:'x',inicio(){G.killTweensOf(c.e,'x');G.killTweensOf(c.van,'farol,facho');c.van.farol=c.van.facho=1;c.x0=c.e.x;c.solta=false},
   move(d){let x=c.x0+d.dx;if(x<CX[0])x=CX[0]-130*(1-Math.exp((x-CX[0])/170));if(x>CX[4])x=CX[4]+130*(1-Math.exp((CX[4]-x)/170));c.e.x=x},
   solta(d){if(d.andou<6){G.timeline().to(c.van,{farol:.1,facho:0,duration:.07,repeat:3,yoyo:true}).to(c.van,{farol:1,facho:1,duration:.1});c.leva(c.ano(c.e.x),1);return}c.leva(c.ano(c.e.x+lim(d.vx,-2600,2600)*.16),1)}});
  c.$$('.col').forEach((e,i)=>{c.on(e,'click',()=>{c.usou();c.leva(i)});c.on(e,'pointerenter',v=>{if(v.pointerType!=='touch')c.h[i]=1});c.on(e,'pointerleave',()=>{c.h[i]=0})})},
 entra(c,{dir}){const e=c.e,v=c.van;c.fuga?.solta();c.fuga=null;c.sinal='';c.a.fill(0);c.h.fill(0);e.p=[0,0,0,0,0];e.x=lim(v.x,150,460);e.w=v.w||150;c.nasce=v.y;v.opacidade=1;
  const pc=c.$('.pc');pc.textContent='17%';pc.style.width='';pc.style.width=Math.ceil(pc.getBoundingClientRect().width/medida.s)+'px';
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.9,passo:.08}),0).add(c.conta('.pc',17,{suf:'%',dur:1.1}),.05).from(c.$('.sub'),{autoAlpha:0,x:26,duration:.6},.24);
  ANOS.forEach(([,n],i)=>{const d=[.05,.2,.31,.43,.58][i];tl.to(e.p,{[i]:1,duration:.95,ease:'sai'},d);const o={v:0},b=c.val[i];b.textContent='0';tl.to(o,{v:n,duration:1.1,ease:'sai',onUpdate(){b.textContent=num(o.v)}},d).fromTo(b,{autoAlpha:0},{autoAlpha:1,duration:.35,ease:'power1.out'},d+.16).from(c.anos[i],{autoAlpha:0,y:14,duration:.5},d+.12)});
  /* a barra de 2022 levanta a van; depois ela percorre a estrada até 2026 */
  tl.to(e,{w:LARG,duration:.5},0).to(e,{x:CX[0],duration:.42,ease:'power2.out'},0).to(e,{x:CX[4],duration:1.62,ease:'power1.inOut'},.42).from(c.$('.pe'),{autoAlpha:0,duration:.6,ease:'power1.out'},1.1);
  c.dica('Arraste o carro',1250,300,{espera:2.7});return tl},
 quadro(c,t,dt){if(!c.ativa){c.fuga?.quadro(dt);return}const{e,R,a,h}=c,y0=1000;let s='';for(let i=0;i<5;i++){R[i]=mix(y0,TOPO[i]-VAO,e.p[i]);s+=R[i].toFixed(1)+','}
  /* a van: duas rodas na estrada, o corpo segue a inclinação */
  const g=RODA*e.w/LARG,ya=alt(R,e.x-g),yb=alt(R,e.x+g),v=c.van,k=calmo.matches?1:1-Math.exp(-dt*13);v.x=e.x;v.w=e.w;v.y=(ya+yb)/2-2.5*e.p[0];v.giro=Math.atan2(yb-ya,2*g)*57.2958;v.mira=0;
  if(s!==c.sinal){c.sinal=s;c.morro.setAttribute('d',estrada(R)+`L3600 ${BASE}L-1200 ${BASE}Z`);c.morro.style.opacity=lim((880-R[0])/200,0,1);c.via.setAttribute('d',estrada(R));for(let i=0;i<5;i++){const d=barra(R,i);c.b[i].setAttribute('d',d);c.o[i].setAttribute('d',d);c.val[i]._y=Math.max(TOPO[i],R[i]+VAO)+22;c.val[i]._n=1}c.fx=null}
  if(c.fx!==e.x){c.fx=e.x;c.feita.setAttribute('d',estrada(R,e.x))}
  /* o ano embaixo da van acende */
  const n=e.x>CX[0]-1||e.p[0]>.5?c.ano(e.x):0;if(n!==c.n){c.n=n;c.anos.forEach((q,i)=>q.classList.toggle('on',i===n))}
  for(let i=0;i<5;i++){const q=i===n?1:.2*h[i],w=c.val[i];if(Math.abs(a[i]-q)>.002)a[i]=mix(a[i],q,k);else if(a[i]!==q)a[i]=q;else if(!w._n)continue;w._n=0;c.o[i].setAttribute('opacity',a[i].toFixed(3));const z=lim((a[i]-.2)/.8,0,1),e2=suave(lim((a[i]-.42)/.2,0,1)),m=(p,r)=>Math.round(mix(p,r,e2));
   w.style.transform=`translate(0,${w._y.toFixed(1)}px) scale(${mix(.61,1,z).toFixed(4)})`;w.style.color=`rgb(${m(255,46)},${m(241,7)},${m(210,17)})`}},
 /* saída: uma van fica na estrada e some com a tela; a guia volta à linha vindo da esquerda, sem cruzar o ar */
 sai(c,{tl,para}){if(calmo.matches||para.def.vanLivre)return;const v=c.van,g=c.fuga=new Van(c.corpo,{w:v.w,x:v.x,y:v.y});g.poe({giro:v.giro});tl.to(g,{x:'+=210',duration:.5,ease:'power2.in'},0);v.poe({x:-240-medida.sx,y:1000,giro:0,w:150})},
 fim(c){c.fuga?.solta();c.fuga=null}
});
