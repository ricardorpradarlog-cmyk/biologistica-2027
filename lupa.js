/* lupa.js: amplia um documento a partir da miniatura. Rolagem e botões aproximam, arraste percorre, Esc fecha.
   abreLupa(c,{src,alt,titulo,de,giro}): c = cena, de = a imagem pequena de onde ele sai, giro = inclinação dela em graus.
   fechaLupa(): some na hora (chame no fim() da cena). Com ela aberta, setas e rolagem não chegam ao motor. */
import {G,palco,onde,paraPalco,medida,lim,mix,calmo,toque} from './motor.js';
let L=null;
const est=document.createElement('style');est.textContent=`
.lupa{position:absolute;inset:calc(-1*var(--sy) - 2px) calc(-1*var(--sx) - 2px);z-index:9;overflow:hidden;color:var(--LU);touch-action:none;cursor:zoom-in;outline:none!important}
.lupa.longe{cursor:grab}.lupa.pegando{cursor:grabbing}
.lupa .veu{position:absolute;inset:0;background:rgba(26,4,10,.965)}
.lupa .cx{position:absolute;left:calc(var(--sx) + 2px);top:calc(var(--sy) + 2px);width:0;height:0}
.lupa .doc{position:absolute;left:0;top:0;transform-origin:0 0;background:#fff}
.lupa h3{position:absolute;left:calc(var(--sx) + 74px);top:calc(var(--sy) + 58px);width:440px;font-size:44px;pointer-events:none}.lupa.deitada h3{width:1500px}
.lupa .modo{width:230px;margin-top:10px;font-size:24px;line-height:1.36;color:var(--AP);text-align:right;pointer-events:none}
.lupa .bts{position:absolute;right:calc(var(--sx) + 74px);top:calc(var(--sy) + 48px);display:flex;flex-direction:column;align-items:flex-end;gap:14px;cursor:default}
.lupa .bts .zz{width:68px;height:68px;border-radius:8px;background:#5A1F2C;transition:background-color .2s}
.lupa .bts svg{display:block;width:30px;height:30px;margin:auto;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round}
.lupa .pgs{position:absolute;left:calc(var(--sx) + 64px);bottom:calc(var(--sy) + 50px);padding:8px;border-radius:12px;background:#17030a;display:flex;align-items:center;gap:18px;cursor:default}.lupa .pgs p{min-width:196px;text-align:center;font-size:28px;font-weight:600}.lupa .pgs .zz{width:68px;height:68px;border-radius:8px;background:#5A1F2C}.lupa .pgs svg{display:block;width:30px;height:30px;margin:auto;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.lupa .zz:disabled{color:rgba(255,241,210,.35);cursor:default}
@media(hover:hover) and (pointer:fine){.lupa .zz:not(:disabled):hover{background:#7E3343}}
.lupa h3,.lupa .modo{transition:opacity .2s}.lupa.longe h3,.lupa.longe .modo{opacity:0}`;document.head.append(est);

export const lupaAberta=()=>!!L;
export function fechaLupa(){L?.some()}
export function abreLupa(c,{src,alt='',titulo='',de,giro=0,tam,pags}){if(window.__cel?.pe)return window.__cel.visor?.(src,alt,titulo,pags);
  if(L)L.some();const e=document.createElement('div');e.className='lupa';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.tabIndex=-1;e.setAttribute('aria-label',alt||titulo);
  e.innerHTML=`<div class="veu"></div><div class="cx"><img class="doc" alt=""></div><div class="cab"><h3 class="am"></h3></div><div class="bts"><button class="bt fx" type="button">Fechar</button><button class="zz mais" type="button" aria-label="Aproximar"><svg viewBox="0 0 30 30"><path d="M15 5v20M5 15h20"/></svg></button><button class="zz menos" type="button" aria-label="Afastar"><svg viewBox="0 0 30 30"><path d="M5 15h20"/></svg></button><p class="modo">${toque?'Abra os dedos para aproximar.':'Role para aproximar.'} Arraste para percorrer.</p></div>${pags?'<div class="pgs"><button class="zz pa" type="button" aria-label="Página anterior"><svg viewBox="0 0 30 30"><path d="M18 6 9 15l9 9"/></svg></button><p></p><button class="zz pp" type="button" aria-label="Próxima página"><svg viewBox="0 0 30 30"><path d="m12 6 9 9-9 9"/></svg></button></div>':''}`;
  const q=s=>e.querySelector(s),doc=q('.doc'),veu=q('.veu'),resto=[q('.cab'),q('.bts'),...(pags?[q('.pgs')]:[])],mais=q('.mais'),menos=q('.menos');q('h3').textContent=titulo;doc.alt=alt;doc.src=src;
  /* tamanho e lugar da miniatura, contando o jeito como ela encaixa a imagem */
  const nw=tam?.[0]||de.naturalWidth||1200,nh=tam?.[1]||de.naturalHeight||1700,r=onde(de),cob=getComputedStyle(de).objectFit==='cover',s0=(cob?Math.max:Math.min)(r.w/nw,r.h/nh),cx=r.x+r.w/2,cy=r.y+r.h/2;
  /* tamanho aberto: papel em pé ocupa a altura da tela; imagem deitada fica abaixo do título */
  const deitada=nw>nh,base=deitada?Math.min(1548/nw,912/nh):Math.min(1016/nh,1180/nw),W=nw*base,H=nh*base;Object.assign(doc.style,{width:W+'px',height:H+'px'});e.classList.toggle('deitada',deitada);
  const ini={k:s0/base,x:cx-nw*s0/2,y:cy-nh*s0/2,g:giro,cy:cob?(nh*s0-r.h)/2/s0*base:0,cx:cob?(nw*s0-r.w)/2/s0*base:0},fim={k:1,x:(deitada?Math.min(960,1620-W/2):960)-W/2,y:deitada?592-H/2:540-H/2,g:0,cx:0,cy:0};
  const a={...ini},t={...fim},MAX=Math.max(3.2,nw/W*2);let vivo=false,arr=null,foco=document.activeElement;
  const pinta=()=>{doc.style.transform=`translate(${a.x.toFixed(2)}px,${a.y.toFixed(2)}px) scale(${a.k.toFixed(5)}) translate(${W/2}px,${H/2}px) rotate(${a.g.toFixed(3)}deg) translate(${-W/2}px,${-H/2}px)`;doc.style.clipPath=a.cx+a.cy>.2?`inset(${a.cy.toFixed(1)}px ${a.cx.toFixed(1)}px)`:''};
  /* não deixa o papel fugir: centralizado quando cabe, preso às bordas quando é maior que a tela */
  const prende=o=>{const w=W*o.k,h=H*o.k,l=24-medida.sx,R=1896+medida.sx,T=24-medida.sy,B=1056+medida.sy;return o.k<1.02?{x:fim.x,y:fim.y}:{x:w<=R-l?lim(o.x,l,R-w):lim(o.x,R-w,l),y:h<=B-T?lim(o.y,T,B-h):lim(o.y,B-h,T)}};
  const zoom=(k,px=960,py=540)=>{k=lim(k,1,MAX);const f=k/t.k;t.x=px-(px-t.x)*f;t.y=py-(py-t.y)*f;t.k=k;Object.assign(t,prende(t));mais.disabled=k>=MAX-.01;menos.disabled=k<=1.01;e.classList.toggle('longe',k>1.02)};
  /* documento de várias páginas: setas, botões ou o dedo para o lado */
  let pn=0;const folheia=n=>{if(!pags)return;n=lim(n,0,pags.length-1);if(n!==pn){pn=n;doc.src=pags[n];zoom(1);Object.assign(t,{x:fim.x,y:fim.y})}q('.pgs p').textContent=`Página ${pn+1} de ${pags.length}`;q('.pa').disabled=!pn;q('.pp').disabled=pn===pags.length-1};
  if(pags){q('.pa').onclick=()=>folheia(pn-1);q('.pp').onclick=()=>folheia(pn+1);for(const s of pags)new Image().src=s;requestAnimationFrame(()=>folheia(0))}
  const passo=(_,ms)=>{if(!c.viva||!c.ativa)return o.some();if(!vivo)return;const f=calmo.matches?1:1-Math.exp(-Math.min(ms,50)/1000*(arr?60:13));if(Math.abs(t.x-a.x)+Math.abs(t.y-a.y)+Math.abs(t.k-a.k)*900<.05)return;a.x=mix(a.x,t.x,f);a.y=mix(a.y,t.y,f);a.k=mix(a.k,t.k,f);pinta()};
  const tecla=ev=>{ev.stopImmediatePropagation();if(ev.ctrlKey||ev.metaKey||ev.altKey)return;const k=ev.key,p=90;if(k==='Escape'){ev.preventDefault();o.fecha()}else if(k==='+'||k==='='){ev.preventDefault();zoom(t.k*1.5)}else if(k==='-'){ev.preventDefault();zoom(t.k/1.5)}else if(pags&&(/^Page/.test(k)||t.k<1.02&&/^Arrow(Left|Right)$/.test(k))){ev.preventDefault();folheia(pn+(/Right|Down/.test(k)?1:-1))}else if(k.startsWith('Arrow')){ev.preventDefault();if(k==='ArrowUp')t.y+=p;if(k==='ArrowDown')t.y-=p;if(k==='ArrowLeft')t.x+=p;if(k==='ArrowRight')t.x-=p;Object.assign(t,prende(t))}
    else if(k==='Tab'){ev.preventDefault();const l=[...e.querySelectorAll('button:not(:disabled)')],i=l.indexOf(document.activeElement);l[(i<0?0:i+(ev.shiftKey?-1:1)+l.length)%l.length].focus()}else if(/^(Page|Home|End|Backspace)/.test(k)||(k==='Enter'||k===' ')&&!document.activeElement?.closest('.bts'))ev.preventDefault()};
  const rola=ev=>{ev.stopImmediatePropagation();ev.preventDefault();if(!vivo||ev.ctrlKey&&!ev.deltaY)return;const p=paraPalco(ev),d=lim(ev.deltaMode===1?ev.deltaY*24:ev.deltaY,-160,160);zoom(t.k*Math.exp(-d*.0034),p.x,p.y)};
  const dentro=ev=>!ev.target.closest('.bts,.pgs');
  /* dois dedos: pinça */
  const dedos=new Map();let pin=null;const meio=()=>{const[a,b]=[...dedos.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  e.addEventListener('pointerdown',ev=>{if(ev.button||!vivo||!dentro(ev))return;const p=paraPalco(ev);e.setPointerCapture(ev.pointerId);dedos.set(ev.pointerId,p);if(dedos.size===2){pin=meio();if(arr)arr.n=99;return}if(arr||dedos.size>1)return;arr={id:ev.pointerId,x:p.x,y:p.y,x0:p.x,n:0,vx:0,vy:0,t:performance.now(),fora:ev.target!==doc};if(t.k>1.02)e.classList.add('pegando')});
  e.addEventListener('pointermove',ev=>{if(dedos.has(ev.pointerId))dedos.set(ev.pointerId,paraPalco(ev));if(pin&&dedos.size===2){const m=meio();t.x+=m.x-pin.x;t.y+=m.y-pin.y;zoom(t.k*m.d/pin.d,m.x,m.y);pin=m;if(arr){const q=dedos.get(arr.id);if(q){arr.x=q.x;arr.y=q.y}}return}
    if(!arr||ev.pointerId!==arr.id)return;const p=paraPalco(ev),dx=p.x-arr.x,dy=p.y-arr.y,n=performance.now(),dt=Math.max(4,n-arr.t);arr.vx=mix(arr.vx,dx/dt,.5);arr.vy=mix(arr.vy,dy/dt,.5);arr.t=n;arr.n+=Math.hypot(dx,dy);arr.x=p.x;arr.y=p.y;
    const z={x:t.x+dx,y:t.y+dy,k:t.k},b=prende(z);t.x+=dx*(Math.abs(b.x-z.x)>1?.3:1);t.y+=dy*(Math.abs(b.y-z.y)>1?.3:1)});
  const solta=ev=>{dedos.delete(ev.pointerId);if(dedos.size<2)pin=null;if(!arr||ev.pointerId!==arr.id)return;const p=arr;arr=null;e.classList.remove('pegando');if(p.n<6&&ev.type==='pointerup'){if(p.fora&&t.k<1.05)return o.fecha();const m=paraPalco(ev);zoom(t.k<1.6?2.4:1,m.x,m.y);return}if(pags&&t.k<1.05&&Math.abs(p.x-p.x0)>90){folheia(pn+(p.x<p.x0?1:-1));Object.assign(t,{x:fim.x,y:fim.y});return}if(performance.now()-p.t<60){t.x+=p.vx*170;t.y+=p.vy*170}Object.assign(t,prende(t))};
  e.addEventListener('pointerup',solta);e.addEventListener('pointercancel',solta);
  q('.fx').onclick=()=>o.fecha();mais.onclick=()=>zoom(t.k*1.6);menos.onclick=()=>zoom(t.k/1.6);
  const limpa=()=>{G.ticker.remove(passo);removeEventListener('keydown',tecla,true);removeEventListener('wheel',rola,true);G.killTweensOf([a,veu,...resto]);e.remove();de.style.visibility='';if(L===o)L=null};
  const o=L={some:limpa,
    /* volta para o lugar de onde saiu */
    fecha(){if(o.indo)return;o.indo=true;vivo=false;arr=null;const n=onde(de);ini.x+=n.x-r.x;ini.y+=n.y-r.y;G.killTweensOf([a,veu,...resto]);c.faz(()=>{G.to(resto,{autoAlpha:0,duration:.15});G.to(veu,{opacity:0,duration:.34,ease:'power1.out'},0);G.to(a,{...ini,duration:calmo.matches?.01:.46,ease:'passa',onUpdate:pinta,onComplete(){limpa();foco?.focus?.({preventScroll:true})}})})}};
  addEventListener('keydown',tecla,true);addEventListener('wheel',rola,{capture:true,passive:false});G.ticker.add(passo);palco.append(e);de.style.visibility='hidden';pinta();menos.disabled=true;c.usou?.();
  c.faz(()=>{G.fromTo(veu,{opacity:0},{opacity:1,duration:.4,ease:'power2.out'});G.to(a,{...fim,duration:calmo.matches?.01:.62,ease:'passa',onUpdate:pinta,onComplete(){vivo=true;pinta()}});G.fromTo(resto,{autoAlpha:0},{autoAlpha:1,duration:.3,delay:calmo.matches?0:.34})});
  e.focus({preventScroll:true});return o}
