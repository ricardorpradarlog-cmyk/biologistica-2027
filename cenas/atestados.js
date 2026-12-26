/* atestados: os papéis saem da van como cartas, pousam em fila e se abrem na lupa. */
import {cena,G,calmo} from '../motor.js';
import {abreLupa,fechaLupa} from '../lupa.js';
const A=[['opas','OPAS','Organização Pan-Americana da Saúde: 19 motos no Estado do Rio de Janeiro','Fevereiro de 2026'],
 ['gsh','Grupo GSH','24 motos dedicadas e cerca de 714 mil km por ano','Fevereiro de 2026'],
 ['dasa','Dasa','8.649 fretes entre 2020 e 2025','Abril de 2025'],
 ['sabin','Sabin','Transporte nacional, aéreo e rodoviário','Abril de 2025'],
 ['fiocruz','Fiocruz','24.203 envios em 2016, em todo o país','Julho de 2017']],GIRO=[-34,24,-19,28,-30],xi=i=>72+362*i;
cena({id:'atestados',nome:'Atestados de clientes',
 html:`<h2 class="a" style="left:72px;top:72px;width:1500px;font-size:92px">Quem contrata, atesta.</h2>
 <p class="a sub" style="left:74px;top:186px;width:1500px;font-size:32px;color:var(--AP)">Atestados de capacidade técnica emitidos em nome da Biologística.</p>
 ${A.map(([k,n,t,d],i)=>`<button class="a carta" type="button" style="left:${xi(i)}px" aria-label="Ampliar o atestado: ${n}"><i class="sb"></i><span class="pp"><img src="img/at_${k}.webp" alt="Atestado de capacidade técnica: ${n}"><i class="br"></i></span></button>
 <div class="a leg" style="left:${xi(i)}px"><h3>${n}</h3><p class="t">${t}</p><p class="d">${d}</p></div>`).join('')}`,
 css:`.carta{top:254px;width:328px;height:410px;cursor:zoom-in}.carta i,.pp{position:absolute;display:block}.carta:focus-visible{outline-offset:8px}
  .sb{inset:26px 10px -14px;border-radius:20px;background:rgba(12,2,6,.62);filter:blur(16px);opacity:.35}
  .pp{inset:0;border-radius:8px;background:var(--LU);overflow:hidden}.pp img{position:absolute;left:20px;top:14px;width:288px;height:382px;object-fit:contain}
  .br{left:-164px;top:-205px;width:656px;height:820px;background:radial-gradient(closest-side,rgba(255,255,255,.3),rgba(255,255,255,0));opacity:0;pointer-events:none}
  .leg{top:684px;width:340px;height:240px;pointer-events:none}.leg h3{font-size:38px;color:var(--AM)}.leg p{position:absolute;left:0;width:328px}.leg .t{top:50px;font-size:25px}.leg .d{top:202px;font-size:24px;color:var(--AP)}`,
 monta(c){c.ca=c.$$('.carta');c.le=c.$$('.leg');
  /* a carta sob o ponteiro vem à frente, inclina e pega luz; as vizinhas abrem espaço */
  const frente=(e,on)=>{const i=c.ca.indexOf(e);if(c.voando)return;c.ca.forEach((x,j)=>{const d=j-i;G.to(x,{x:on&&d?Math.sign(d)*Math.max(0,16-5*(Math.abs(d)-1)):0,scale:on&&!d?1.065:1,y:on&&!d?-3:0,duration:.4,ease:'power3.out',overwrite:'auto'});x.style.zIndex=on&&!d?3:1;G.to(x.firstChild,{opacity:on&&!d?.95:.35,y:on&&!d?16:0,duration:.4,overwrite:true})});G.to(e.querySelector('.br'),{opacity:on?1:0,duration:.3,overwrite:'auto'});c.le.forEach((x,j)=>G.to(x,{opacity:on&&j!==i?.55:1,y:on&&j===i?9:0,duration:.3,overwrite:'auto'}))};
  c.ca.forEach((e,i)=>{const br=e.querySelector('.br');let qx,qy;c.on(e,'pointerenter',ev=>{if(ev.pointerType==='touch')return;frente(e,1);qx=G.quickTo(br,'x',{duration:.4,ease:'power3'});qy=G.quickTo(br,'y',{duration:.4,ease:'power3'})});c.on(e,'pointermove',ev=>{if(ev.pointerType==='touch'||c.voando)return;if(!c.solta1){c.solta1=true}const r=e.getBoundingClientRect();qx?.(((ev.clientX-r.left)/r.width-.5)*328);qy?.(((ev.clientY-r.top)/r.height-.5)*410)});
   c.on(e,'pointerleave',()=>{frente(e,0);qx=qy=null});c.on(e,'focus',()=>{if(e.matches(':focus-visible'))frente(e,1)});c.on(e,'blur',()=>frente(e,0));
   c.on(e,'click',()=>{if(c.voando)return;frente(e,0);G.set(e,{rotationX:0,rotationY:0});abreLupa(c,{src:`img/at_${A[i][0]}.webp`,alt:`Atestado de capacidade técnica: ${A[i][1]}`,titulo:A[i][1],de:e.querySelector('img')})})});
  c.inclina(c.ca,{max:8})},
 entra(c,{dir}){const tl=G.timeline();c.voando=!calmo.matches;c.ca.forEach(e=>{e.style.zIndex=1});tl.add(c.titulo('h2',{dur:.95}),0).add(c.chega('.sub',{y:22}),.16);
  if(calmo.matches)return tl;tl.set(c.ca,{autoAlpha:0},0);
  /* cada papel sai da caçamba da van, sobe em arco e assenta */
  A.forEach((_,i)=>{const t=.2+[0,.1,.19,.29,.38][i];tl.add(()=>c.faz(()=>{const e=c.ca[i],v=c.van;v.varf-=26;const x0=v.x-22-(xi(i)+164),y0=v.y-34-459;e.style.zIndex=2+i;
    G.set(e,{transformPerspective:1300});G.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.08});G.fromTo(e,{x:x0},{x:0,duration:.98,ease:'power2.out'});G.fromTo(e,{y:y0},{y:0,duration:1.02,ease:'back.out(1.15)'});G.fromTo(e,{scale:.12},{scale:1,duration:.95,ease:'power2.out'});G.fromTo(e,{rotation:GIRO[i],rotationY:i%2?-70:70},{rotation:0,rotationY:0,duration:1.1,ease:'power3.out'})}),t);
   tl.fromTo(c.le[i],{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.6},t+.5)});
  tl.add(()=>{c.voando=false},1.62);c.dica('Clique para ampliar',1590,108,{icone:'clica',espera:2});return tl},
 fim(){fechaLupa()}
});
