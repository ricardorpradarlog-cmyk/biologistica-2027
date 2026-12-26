/* diretrizes: tipografia que responde. A linha dos valores é um acordeão: a palavra sob o mouse engorda e alarga, as vizinhas cedem o lugar,
   e a soma é sempre a mesma, de x 72 a 1848. As larguras são medidas uma vez; por quadro só se faz conta. */
import {cena,G,dedo,lim,mix,calmo} from '../motor.js';
const VAL=['Ética','Comprometimento','Pessoas','Respeito','Inovação'],X0=72,LT=1776,VAO=42,S=LT-4*VAO,F=84,Y=768,N=56;   // N passos entre fina e larga: as mesmas instâncias da fonte são reaproveitadas
const eixo=k=>`"wght" ${Math.round(300+550*Math.pow(k,.72))},"wdth" ${(75+50*k).toFixed(1)}`,suave=t=>t*t*(3-2*t);
cena({id:'diretrizes',nome:'Diretrizes',
 html:`<h2 class="a" style="left:72px;top:84px;width:1400px;font-size:104px">Nossas diretrizes.</h2>
 <i class="a fio" style="left:72px"></i><h3 class="a t" style="left:72px">Missão</h3>
 <p class="a mv" style="left:72px">Prestar serviços logísticos de excelência, com soluções inovadoras que agreguem valor para nossos clientes, investidores, colaboradores e sociedade, gerando parcerias saudáveis e duradouras.</p>
 <i class="a fio" style="left:1004px"></i><h3 class="a t" style="left:1004px">Visão</h3>
 <p class="a mv" style="left:1004px">Ser reconhecido como o melhor e mais completo operador logístico no segmento de transporte de materiais biológicos e correlatos, consolidando a posição de principal prestador de serviços em sua área de atuação no mercado nacional.</p>
 <p class="a rot" id="dt-v" style="left:72px;top:704px">Valores</p>
 <div class="a linha" role="list" aria-labelledby="dt-v" style="left:${X0}px;top:${Y}px">${VAL.map(p=>`<span class="pal" role="listitem" aria-label="${p}">${[...p].map(l=>`<i aria-hidden="true">${l}</i>`).join('')}</span>`).join('')}</div>
 <i class="a base" style="left:${X0}px;top:880px"></i><i class="a cursor" style="left:${X0}px;top:879px"></i>
 <div class="a faixa" style="left:0;top:672px;width:1920px;height:252px"></div>`,
 css:`.ln-mask+.ln-mask{margin-top:-.34em}
 .fio{top:250px;width:844px;height:3px;background:var(--AM);transform-origin:0 50%}
 .t{top:282px;font-size:52px;color:var(--AM)}.mv{top:362px;width:836px;font-size:32px;line-height:1.36}.mv .ln-mask{padding:0 0 .1em;margin:0 0 -.1em}
 .rot{font-size:28px;line-height:1.36;color:var(--AP);font-weight:600}
 .linha{width:${LT}px;height:${Math.round(F*1.24)}px;pointer-events:none}.pal{position:static;color:var(--LU)}
 .pal i{position:absolute;left:0;top:0;font-style:normal;font-size:${F}px;line-height:1.24;letter-spacing:-.025em;white-space:nowrap}
 .base{width:${LT}px;height:2px;background:rgba(255,241,210,.26);transform-origin:0 50%}.cursor{width:${LT}px;height:4px;border-radius:2px;background:var(--AM);transform-origin:0 50%}
 .faixa{margin-left:calc(-1*var(--sx));padding:0 var(--sx);box-sizing:content-box;cursor:default!important}`,
 monta(c){c.l=[];c.$$('.pal').forEach((p,j)=>{for(const e of p.children)c.l.push({e,j,q:-1})});c.pal=c.$$('.pal');c.cursor=c.$('.cursor');Object.assign(c,{f:[0,0,0,0,0],xs:new Float32Array(c.l.length),w:new Float32Array(c.l.length),k:new Float32Array(c.l.length),mx:960,am:0,ent:{v:0},vez:-1,rel:0,quieto:9,cx:[0,LT]});
  /* repouso: onde começa e termina a vez de cada palavra */
  c.arrasta('.faixa',{eixo:'x'})},
 mede(c){if(c.tab||!c.el.classList.contains('viva'))return;
  /* largura de cada letra em 15 pontos do caminho entre a fina e a larga, tudo numa leitura só */
  const d=document.createElement('div'),L=[...new Set(c.l.map(o=>o.e.textContent))],P=15;d.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;font-size:${F*4}px;letter-spacing:-.025em;line-height:1`;d.innerHTML=L.map(l=>Array.from({length:P},(_,i)=>`<b style='display:inline-block;font-variation-settings:${eixo(i/(P-1))}'>${l}</b>`).join('')).join('');c.corpo.append(d);
  const r=[...d.children].map(e=>e.offsetWidth/4);d.remove();c.tab={};L.forEach((l,i)=>{const o=new Float32Array(N+1);for(let k=0;k<=N;k++){const u=k/N*(P-1),a=Math.min(P-2,u|0);o[k]=mix(r[i*P+a],r[i*P+a+1],u-a)}c.tab[l]=o});for(const o of c.l)o.t=c.tab[o.e.textContent];
  c.soma=k=>{let s=0;for(const o of c.l)s+=lar(o,k);return s};c.min=c.soma(0);const b=acha(k=>c.soma(k),S);let x=0;c.divisa=[];VAL.forEach((_,j)=>{for(const o of c.l)if(o.j===j)x+=lar(o,b);c.divisa.push(x+VAO/2);x+=VAO})},
 entra(c){c.f=[0,0,0,0,0];c.am=0;c.vez=-1;c.rel=0;c.quieto=9;c.ent.v=calmo.matches?1:0;c.cx=[0,0];for(const o of c.l)o.q=-1;
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.95}),0);
  c.$$('.fio').forEach((e,i)=>tl.from(e,{scaleX:0,duration:1,ease:'passa'},.14+.12*i));tl.add(c.titulo('.t',{dur:.7,passo:.12}),.24);
  c.$$('.mv').forEach((e,i)=>tl.add(c.titulo(e,{dur:.72,passo:.05}),.34+.13*i));
  tl.from(c.$('.rot'),{autoAlpha:0,y:14,duration:.5},.72).to(c.ent,{v:1,duration:1.15,ease:'none'},.6).from(c.$('.base'),{scaleX:0,duration:1.1,ease:'passa'},.66);
  c.dica('Passe o mouse nos valores',1440,690,{icone:'arrasta',espera:3.4});return tl},
 quadro(c,t,dt){if(!c.tab)return;const seco=calmo.matches,{f,l,w,k,xs}=c,s1=seco?1:1-Math.exp(-dt*8.5),s2=seco?1:1-Math.exp(-dt*15);
  /* o mouse acorda a linha aos poucos, conforme chega perto */
  const perto=c.ativa&&dedo.dentro&&dedo.y<990?1-suave(lim((Math.abs(dedo.y-812)-78)/110,0,1)):0;c.mx=mix(c.mx,lim(dedo.x,X0,X0+LT)-X0,s2);
  if(perto>.5){if(c.quieto>.4)c.toques=(c.toques||0)+1;c.quieto=0;c.vez=-1;c.rel=0;if(c.ent.v>=1)c.usou()}else c.quieto+=dt;
  /* sem mouse: a vez passa sozinha de valor em valor */
  let alvo=-1;if(!seco&&c.ent.v>=1&&perto<.05&&c.quieto>2.6){c.rel+=dt;if(c.vez<0||c.rel>2.1){c.vez=(c.vez+1)%5;c.rel=0}alvo=c.vez}
  for(let j=0;j<5;j++){const a=j?c.divisa[j-1]:-1e4,b=j<4?c.divisa[j]:1e4,d=Math.max(a-c.mx,c.mx-b,-1e4),g=perto*suave(lim(.5-d/110,0,1));f[j]=mix(f[j],Math.max(g,alvo===j?.86:0),alvo>=0?1-Math.exp(-dt*4.2):s1)}
  /* peso de cada letra: a palavra inteira, com um pico macio onde o mouse está */
  const E=c.ent.v,abre=1-Math.pow(1-lim(E*1.02,0,1),3),ate=mix(c.min,S,abre);let sm=0;for(let i=0;i<l.length;i++){const d=(xs[i]-c.mx)/120,g=Math.exp(-d*d),q=f[l[i].j];w[i]=q*mix(1,.74+.26*g,perto)+perto*g*.1*(1-q);sm+=lar(l[i],w[i])}
  let b=0,z=1;if(sm<ate)b=acha(v=>{let s=0;for(let i=0;i<l.length;i++)s+=lar(l[i],mix(v,1,w[i]));return s},ate);else z=acha(v=>{let s=0;for(let i=0;i<l.length;i++)s+=lar(l[i],w[i]*v);return s},ate);
  let x=0,j0=0,c0=0,c1=0,tot=0;for(let i=0;i<l.length;i++){k[i]=mix(b,1,w[i]*z);if(l[i].j!==j0){j0=l[i].j;x+=VAO}xs[i]=x+lar(l[i],k[i])/2;x+=lar(l[i],k[i])}
  /* a sobra do arredondamento vai para os vãos, e a linha fecha sempre em 1848 */
  const falta=E>=1?(LT-x)/4:0;x=0;j0=0;let ini=0;for(let i=0;i<l.length;i++){const o=l[i];if(o.j!==j0){const q=f[j0];c0+=q*ini;c1+=q*(x);tot+=q;j0=o.j;x+=VAO+falta;ini=x}const q=Math.round(k[i]*N),e=o.e.style;if(o.q!==q){o.q=q;e.fontVariationSettings=eixo(q/N)}
   const p=seco?1:suave(lim(E*2.1-i*.026,0,1)),T=`translate(${x.toFixed(2)}px,${((1-p)*64).toFixed(1)}px)`;if(o.T!==T){o.T=T;e.transform=T}if(o.p!==p){o.p=p;e.opacity=p}x+=lar(o,k[i])}
  {const q=f[4];c0+=q*ini;c1+=q*x;tot+=q}
  for(let j=0;j<5;j++){const v=suave(lim(f[j],0,1)),C=`rgb(${Math.round(mix(255,242,v))},${Math.round(mix(241,166,v))},${Math.round(mix(210,74,v))})`;if(c.pal[j]._c!==C){c.pal[j]._c=C;c.pal[j].style.color=C}}
  /* o traço âmbar acompanha a palavra em foco */
  const op=lim(tot*1.6,0,1);if(tot>.02){c.cx[0]=c0/tot;c.cx[1]=c1/tot}const T=`translateX(${c.cx[0].toFixed(1)}px) scaleX(${(Math.max(0,c.cx[1]-c.cx[0])/LT).toFixed(5)})`;if(c.cT!==T){c.cT=T;c.cursor.style.transform=T}if(c.cO!==op){c.cO=op;c.cursor.style.opacity=op}}
});
/* largura de uma letra no ponto k (0 fina, 1 larga), por interpolação na tabela */
function lar(o,k){const u=k*N,a=Math.min(N-1,u|0);return o.t[a]+(o.t[a+1]-o.t[a])*(u-a)}
/* acha o ponto em que a soma cresce até o alvo */
function acha(g,alvo){let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;g(m)<alvo?a=m:b=m}return(a+b)/2}
