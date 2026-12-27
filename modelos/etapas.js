/* etapas.js: o que as telas com modelo 3D têm em comum: seis etapas, textos que trocam, rótulos presos às peças por linha fina e o carregamento.
   O modelo só é baixado quando a tela é montada e só vira WebGL na primeira entrada; até lá aparece uma imagem igual à primeira pose. */
import {G,medida,calmo,lim} from '../motor.js';
const NS='http://www.w3.org/2000/svg',novo=(t,c,h='')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
export const CSS=`
 .palco3d{position:absolute;left:calc(-1*var(--sx));top:calc(-1*var(--sy));width:calc(1920px + 2*var(--sx));height:calc(1080px + 2*var(--sy));
  background:linear-gradient(180deg,rgba(0,0,0,0) 66%,rgba(0,0,0,.38)),radial-gradient(2351px 1458px at calc(var(--sx) + var(--foco3d,1200px)) calc(var(--sy) + 486px),#801b25 0,#73181f 13.7%,#57111b 27.4%,#3b0a14 41.1%,#2b0610 54.8%,#22050c 70.4%,#1a0309 85.2%,#160307 100%)}
 .espera{position:absolute;left:var(--sx);top:var(--sy);width:1920px;height:1080px;pointer-events:none}
 .espera img{position:absolute;-webkit-mask-image:linear-gradient(90deg,transparent,#000 180px 1740px,transparent),linear-gradient(#000 1000px,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 180px 1740px,transparent),linear-gradient(#000 1000px,transparent);mask-composite:intersect}
 .modelo{position:absolute;inset:0;opacity:0}.mira{cursor:pointer}
 .pe3d{position:absolute;left:calc(-1*var(--sx));right:calc(-1*var(--sx));top:863px;bottom:calc(-1*var(--sy));background:linear-gradient(180deg,rgba(30,4,11,0),rgba(30,4,11,.86) 108px,rgba(30,4,11,.95) 230px);opacity:0;pointer-events:none}
 .etapas{display:flex;justify-content:space-between}
 .etapas button{position:relative;height:52px;padding:0 12px;font-size:24px;line-height:1;font-weight:560;color:var(--AP);white-space:nowrap;transition:color .2s}
 .etapas button::before{content:"";position:absolute;inset:-8px 0}
 .etapas button[aria-current=step]{color:var(--LU);font-weight:560}
 .etapas i{position:absolute;left:0;top:49px;width:100px;height:3px;background:var(--AM);transform-origin:0 50%}
 .etapas::before{content:"";position:absolute;left:0;right:0;top:50px;height:1.5px;background:var(--LU);opacity:.24}
 @media(hover:hover) and (pointer:fine){.etapas button:hover{color:var(--AM)}}
 .fala{pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
 .marcas{left:0;top:0;width:1920px;height:1080px;pointer-events:none!important}
 .marcas svg{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:visible}
 .marcas line{stroke:var(--LU);stroke-opacity:.6;stroke-width:1.5}.marcas circle{fill:var(--AM)}
 .marcas p{position:absolute;left:0;top:0;font-size:25px;line-height:1.3;color:var(--LU2)}
 .marcas p b{display:block;color:var(--LU);font-weight:650;font-size:28px}
 .marcas.geral p{font-size:27px}.marcas.geral p b{font-size:34px;font-stretch:115%;letter-spacing:-.03em;line-height:1.2;margin-bottom:.1em}.marcas.geral p:first-of-type b{color:var(--AM)}
 /* legenda embaixo de cada peça, sem linha */
 .marcas.sob p{padding:12px 16px 14px;border-radius:8px;background:rgba(20,4,10,.8);text-align:center;font-size:24px}.marcas.sob p b{font-size:32px;font-stretch:112%;letter-spacing:-.025em;line-height:1.2;color:var(--AM)}
 .marcas.sob.linha p{white-space:nowrap;padding:8px 14px 10px}.marcas.sob.linha p b{display:inline;margin-right:.45em;font-size:29px}
 .corte{font-size:24px;line-height:1.3;color:var(--AP);text-align:right}`;
/* op: {importa, passos[{nome,h,p,m}], geral{m}, titulo, frase, larg{etapa,geral}, lim(n,geral), reserva, espera, ultima}. ultima: última etapa que usa o modelo; as seguintes são mostradas pela própria tela */
export function etapas(op){const N=op.passos.length,U=op.ultima??N-1;return{op,
 monta(c){
  c.mod=op.importa();c.mod.catch(()=>0);
  const p3=c.p3=novo('div','palco3d',`<div class="espera">${op.espera}</div><div class="modelo" role="img" aria-label="${op.alt}"></div>`);c.fora.append(p3,c.pe3d=novo('div','pe3d'));c.molde=p3.lastChild;c.img=p3.firstChild;
  c.nav=c.$('.etapas');c.nav.innerHTML='<i></i>'+op.passos.map((s,i)=>`<button type="button" data-i="${i}">${s.nome}</button>`).join('');c.bts=[...c.nav.querySelectorAll('button')];c.risca=c.nav.firstChild;
  c.fala=c.$('.fala');c.h=c.fala.querySelector('h2');c.p=c.fala.querySelector('p');c.marcas=c.$('.marcas');c.fio=c.marcas.querySelector('svg');c.rot=[];c.geral=false;
  /* rótulos de uma etapa: nome em destaque, frase curta e a linha até a peça */
  c.rotula=()=>{const m=(c.geral?op.geral:op.passos[c.n]).m||[];c.marcas.querySelectorAll('p').forEach(e=>e.remove());c.fio.innerHTML='';c.marcas.classList.toggle('geral',c.geral);const sob=c.sob=c.geral?0:op.passos[c.n].sob||0;c.marcas.classList.toggle('sob',!!sob);c.marcas.classList.toggle('linha',!!sob.linha);const w=c.geral?op.larg.geral:sob?sob.w:op.larg.etapa;
   c.rot=m.map(([a,b,q])=>{const e=document.createElement('p');e.style.width=w+'px';e.innerHTML=`<b></b>`;e.firstChild.textContent=a;e.append(b);c.marcas.append(e);const l=document.createElementNS(NS,'line'),o=document.createElementNS(NS,'circle');o.setAttribute('r',6);if(q&&!sob)c.fio.append(l,o);return{e,l,o,q,h:e.offsetHeight}});c.rw=w;c.vis=0;G.set(c.marcas,{autoAlpha:0})};
  c.escreve=(h,p,ja)=>{const a=[c.h,c.p],f=()=>{c.h.innerHTML=h;c.p.innerHTML=p;c.fala.classList.toggle('etapa',c.n>0);op.texto?.(c,c.n);c.rotula()};G.killTweensOf(a);c.tt?.kill();if(ja||calmo.matches){f();G.set(a,{autoAlpha:1,y:0});return}
   c.tt=G.timeline().to(a,{autoAlpha:0,y:10,duration:.2,ease:'power1.out'}).add(f).fromTo(a,{autoAlpha:0,y:20},{autoAlpha:1,y:0,duration:.6,stagger:.07,ease:'sai'})};
  const marca=(i,ja)=>{c.bts.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));const b=c.bts[Math.max(0,i)];G.to(c.risca,{x:b.offsetLeft+12,scaleX:(b.offsetWidth-24)/100,opacity:i<0?0:1,duration:ja||calmo.matches?0:.45,ease:'passa',overwrite:true})};
  c.vaPara=(n,ja)=>{const daGeral=c.geral;c.auto?.kill();c.n=n;c.geral=false;const s=op.passos[n];marca(n,ja);G.to(c.marcas,{autoAlpha:0,duration:.15,overwrite:true});c.vis=0;c.escreve(n?s.h:op.titulo,n?s.p:op.frase,ja);
   G.to(c.pe3d,{opacity:op.escurece?.includes(n)?1:0,duration:ja?0:.5});if(n<=U)c.m?.ir(n,ja,daGeral?.62:1);op.muda?.(c,n,ja)};
  /* visão geral: a abertura do slide oficial, com todas as peças e os rótulos principais */
  c.vaGeral=ja=>{c.auto?.kill();if(op.dicaSome&&c._dica)G.to(c._dica,{autoAlpha:0,duration:.25,overwrite:true});c.n=0;c.geral=true;marca(-1,ja);G.to(c.marcas,{autoAlpha:0,duration:.15,overwrite:true});c.vis=0;c.rotula();G.to(c.pe3d,{opacity:0,duration:.4});op.muda?.(c,0,ja);const m=c.m;if(m)m.geral?m.geral(ja):m.ir(op.geral.p,ja)};
  const escolhe=n=>{if(n===c.passo&&n===c.n&&!c.geral)op.repete?.(c,n);else if(n===c.passo){c.usou();c.vaPara(n)}else c.irPasso(n)};
  c.on(c.bts,'click',(e,b)=>escolhe(+b.dataset.i));
  c.arrasta(p3,{eixo:'xy',inicio(){c.auto?.kill();c.m?.pega()},move(d){c.m?.gira(d.mx,d.my)},solta(d){const m=c.m;if(!m)return;m.solta();if(d.andou<6){const s=m.toca(d.x,d.y);if(s)op.toque?op.toque(c,s,escolhe):escolhe(s)}}});
  /* mãozinha quando há uma peça para clicar: confere no máximo oito vezes por segundo */
  let ult=0;p3.addEventListener('pointermove',e=>{if(!c.ativa||!c.m||e.buttons||e.pointerType==='touch')return;const n=performance.now();if(n-ult<120)return;ult=n;p3.classList.toggle('mira',!!c.m.toca((e.clientX-medida.ox)/medida.s,(e.clientY-medida.oy)/medida.s))});
  c.carrega=async()=>{if(c.m||c.indo)return;c.indo=true;try{const molde=c.molde,m=await(await c.mod).monta(molde,{medida,calmo});if(c.molde!==molde){m.descarta();return}/* a tela saiu da memória enquanto o modelo abria */c.m=m;if(c.viva)c.faz(()=>{c.acende()})}catch(e){console.warn('modelo 3D indisponível',e);c.semGL=true;c.img.innerHTML=op.reserva;c.nav.hidden=true;c.marcas.hidden=true}};
  c.acende=()=>{const m=c.m;m.liga();if(c.geral)m.geral?m.geral(true):m.ir(op.geral.p,true);else m.ir(Math.min(c.n,U),true);if(c.n<=U)op.muda?.(c,c.n,true);G.to(c.molde,{opacity:1,duration:.5,ease:'power1.inOut',delay:.05});G.to(c.img,{autoAlpha:0,duration:.4,ease:'none',delay:.5})};
  op.monta?.(c)},
 entra(c,{passo}){c.n=0;c.geral=false;c.vis=0;c.auto?.kill();c.tt?.kill();c.h.innerHTML=op.titulo;c.p.innerHTML=op.frase;c.fala.classList.remove('etapa','longa');op.texto?.(c,0);op.zera?.(c);G.set([c.h,c.p],{autoAlpha:1,y:0});c.rotula();G.set(c.pe3d,{opacity:0});
  c.bts.forEach((b,j)=>j?b.removeAttribute('aria-current'):b.setAttribute('aria-current','step'));G.set(c.risca,{x:c.bts[0].offsetLeft+12,scaleX:(c.bts[0].offsetWidth-24)/100,opacity:1});
  if(c.m){G.set(c.molde,{opacity:1});G.set(c.img,{autoAlpha:0});c.m.liga();c.m.ir(0,true)}else{G.set(c.molde,{opacity:0});G.set(c.img,{autoAlpha:1});c.depois(calmo.matches?.1:1.05,()=>{c.carrega()})}
  /* ninguém mexeu: a peça se abre sozinha e mostra o conjunto */
  if(!passo&&!op.semGeral){const espera=()=>{c.auto=c.depois(4.4,()=>{if(c.n||c.geral)return;c.m||c.semGL?c.vaGeral():espera()})};espera()}
  const tl=G.timeline().add(c.titulo(c.h),0).add(c.chega(c.p,{y:26}),.16).add(c.$('.lado')?c.chega('.lado',{y:30,passo:{each:.08,ease:'power1.out'}}):[],.26).add(c.chega('.etapas',{y:-18}),.34);op.entra?.(c,tl);return tl},
 passo(c,n,{ja}){c.vaPara(n,ja)},
 quadro(c,t,dt){const m=c.m;if(c.n>U){c.sono=(c.sono||0)+dt;if(c.sono>1.2)m?.dorme?.(true);op.quadro?.(c,t,dt);return}c.sono=0;if(!m)return;m.dorme?.(false);const pula=!!window.motor.pula;m.quadro(t,dt,pula);op.quadro?.(c,t,dt);
  const on=m.chegou&&m.defrente&&c.rot.length>0&&!c.tt?.isActive()?1:0;if(on!==c.vis){c.vis=on;c.faz(()=>{G.to(c.marcas,{autoAlpha:on,duration:on?.35:.18,ease:'none',overwrite:true})})}
  if(!on||pula)return;if(c.sob){for(const o of c.rot)o.e.style.transform=`translate(${(m.ancora(o.q).x-c.sob.w/2).toFixed(1)}px,${c.sob.y}px)`;return}const X=1848-c.rw,L=c.rot.map((q,i)=>{const a=q.q?m.ancora(q.q):{x:0,y:1080+i};return{q,ax:a.x,ay:a.y,y:0}}).sort((a,b)=>a.ay-b.ay);let pr=142;
  for(const o of L){o.y=o.q.q?Math.max(pr,o.ay-o.q.h*.5):pr;pr=o.y+o.q.h+27}
  for(let i=L.length-1,fim=op.lim(c.n,c.geral);i>=0;i--){const o=L[i];o.y=Math.min(o.y,fim-o.q.h);fim=o.y-27}
  for(const{q,ax,ay,y}of L){q.e.style.transform=`translate(${X}px,${y.toFixed(1)}px)`;if(!q.q)continue;const lx=X-21,ly=y+q.h*.27;for(const[k,v]of[['x1',ax],['y1',ay],['x2',lx],['y2',ly]])q.l.setAttribute(k,v.toFixed(1));q.o.setAttribute('cx',ax.toFixed(1));q.o.setAttribute('cy',ay.toFixed(1))}},
 mede(c){c.m?.mede();op.mede?.(c)},
 fim(c){op.fim?.(c);c.m?.desliga();c.p3.classList.remove('mira')}
}}
