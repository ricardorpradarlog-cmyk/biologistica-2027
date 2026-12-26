/* documentos: uma lupa de vidro lê os papéis. Ela mostra sozinha a validade de cada um e depois segue o ponteiro. */
import {cena,G,dedo,mix,calmo} from '../motor.js';
import {abreLupa,fechaLupa} from '../lupa.js';
const Z=2.4,R=150,PX=800,PY=72;                                   // aumento, raio da lente, canto do painel
/* documento: lugar no painel e ponto onde está escrita a validade (px do palco) */
const D=[{x:32,y:87,alvo:[1141,322],alt:'Alvará sanitário de Santa Luzia, com dados pessoais borrados',t:'Alvará sanitário'},{x:532,y:87,alvo:[1717,304],alt:'Laudo de ensaio 092/24/B da caixa de 17 litros',t:'Laudo da caixa de 17 litros'}],LD=484,AD=684;
const LUPA='<svg class="mg" viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="17" r="12"/><path d="m26 26 9 9M17 12v10M12 17h10"/></svg>';
cena({id:'documentos',nome:'Documentos para a Qualidade',
 html:`<h2 class="a" style="left:72px;top:84px;width:760px;font-size:88px">Documentos<br>prontos para a<br>sua Qualidade.</h2>
 <i class="a fio" style="top:412px"></i><button class="a it" type="button" data-d="0" style="top:415px;height:174px"><b class="larga">Alvará sanitário</b><span>Santa Luzia/MG, com autorizações da ANVISA. Válido até 14/07/2027</span>${LUPA}</button>
 <i class="a fio" style="top:590px"></i><button class="a it" type="button" data-d="1" style="top:593px;height:146px"><b class="larga">Laudo da caixa de 17 litros</b><span>Nº 092/24/B. Válido até 19/07/2027</span>${LUPA}</button>
 <i class="a fio" style="top:740px"></i><div class="a it so" style="top:743px;height:140px"><b class="larga">Laudo da caixa de 8 litros</b><span>Nº 092/24/A. Válido até 19/07/2027</span></div>
 <div class="a painel"></div>
 ${D.map((d,i)=>`<button class="a doc" type="button" data-dedo data-d="${i}" style="left:${PX+d.x}px;top:${PY+d.y}px" aria-label="Ampliar: ${d.t}"><img src="img/d${i+1}.webp" alt="${d.alt}"></button>`).join('')}
 <div class="a lente" aria-hidden="true"><div class="plano">${D.map((d,i)=>`<img src="img/d${i+1}.webp" alt="" style="left:${d.x*Z}px;top:${d.y*Z}px">`).join('')}</div><i></i></div>`,
 css:`.fio{left:72px;width:660px;height:2px;background:rgba(255,241,210,.22)}
  .it{left:72px;width:660px;text-align:left}.it b{position:absolute;left:0;top:17px;font-size:36px;color:var(--AM)}.it span{position:absolute;left:0;top:65px;width:660px;font-size:28px;line-height:1.36;color:var(--LU)}.it .mg{position:absolute;right:4px;top:14px;width:40px;height:40px;fill:none;stroke:var(--AM);stroke-width:3.4;stroke-linecap:round;opacity:.75;transition:opacity .2s}
  @media(hover:hover) and (pointer:fine){.it:hover .mg{opacity:1}}
  .painel{left:${PX}px;top:${PY}px;width:1048px;height:858px;border-radius:8px;background:#481623}
  .doc{width:${LD}px;height:${AD}px;cursor:none;touch-action:none}.doc img{width:100%;height:100%;object-fit:contain}.doc:focus-visible{outline-offset:6px}
  .lente{left:0;top:0;width:${2*R}px;height:${2*R}px;border-radius:50%;overflow:hidden;background:#481623;border:4px solid var(--LU);box-shadow:0 14px 34px rgba(12,2,6,.5);visibility:hidden;pointer-events:none!important}
  .plano{position:absolute;left:-4px;top:-4px;width:0;height:0}.plano img{position:absolute;width:${LD*Z}px;height:${AD*Z}px;max-width:none}
  .lente i{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 26px rgba(46,7,17,.34);background:radial-gradient(circle at 32% 20%,rgba(255,255,255,.38) 0,rgba(255,255,255,0) 30%)}`,
 monta(c){c.l={x:1141,y:322,tx:1141,ty:322,a:0};c.len=c.$('.lente');c.pl=c.$('.plano');c.docs=c.$$('.doc');
  const abre=i=>{c.modo='';solta(c);c.usou();abreLupa(c,{src:`img/d${i+1}.webp`,alt:D[i].alt,titulo:D[i].t,de:c.docs[i].firstChild})};
  c.docs.forEach((e,i)=>{
   c.on(e,'pointerenter',ev=>{if(ev.pointerType==='touch')return;para(c);c.usou();const novo=c.modo!=='dedo'&&c.l.a<.05;c.modo='dedo';c.sobe=0;if(novo){c.l.x=dedo.x;c.l.y=dedo.y}mostra(c,1)});
   c.on(e,'pointerleave',ev=>{if(ev.pointerType==='touch')return;if(c.modo==='dedo'){c.modo='';mostra(c,0)}});
   /* no toque, a lente anda acima do dedo para não ficar escondida */
   c.on(e,'pointerdown',ev=>{if(ev.pointerType!=='touch')return;para(c);c.usou();c.modo='dedo';c.sobe=170;mostra(c,1)});
   c.on(e,'pointerup',ev=>{if(ev.pointerType==='touch'&&c.modo==='dedo'){c.modo='';mostra(c,0)}});c.on(e,'pointercancel',()=>{if(c.modo==='dedo'){c.modo='';mostra(c,0)}});
   c.on(e,'click',()=>abre(i));c.on(e,'focus',()=>{if(e.matches(':focus-visible'))foca(c,i)});c.on(e,'blur',()=>solta(c))});
  /* passar no item do texto leva a lente até a validade do documento dele */
  c.$$('button.it').forEach((e,i)=>{c.on(e,'pointerenter',ev=>{if(ev.pointerType!=='touch'){c.usou();foca(c,i)}});c.on(e,'pointerleave',()=>solta(c));c.on(e,'focus',()=>{if(e.matches(':focus-visible'))foca(c,i)});c.on(e,'blur',()=>solta(c));c.on(e,'click',()=>abre(i))})},
 entra(c){const tl=G.timeline();G.set(c.docs,{transformPerspective:1500,transformOrigin:'100% 50%'});c.modo='';c.sobe=0;c.demo=null;Object.assign(c.l,{x:1010,y:440,tx:1010,ty:440,a:0});c.ult=-1;
  tl.add(c.titulo('h2',{dur:.95,passo:.085}),0).from('.fio',{scaleX:0,transformOrigin:'0 50%',duration:.8,stagger:.09},.24).from('.it',{autoAlpha:0,y:24,duration:.7,stagger:.09},.32)
   .from('.painel',{autoAlpha:0,x:90,duration:.8},.06).from(c.docs,{autoAlpha:0,x:230,rotationY:-52,duration:1.05,stagger:.13},.14);
  /* uma leitura sozinha: a validade do alvará, depois a do laudo */
  if(!calmo.matches)tl.add(c.demo=G.timeline().to(c.l,{a:1,duration:.4,ease:'sai'},0).fromTo(c.l,{tx:1010,ty:470},{tx:D[0].alvo[0],ty:D[0].alvo[1],duration:1.1,ease:'passa'},0).to(c.l,{tx:D[1].alvo[0],ty:D[1].alvo[1],duration:1.15,ease:'passa'},2.35).to(c.l,{a:0,duration:.35,ease:'power2.out'},4.9),1.45);
  c.dica('Passe o mouse para ler',1192,858,{icone:'arrasta',espera:3});return tl},
 quadro(c,t,dt){const l=c.l;if(c.modo==='dedo'){l.tx=dedo.x;l.ty=dedo.y-c.sobe}const k=1-Math.exp(-dt*(c.modo==='dedo'?30:14));l.x=mix(l.x,l.tx,k);l.y=mix(l.y,l.ty,k);
  if(l.a<.004){if(c.ult!==0){c.len.style.visibility='hidden';c.ult=0}return}c.ult=1;const s=c.len.style;s.visibility='visible';s.opacity=l.a.toFixed(3);s.transform=`translate(${(l.x-R).toFixed(1)}px,${(l.y-R).toFixed(1)}px) scale(${mix(.86,1,l.a).toFixed(4)})`;c.pl.style.transform=`translate(${(R-(l.x-PX)*Z).toFixed(1)}px,${(R-(l.y-PY)*Z).toFixed(1)}px)`},
 fim(){fechaLupa()}
});
const mostra=(c,a)=>G.to(c.l,{a,duration:a?.28:.2,ease:a?'sai':'power2.out',overwrite:'auto'});
/* para a leitura automática */
function para(c){c.demo?.kill();c.demo=null;G.killTweensOf(c.l)}
/* destaca o documento i e leva a lente até a validade */
function foca(c,i){para(c);const nova=c.l.a<.05;c.modo='foco';const[x,y]=D[i].alvo;c.l.tx=x;c.l.ty=y;if(nova){c.l.x=x-70;c.l.y=y+110}mostra(c,1);c.docs.forEach((e,j)=>G.to(e,{opacity:j===i?1:.32,duration:.3,overwrite:'auto'}))}
function solta(c){if(c.modo==='foco')c.modo='';if(c.modo!=='dedo'){para(c);mostra(c,0)}G.to(c.docs,{opacity:1,duration:.3,overwrite:'auto'})}
