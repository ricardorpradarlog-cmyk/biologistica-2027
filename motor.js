/* motor.js: palco de 1920x1080, navegação, van guia na linha do bioritmo e os ajudantes das cenas. */
import {Van} from './van.js';
export {Van};
export const G=window.gsap;
G.registerPlugin(window.CustomEase,window.MotionPathPlugin,window.DrawSVGPlugin,window.SplitText,window.InertiaPlugin,window.Physics2DPlugin);
CustomEase.create('sai','.16,.84,.24,1');      // entradas: rápida no começo, assenta no fim
CustomEase.create('passa','.62,0,.14,1');      // deslocamentos na tela
CustomEase.create('freia','.22,.6,.12,1');     // van chegando: freada longa
G.defaults({ease:'sai',duration:.7});G.ticker.lagSmoothing(400,33);

export const calmo=matchMedia('(prefers-reduced-motion:reduce)');
export const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
export const num=(v,dec=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
const $=s=>document.querySelector(s),novo=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};

/* ---------- palco ---------- */
export const palco=$('#palco'),medida={s:1,ox:0,oy:0,sx:0,sy:0,cobre:1};
const cel=window.__cel||{};export const toque=!!cel.toque;      // celular e tablet (ver index.html)
/* celular em pé: o palco vira uma janela no alto da tela e mostra só uma parte da cena. cam: x, y e w em px do palco; L e A, a janela em px da tela */
let cam=null;const quadra=()=>{palco.style.transform=`translate(${medida.ox}px,${medida.oy}px) scale(${medida.s})`;palco.style.visibility=cel.pe&&cam&&!cam.A?'hidden':''};      // o que passa da janela fica atrás do painel (recorte negativo não funciona no Safari)
export function poeCamera(q){cam=q;mede()}
export function moveCamera(x,y){if(!cam||Math.abs(x-cam.x)+Math.abs(y-cam.y)<.1)return;cam.x=x;cam.y=y;medida.ox=-x*medida.s;medida.oy=-y*medida.s;quadra()}
function mede(){if(cel.pe&&cam){const s=cam.L/cam.w,h=cam.A/s;Object.assign(medida,{s,ox:-cam.x*s,oy:-cam.y*s,sx:Math.max(0,-cam.x,cam.x+cam.w-1920),sy:Math.max(0,-cam.y,cam.y+h-1080)})}
  else{const[W,H]=toque?[cel.w,cel.h]:[innerWidth,innerHeight],w=cel.on?H:W,h=cel.on?W:H,s=Math.min(w/1920,h/1080);
  Object.assign(medida,{s,ox:(w-1920*s)/2,oy:(h-1080*s)/2,sx:(w/s-1920)/2,sy:(h/s-1080)/2})}medida.cobre=Math.min(1.5,1+2*Math.max(medida.sx/1920,medida.sy/1080));
  quadra();
  const r=document.documentElement.style;r.setProperty('--cobre',medida.cobre);r.setProperty('--sx',medida.sx+'px');r.setProperty('--sy',medida.sy+'px');
  for(const c of C)if(c.viva)c.def.mede?.(c)}
export const paraPalco=e=>({x:(e.clientX-medida.ox)/medida.s,y:(e.clientY-medida.oy)/medida.s});
/* onde está um elemento, em px do palco */
export const onde=e=>{const r=e.getBoundingClientRect(),a=paraPalco({clientX:r.left,clientY:r.top});return{x:a.x,y:a.y,w:r.width/medida.s,h:r.height/medida.s}};
export const dedo={x:960,y:540,nx:0,ny:0,dentro:false};
/* ao trocar de tela com o mouse parado, nada acende sozinho: só vale quando a pessoa mexe de verdade */
let quieto=true,ux=-9,uy=-9;const guardados=[];
addEventListener('pointermove',e=>{const p=paraPalco(e),mexeu=e.pointerType!=='mouse'||Math.abs(e.clientX-ux)+Math.abs(e.clientY-uy)>=2;if(quieto&&!mexeu)return;ux=e.clientX;uy=e.clientY;
  dedo.x=p.x;dedo.y=p.y;dedo.nx=lim(p.x/960-1,-1.2,1.2);dedo.ny=lim(p.y/540-1,-1.2,1.2);dedo.dentro=true;
  if(quieto){quieto=false;for(const[c,x,f,v]of guardados.splice(0))if(c.ativa&&x.matches?.(':hover'))c.faz(()=>{f(v,x)})}},{passive:true,capture:true});
document.documentElement.addEventListener('pointerleave',()=>{dedo.dentro=false});

/* ---------- cenas ---------- */
const defs=new Map(),C=[],usadas=new Set();let atual=-1,tr=null;
export const cena=d=>{defs.set(d.id,d)};
const FICA=new Set(['def','i','id','nome','passos','passo','viva','motores']);      // o que sobra de uma tela quando ela sai da memória
const MAO={arrasta:'<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 25V12.5a3 3 0 0 1 6 0V22l8.4 1.7a4 4 0 0 1 3.1 4.6l-1.2 6.4A5 5 0 0 1 28.4 39H22a6 6 0 0 1-4.7-2.3L10.6 28a2.8 2.8 0 0 1 4.2-3.7Z"/><path d="M9 9 4.5 13 9 17M4.5 13H13M31 9l4.5 4L31 17m4.5-4H27"/></g></svg>',
 clica:'<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 25V12.5a3 3 0 0 1 6 0V22l8.4 1.7a4 4 0 0 1 3.1 4.6l-1.2 6.4A5 5 0 0 1 28.4 39H22a6 6 0 0 1-4.7-2.3L10.6 28a2.8 2.8 0 0 1 4.2-3.7Z"/><path d="M20 3v3M11 7l2 2M29 7l-2 2M8 15h3M29 15h3"/></g></svg>'};
class Cena{
  constructor(d,i){Object.assign(this,{def:d,i,id:d.id,nome:d.nome,passos:d.passos||0,passo:0,viva:false,motores:new Set()})}
  $(s){return this.el.querySelector(s)}
  $$(s){return[...this.el.querySelectorAll(s)]}
  _(a){return typeof a==='string'?this.$$(a):a==null?[]:a.nodeType||a===window?[a]:[...a]}
  get van(){return guia}
  get ativa(){return C[atual]===this}
  monta(){if(this.el)return;const d=this.def,e=this.el=novo('section','cena',`<div class="fundo"><div class="cobre">${d.fundo||''}</div></div><div class="corpo">${d.html||''}</div>`);
    e.id='cena-'+d.id;e.setAttribute('aria-label',d.nome);if(d.cor)e.style.setProperty('--cor',d.cor);
    if(d.css)document.head.append(this.folha=novo('style','',`#cena-${d.id}{${d.css}}`));
    $('#cenas').append(e);this.fora=e.firstChild;this.fundo=this.fora.firstChild;this.corpo=e.lastChild;d.monta?.(this)}
  /* tira da memória uma tela que ficou longe: desenhos, modelo 3D e imagens. Ela é montada de novo quando a pessoa voltar.
     Sem isso o celular enchia a memória lá pela tela 20 e recarregava a página, que voltava para a capa. */
  desmonta(){if(!this.el||this.viva||this.ativa)return;const tenta=f=>{try{f()}catch(e){}};tenta(()=>this.def.solta?.(this));for(const m of this.motores)tenta(()=>m.solta?.());this.motores.clear();tenta(()=>this.m?.descarta?.());
    for(const e of this.el.querySelectorAll('canvas'))tenta(()=>{(e.getContext('webgl')||e.getContext('webgl2'))?.getExtension('WEBGL_lose_context')?.loseContext();e.width=e.height=0});
    for(const e of this.el.querySelectorAll('img'))e.removeAttribute('src');this.folha?.remove();this.el.remove();for(const k of Object.keys(this))if(!FICA.has(k))delete this[k]}
  /* tudo o que a cena anima passa por aqui: ao sair, o motor desfaz de uma vez */
  faz(f){return this.gc?this.gc.add(f):f()}
  entrar(op){this.monta();this.el.classList.add('viva');this.viva=true;this.passo=op.passo||0;this.gc=G.context(()=>{},this.el);
    for(const m of this.motores)m.liga?.();this.def.mede?.(this);
    this.tl=this.faz(()=>this.def.entra?.(this,op)||null);this.tl?.pause(0);
    if(this.passo)this.faz(()=>this.def.passo?.(this,this.passo,{dir:1,ja:true}))}
  largar(){if(!this.viva)return;this.viva=false;const g={...guia};this._dica?.remove();this._dica=null;this.def.fim?.(this);for(const m of this.motores)m.desliga?.();
    this.gc?.revert();this.gc=this.tl=null;for(const k of['x','y','w','giro','farol','facho','mira','vira','sombra','opacidade'])guia[k]=g[k];this.el.classList.remove('viva')}
  irPasso(n,ja){n=lim(n,0,this.passos);if(n===this.passo&&!ja)return;const dir=Math.sign(n-this.passo)||1;this.passo=n;this.usou();this.faz(()=>this.def.passo?.(this,n,{dir,ja:!!ja||calmo.matches}));pagina()}
  /* ouvintes só valem com a cena na tela; as animações criadas dentro deles também são desfeitas na saída */
  on(a,ev,f,op){for(const x of this._(a))x.addEventListener(ev,e=>{if(!this.ativa)return;if(quieto&&e.pointerType==='mouse'&&/^pointer(enter|over|move)$/.test(ev)){if(ev!=='pointermove')guardados.push([this,x,f,e]);return}this.faz(()=>{f(e,x)})},op)}
  depois(s,f){return this.faz(()=>G.delayedCall(s,()=>this.faz(()=>{f()})))}
  /* repetição de fundo: não roda para quem pediu menos movimento */
  laco(f){if(!calmo.matches)this.faz(()=>{f()})}
  vai(id,op){vai(id,op)}
  /* arraste em px do palco: 1:1 com o dedo e velocidade na soltura */
  arrasta(a,o){for(const el of this._(a)){let p=null;el.classList.add('pega');el.style.touchAction=toque?'none':o.eixo==='x'?'pan-y':o.eixo==='y'?'pan-x':'none';
    const dados=e=>{const q=paraPalco(e),t=performance.now();p.rastro.push([t,q.x,q.y]);while(p.rastro.length>2&&t-p.rastro[0][0]>110)p.rastro.shift();const d={x:q.x,y:q.y,dx:q.x-p.x0,dy:q.y-p.y0,mx:q.x-p.x,my:q.y-p.y,e,el};p.x=q.x;p.y=q.y;p.andou+=Math.hypot(d.mx,d.my);d.andou=p.andou;return d};
    el.addEventListener('pointerdown',e=>{if(!this.ativa||e.button||p||e.target.closest?.('[data-solto]'))return;if(o.pode&&!o.pode(e))return;const q=paraPalco(e);p={id:e.pointerId,x0:q.x,y0:q.y,x:q.x,y:q.y,andou:0,rastro:[[performance.now(),q.x,q.y]]};
      el.setPointerCapture(e.pointerId);el.classList.add('pegando');this.usou();this.faz(()=>{o.inicio?.({x:q.x,y:q.y,dx:0,dy:0,mx:0,my:0,andou:0,e,el})})});
    el.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const d=dados(e);this.faz(()=>{o.move?.(d)})});
    const fim=e=>{if(!p||e.pointerId!==p.id)return;const d=e.type==='pointerup'?dados(e):{x:p.x,y:p.y,dx:p.x-p.x0,dy:p.y-p.y0,andou:p.andou,e,el},r=p.rastro,a=r[0],b=r[r.length-1],dt=(b[0]-a[0])/1000;d.vx=dt>.008?(b[1]-a[1])/dt:0;d.vy=dt>.008?(b[2]-a[2])/dt:0;p=null;el.classList.remove('pegando');this.faz(()=>{o.solta?.(d)})};
    el.addEventListener('pointerup',fim);el.addEventListener('pointercancel',fim)}}
  /* inclina no 3D acompanhando o mouse */
  inclina(a,{max=7,alvo}={}){for(const el of this._(a)){const e=alvo?el.querySelector(alvo):el;let rx,ry;const pr=()=>{G.set(e,{transformPerspective:1100});rx=G.quickTo(e,'rotationX',{duration:.5,ease:'power3'});ry=G.quickTo(e,'rotationY',{duration:.5,ease:'power3'})};
    this.on(el,'pointerenter',pr);this.on(el,'pointermove',ev=>{if(ev.pointerType==='touch'||calmo.matches)return;if(!rx)pr();const r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;ry(x*max*2);rx(-y*max*2)});this.on(el,'pointerleave',()=>{rx?.(0);ry?.(0);rx=ry=null})}}
  /* dica de uso: aparece uma vez e some no primeiro toque */
  dica(texto,x,y,{icone='arrasta',espera=1.8}={}){if(toque)texto=texto.replace('Passe o mouse','Toque').replace('Clique','Toque');if(usadas.has(this.id)||this._dica)return;if(cel.pe)return cel.dica?.(this,texto,MAO[icone],espera,MAO);const e=this._dica=novo('div','dica',MAO[icone]+`<span>${texto}</span>`);e.style.left=x+'px';e.style.top=y+'px';this.corpo.append(e);
    this.faz(()=>{G.fromTo(e,{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.5,delay:espera});if(!calmo.matches)G.fromTo(e.firstChild,{x:icone==='arrasta'?-5:0,scale:1},{x:icone==='arrasta'?5:0,scale:icone==='arrasta'?1:.86,duration:.7,ease:'sine.inOut',repeat:-1,yoyo:true,delay:espera})})}
  usou(){if(usadas.has(this.id))return;usadas.add(this.id);cel.semDica?.();const e=this._dica;this._dica=null;if(e)G.to(e,{autoAlpha:0,duration:.25,overwrite:true,onComplete:()=>e.remove()})}
  /* título: cada linha sobe de trás de uma máscara */
  titulo(a='h1,h2',{dur=.95,passo=.09}={}){const st=SplitText.create(this._(a),{type:'lines',mask:'lines',linesClass:'ln'});return G.from(st.lines,{yPercent:115,duration:dur,stagger:passo,ease:'sai'})}
  /* itens chegando da frente da estrada */
  chega(a,{x=0,y=30,dur=.75,passo=.06,...o}={}){return G.from(this._(a),{autoAlpha:0,x,y,duration:dur,stagger:passo,ease:'sai',...o})}
  /* número contando; no fim fica exatamente o valor pedido */
  conta(a,ate,{de=0,dec=0,dur=1.6,pre='',suf='',ease='sai'}={}){const e=this._(a)[0],o={v:de},p=()=>{e.textContent=pre+num(o.v,dec)+suf};p();return G.to(o,{v:ate,duration:dur,ease,onUpdate:p})}
  /* tela 2D na resolução real; devolve {el,g,w,h}; as medidas são do palco */
  tela(w=1920,h=1080,{classe='',pai=this.corpo,x=0,y=0,max=2}={}){const el=novo('canvas',classe),k=Math.min(max,Math.max(1,medida.s*devicePixelRatio));el.width=w*k;el.height=h*k;el.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;pai.append(el);const g=el.getContext('2d');g.scale(k,k);return{el,g,w,h,k}}
}

/* ---------- van guia e linha ---------- */
export const mundo={x:0,v:0};                       // chão que passa com a câmera
export const LARG=150;let guia,mapaAberto=false;/* paradas da van na linha: a última fica antes dos botões, para o traço do bioritmo não encostar nas letras */
let ultima=1330;const xPara=i=>230+(ultima-230)*(lim(i,1,C.length-2)-1)/Math.max(1,C.length-3);
function paradas(){const u=$('#ui').offsetLeft,x=u?lim(u+70,700,1330):ultima,b=$('#paradas');if(Math.abs(x-ultima)<2&&b.firstChild)return;ultima=x;b.innerHTML=C.slice(1,-1).map((_,j)=>`<i style="left:${xPara(j+1).toFixed(1)}px"></i>`).join('')}
const PULSO='C665.9 60.7 667.4 52.7 670.1 52.6 C672.9 52.4 675 66.3 679.3 67.2 C683.7 67.1 686.9 43.7 690.4 28.1 C692.4 18.3 693.9 11 695.7 10.2 C697.5 9.8 698.1 26.8 698.6 36.6 C699.1 48.8 699.6 64.5 700.7 77.2 C701.6 85.5 702.7 94.7 705.1 94.7 C707.9 95 708.4 85.3 709.1 76.1 C710.1 65 710.5 48.6 716.4 47.6 C722.6 46.7 718.3 66.4 726 66.2 C731.9 66.8 733.1 54.3 737 54.5 C739.4 54.3 740.8 60.2 744.7 60';
/* o bioritmo do logo, começando em (x,y); k=escala, a=altura */
export const bioritmo=(x,y,k=1,a=1)=>PULSO.replace(/([\d.]+) ([\d.]+)/g,(_,p,q)=>`${(x+(p-662.1)*k).toFixed(1)} ${(y+(q-60)*k*a).toFixed(1)}`);
const linha={x:120,pulso:0,seta:0};let elL;
function pintaLinha(t,dt){const livre=C[atual]?.def.vanLivre||dirigindo,sx=medida.sx,alvo=C[atual]?.def.vanLivre?xPara(atual)+46:guia.x-.3235*guia.w;
  linha.x=C[atual]?.def.vanLivre?mix(linha.x,alvo,1-Math.exp(-dt*5)):Math.abs(linha.x-alvo)<30?alvo:mix(linha.x,alvo,1-Math.exp(-dt*16));
  linha.seta=mix(linha.seta,C[atual]?.def.vanLivre?1:0,1-Math.exp(-dt*7));const fim=linha.x-52;linha.pulso=Math.min(fim,mix(linha.pulso,fim,1-Math.exp(-dt*7)));
  const c=(t%2.3)/2.3,b=calmo.matches?0:Math.exp(-(((c-.62)/.035)**2))+.6*Math.exp(-(((c-.74)/.04)**2)),k=1+Math.min(.5,Math.abs(mundo.v)/9000),x0=linha.pulso-82.6*k+sx,X=linha.x+sx;
  elL.t.setAttribute('d',`M0 60L${x0.toFixed(1)} 60${bioritmo(x0,60,k,(1+.13*b)/k)}L${X.toFixed(1)} 60`);
  const g=calmo.matches?-400:mix(-300,X+200,c/.62);elL.g.setAttribute('x1',g-190);elL.g.setAttribute('x2',g+60);
  elL.s.setAttribute('d',`M${X-10.6} 52.7Q${X-3.4} 55.9 ${X} 60Q${X-3.4} 64.1 ${X-10.6} 67.3`);elL.s.style.opacity=linha.seta}

/* ---------- riscos de luz: só aparecem quando a van corre ---------- */
let ras;function riscos(dt){const v=mundo.v,a=lim((Math.abs(v)-500)/2600,0,1);if(!ras.on&&!a)return;const{g,q}=ras;g.clearRect(0,0,960,540);ras.on=a>0;if(!a||calmo.matches)return;
  for(const p of q){p.x-=v*dt*p.z*.5;if(p.x<-300)p.x+=1560;if(p.x>1260)p.x-=1560;const l=Math.min(340,Math.abs(v)*.055*p.z);g.globalAlpha=a*p.a;g.strokeStyle=p.c;g.lineWidth=p.e;g.beginPath();g.moveTo(p.x-l/2,p.y);g.lineTo(p.x+l/2,p.y);g.stroke()}g.globalAlpha=1}

/* ---------- navegação ---------- */
/* rodapé da cena: true mostra a estrada e os botões; 'setas' só os botões, com fundo; 'botoes' só os botões, sem fundo; false nada */
function rodape(v,tl,p=0){tl.to('#trilho',{autoAlpha:v===true?1:0,duration:.4,ease:'power2.out'},p).to('#ui',{autoAlpha:v?1:0,duration:.4,ease:'power2.out'},p).call(()=>$('#ui').classList.toggle('solto',v==='setas'),null,p)}
const TIPOS={
  /* padrão: a câmera acompanha a van; o que sai fica para trás, o que entra vem da frente */
  anda(tl,s,n,d){const X=calmo.matches?0:d;if(s)tl.to(s.corpo,{x:-X*380,autoAlpha:0,duration:.36,ease:'power2.in'},0).to(s.fora,{x:-X*90,autoAlpha:0,duration:.5,ease:'power1.inOut'},.05);
    tl.fromTo(n.fora,{x:X*120,autoAlpha:0},{x:0,autoAlpha:1,duration:.95},.16).fromTo(n.corpo,{x:X*250,autoAlpha:0},{x:0,autoAlpha:1,duration:.9},.3).add(()=>n.tl?.play(),.34).to(mundo,{x:'+='+X*1900,duration:1.05,ease:'passa'},0)},
  /* a cena abre a partir de um cartão */
  abre(tl,s,n,d,{abre}){const r=onde(abre),{sx,sy}=medida,k=(t,e,b,f,c)=>`inset(${t}px ${e}px ${b}px ${f}px round ${c}px)`;n.el.style.zIndex=3;
    tl.fromTo(n.el,{clipPath:k(r.y,1920-r.x-r.w,1080-r.y-r.h,r.x,8)},{clipPath:k(-sy,-sx,-sy,-sx,0),duration:.95,ease:'passa'},0).fromTo(n.fora,{scale:1.22},{scale:1,duration:1.15,ease:'sai'},0).fromTo(n.corpo,{autoAlpha:0},{autoAlpha:1,duration:.4},.45).add(()=>n.tl?.play(),.46).to(mundo,{x:'+=900',duration:1,ease:'passa'},0)},
  /* mudança de capítulo: a van cruza a tela e a cena nova vem atrás dela */
  passagem(tl,s,n){grande??=new Van($('#passagem'),{w:1240,x:-900,y:1016});grande.poe({x:-760});n.el.style.zIndex=3;const corta=()=>{const x=grande.x-120;n.el.style.maskImage=n.el.style.webkitMaskImage=`linear-gradient(90deg,#000 ${(x-90).toFixed(0)}px,transparent ${(x+230).toFixed(0)}px)`};corta();
    tl.set('#passagem',{autoAlpha:1},0).to(grande,{x:2820+medida.sx,duration:1.35,ease:'power1.inOut',onUpdate:corta},0).add(()=>n.tl?.play(),.62).to(mundo,{x:'+=2600',duration:1.35,ease:'power1.inOut'},0).set('#passagem',{autoAlpha:0});if(s)tl.to(s.corpo,{x:-160,duration:1.2,ease:'power1.in'},0)}
};
let grande,ensinou=false;
export function vai(alvo,op={}){
  if(G.core.context()){setTimeout(()=>vai(alvo,op),0);return}      // fora do contexto da cena que chamou, senão a tela nova é desfeita junto com a velha
  if(cel.pe)op={...op,seco:true};const i=typeof alvo==='string'?C.findIndex(c=>c.id===alvo.replace('#','')):alvo;if(!(i>=0&&i<C.length))return;tr?.progress(1);if(i===atual){if(op.passo!=null)C[i].irPasso(op.passo);return}
  const s=C[atual],n=C[i],d=op.dir||(i>atual?1:-1),passo=op.passo==='fim'?n.passos:op.passo||0,o={dir:d,de:s?.id||null,passo};atual=i;quieto=true;dedo.dentro=false;guardados.length=0;G.killTweensOf(guia);if(s?._dica){G.killTweensOf(s._dica);G.to(s._dica,{autoAlpha:0,duration:.15})}
  if(cel.pe)cel.antes?.(n);n.entrar(o);n.el.style.zIndex=2;if(s)s.el.style.zIndex=1;
  const fim=()=>{tr=null;s?.largar();G.set([n.el,n.fora,n.corpo],{clearProps:'transform,clipPath,opacity,visibility,zIndex'});n.el.style.maskImage=n.el.style.webkitMaskImage='';vizinhas(i)};
  tr=G.timeline({onComplete:fim});let tipo=op.abre?'abre':op.tipo||(d>0&&i-atual<2&&s&&n.def.passagem&&!calmo.matches?'passagem':'anda');
  const propria=s?.def.sai?.(s,{tl:tr,para:n,dir:d,...op});if(!s){n.tl?.play();if(op.seco){n.tl?.progress(1)}}else if(propria!==true)TIPOS[tipo](tr,s,n,d,op);
  if(calmo.matches)n.tl&&tr.add(()=>n.tl?.progress(1),.35);
  const x=xPara(i);if(!n.def.vanLivre)tr.to(guia,{x,y:1000,w:LARG,giro:0,facho:1,farol:1,mira:0,opacidade:1,sombra:1,duration:s?1.15:.01,ease:'passa'},s?.02:0);
  rodape(n.def.rodape??true,tr,!s?0:propria===true?.85:.25);if(!s||op.seco)tr.progress(1);
  $('#fala').textContent=n.nome;pagina();
  /* no celular, ensina uma vez a passar de tela com o dedo */
  if(toque&&i===1&&!ensinou){ensinou=true;G.delayedCall(2.4,()=>{if(atual===1)aviso('Deslize para o lado para avançar')})}try{history.replaceState(null,'','#'+n.id)}catch(e){}}
export function avanca(){const c=C[atual];if(!c)return;if(c.passo<c.passos)c.irPasso(c.passo+1);else vai(atual+1)}
export function volta(){const c=C[atual];if(!c)return;if(c.passo>0&&!c.def.semVolta)c.irPasso(c.passo-1);else vai(atual-1,{passo:'fim'})}
/* da tela Como começamos em diante, o Encerramento ganha destaque na barra */
let fecho;function pagina(){const c=C[atual];if(!c)return;cel.passo?.(c);fecho??=C.findIndex(q=>q.id==='comecamos');$('#ui').classList.toggle('fecha',atual>=fecho&&atual<C.length-1);$('#bini').disabled=!atual;$('#bfim').disabled=atual===C.length-1;paradas();$('#pg').textContent=atual+1;$('#tot').textContent=C.length;$('#ant').disabled=!atual;$('#prox').disabled=atual===C.length-1&&c.passo===c.passos;guarda()}
/* se a página recarregar no meio da apresentação (falta de memória no celular, versão nova no ar), ela abre de novo na tela em que a pessoa estava. Quem fecha e abre depois começa pela capa.
   saiu: hora em que a página foi fechada; numa recarga a página nova começa a abrir em poucos segundos (20 é a folga para internet lenta) */
const ONDE='bio-tela';let saiu=0;function guarda(){const c=C[atual];if(c)try{localStorage.setItem(ONDE,JSON.stringify({id:c.id,passo:c.passo,t:Date.now(),fora:document.hidden,saiu}))}catch(e){}}
function ondeParou(){try{const v=JSON.parse(localStorage.getItem(ONDE)||'null');if(v&&v.id!=='capa'&&(v.saiu?Math.abs(performance.timeOrigin-v.saiu)<2e4:Date.now()-v.t<(v.fora?9e5:6e4)))return v}catch(e){}return null}
addEventListener('pagehide',()=>{saiu=Date.now();guarda()});addEventListener('pageshow',e=>{if(e.persisted){saiu=0;guarda()}});document.addEventListener('visibilitychange',()=>guarda());
/* deixa as cenas vizinhas prontas, com as imagens já abertas, e tira da memória as que ficaram longe */
function vizinhas(i){const f=()=>{if(atual!==i||tr)return;for(const c of C)if(c.el&&(toque?c.i!==i&&c.i!==i+1:Math.abs(c.i-i)>3))c.desmonta();for(const j of toque?[i+1]:[i+1,i+2,i-1])if(C[j]&&!C[j].el){C[j].monta();for(const m of C[j].el.querySelectorAll('img'))m.decode?.().catch(()=>0)}};window.requestIdleCallback?requestIdleCallback(f,{timeout:900}):setTimeout(f,200)}

/* ---------- controles ---------- */
let dirigindo=false;
function controles(){const et=$('#etq'),perto=x=>{let b=1;for(let i=1;i<C.length-1;i++)if(Math.abs(xPara(i)-x)<Math.abs(xPara(b)-x))b=i;return b},mostra=(x,on)=>{const i=perto(x);et.querySelector('b').textContent=i+1;et.querySelector('span').textContent=C[i].nome;G.set(et,{x:lim(xPara(i),180,1700)});G.to(et,{autoAlpha:on,y:on?0:8,duration:.2,overwrite:'auto'});G.to('#paradas',{opacity:on,duration:.25,overwrite:'auto'});[...$('#paradas').children].forEach((e,j)=>e.classList.toggle('on',j===i-1));return i};
  paradas();$('#bini').onclick=()=>vai(0,{dir:-1});$('#bfim').onclick=()=>vai(C.length-1);$('#bmenu').onclick=()=>vai('menu');$('#ant').onclick=volta;$('#prox').onclick=avanca;$('#bmapa').onclick=()=>dispatchEvent(new CustomEvent('mapa'));
  $('#cheia').onclick=()=>{const nao=e=>aviso((toque?'Aqui não dá para abrir em tela cheia':'Aperte F11 para ver em tela cheia')+(window.__diag?' '+e.name+': '+e.message:''));try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch?.(nao)}catch(e){nao(e)}};if(!document.fullscreenEnabled)$('#cheia').hidden=true;
  /* a van é o controle da viagem: arrastar leva a qualquer parada */
  const v=guia.el;v.classList.add('pega');let p=null;
  v.addEventListener('pointerdown',e=>{if(e.button||C[atual].def.vanLivre)return;tr?.progress(1);v.setPointerCapture(e.pointerId);p={dx:guia.x-paraPalco(e).x,n:0,x:e.clientX};dirigindo=true;v.classList.add('pegando');G.killTweensOf(guia)});
  v.addEventListener('pointermove',e=>{if(!p)return;p.n+=Math.abs(e.clientX-p.x);p.x=e.clientX;const x=lim(paraPalco(e).x+p.dx,xPara(1)-60,xPara(C.length-2)+60);mundo.x+=(x-guia.x)*3;guia.x=x;mostra(x,1)});
  const fim=()=>{if(!p)return;const q=p;p=null;dirigindo=false;v.classList.remove('pegando');const i=mostra(guia.x,0);if(q.n<5){G.timeline().to(guia,{farol:.1,facho:0,duration:.07,repeat:3,yoyo:true}).to(guia,{farol:1,facho:1,duration:.1});return}if(i===atual)G.to(guia,{x:xPara(i),duration:.6,ease:'freia'});else vai(i)};
  v.addEventListener('pointerup',fim);v.addEventListener('pointercancel',fim);
  const faixa=$('#faixa');faixa.addEventListener('pointermove',e=>{if(!p&&e.pointerType!=='touch')mostra(paraPalco(e).x,1)});faixa.addEventListener('pointerleave',()=>{if(!p)mostra(guia.x,0)});faixa.addEventListener('click',e=>{const i=perto(paraPalco(e).x);mostra(guia.x,0);vai(i)});
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,k=e.key;if(document.body.classList.contains('com-mapa')){if(k==='Escape'||k==='o'||k==='O'){e.preventDefault();dispatchEvent(new CustomEvent('mapa'))}return}
    if(t.matches?.('input,textarea')){if(k==='Escape'){t.blur();return}if(t.value||!/^(Arrow|Page)/.test(k))return;t.blur()}      // campo vazio: as setas voltam a comandar a apresentação
    const c=C[atual];if(c?.def.tecla?.(c,e)){e.preventDefault();return}
    if((k===' '||k==='Enter')&&t.closest?.('button,a'))return;
    const f={ArrowRight:avanca,ArrowDown:avanca,PageDown:avanca,' ':avanca,Enter:avanca,ArrowLeft:volta,ArrowUp:volta,PageUp:volta,Backspace:volta,Home:()=>vai(0),End:()=>vai(C.length-1),i:()=>vai(0),I:()=>vai(0),e:()=>vai(C.length-1),E:()=>vai(C.length-1),m:()=>vai('menu'),M:()=>vai('menu'),o:()=>dispatchEvent(new CustomEvent('mapa')),O:()=>dispatchEvent(new CustomEvent('mapa')),Escape:()=>dispatchEvent(new CustomEvent('mapa')),s:()=>dispatchEvent(new CustomEvent('musica')),S:()=>dispatchEvent(new CustomEvent('musica')),f:()=>$('#cheia').onclick(),F:()=>$('#cheia').onclick()}[k];if(f){e.preventDefault();f()}});
  /* dedo: desliza para o lado; mouse: roda para seguir viagem */
  let q=null,roda=0,trava=0;addEventListener('pointerdown',e=>{q=e.pointerType==='mouse'||!e.isPrimary||visualViewport?.scale>1.05||e.target.closest?.('.pega,input,#mapa,.lupa,.visor,[data-dedo]')?null:{x:e.clientX,y:e.clientY,t:e.timeStamp}});addEventListener('pointercancel',()=>{q=null});
  addEventListener('pointerup',e=>{if(!q||!e.isPrimary)return;const a=e.clientX-q.x,b=e.clientY-q.y,t=e.timeStamp-q.t;q=null;if(t<800&&Math.abs(a)>45&&Math.abs(a)>Math.abs(b)*1.4){ensinou=true;a<0?avanca():volta()}});
  addEventListener('wheel',e=>{if(document.body.classList.contains('com-mapa')||e.ctrlKey||C[atual]?.def.roda?.(C[atual],e))return;const n=performance.now();if(n<trava){return}roda=n-(roda.t||0)>260?{t:n,s:0}:roda;roda.t=n;roda.s=(roda.s||0)+(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX);if(Math.abs(roda.s)>90){trava=n+950;const f=roda.s>0?avanca:volta;roda.s=0;f()}},{passive:true});
  addEventListener('hashchange',()=>vai(location.hash));addEventListener('resize',mede)}

/* recado curto no alto da tela */
export function aviso(t){if(cel.pe)return cel.aviso(t);const e=$('#aviso');e.textContent=t;G.killTweensOf(e);G.timeline().fromTo(e,{autoAlpha:0,y:-16,xPercent:-50},{autoAlpha:1,y:0,duration:.35}).to(e,{autoAlpha:0,duration:.3},3.6)}

/* ---------- partida ---------- */
export function comeca(ordem){ordem.forEach(id=>{const d=defs.get(id);if(d)C.push(new Cena(d,C.length));else console.error('cena ausente:',id)});
  const sv=$('#linha');elL={t:sv.querySelector('.trilha'),s:sv.querySelector('.seta'),g:sv.querySelector('#brilho')};
  const cr=$('#riscos');cr.width=960;cr.height=540;const cor=['#FFF1D2','#F2A64A','#F2A64A','#BE1E2D','#FFF1D2'];ras={g:cr.getContext('2d'),on:0,q:Array.from({length:54},(_,i)=>({x:Math.random()*1560-300,y:20+Math.random()*470,z:.4+Math.random()*1.5,a:.1+Math.random()*.42,e:.6+Math.random()*1.7,c:cor[i%5]}))};
  guia=new Van($('#guia'),{w:LARG,x:xPara(1)});mede();controles();
  let px=0;G.ticker.add((t,ms)=>{const dt=lim(ms/1000,.001,.05),dx=mundo.x-px;px=mundo.x;mundo.v=mix(mundo.v,dx/dt,Math.min(1,dt*22));guia.extra+=dx*.32;
    for(const c of C)if(c.viva){c.def.quadro?.(c,t,dt);for(const m of c.motores)m.quadro?.(t,dt)}
    guia.quadro(dt);if(grande&&tr)grande.quadro(dt);pintaLinha(t,dt);riscos(dt);
    luz.x=mix(luz.x,dedo.x,1-Math.exp(-dt*6));luz.y=mix(luz.y,dedo.y,1-Math.exp(-dt*6));luz.e.style.transform=`translate(${luz.x-700}px,${luz.y-700}px)`});
  const v=ondeParou(),h=location.hash.slice(1),i=C.findIndex(c=>c.id===(v&&(!h||h==='capa')?v.id:h));vai(i<0?0:i,v&&i>0&&v.id===C[i].id&&v.passo?{passo:Math.min(v.passo,C[i].passos)}:{});setInterval(guarda,5000);if(v&&i>0&&(!h||h==='capa'))G.delayedCall(1.2,()=>aviso('Voltamos para a tela '+(i+1)))}
const luz={x:960,y:540,e:$('#luz')};
export const cenas=()=>C,atualId=()=>C[atual]?.id;
window.motor={vai,avanca,volta,cenas,get atual(){return C[atual]},get transicao(){return!!tr},mundo,medida,get van(){return guia},pula:false};
