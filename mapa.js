/* mapa.js: o mapa da viagem. A câmera sobe e mostra todas as telas na mesma estrada; escolha uma e ela desce. */
import {G,palco,vai,cenas,atualId,calmo,medida,toque} from './motor.js';
import {mini} from './publico.js';
const CURTO={medicamentos:'Medicamentos',reproducao:'Reprodução',hemocentros:'Bancos de sangue',pesquisa:'Pesquisa',unidades:'Unidades',lacre:'Lacre e assinatura',licencas:'Embalagens',respostas:'Seis perguntas',documentos:'Documentos',atestados:'Atestados'};
let COL=6,PX=292,LW=252,LH=142,FIO=162;
const PY=238,X0=104,Y0=70;                          // miniaturas e estrada
let el,ruas,van,comp=[],aberto=false,foco=0,tl;
const pos=i=>{const l=Math.floor(i/COL),c=i%COL,k=l%2?COL-1-c:c;return{l,k,x:X0+k*PX,y:Y0+l*PY}};
function monta(){const C=cenas();if(C.length>24){COL=7;PX=254;LW=222;LH=125;FIO=LH+20}const nl=Math.ceil(C.length/COL);el=document.createElement('div');el.id='mapa';el.setAttribute('role','dialog');el.setAttribute('aria-label','Mapa da viagem');
  let d='';for(let l=0;l<nl;l++){const y=Y0+l*PY+FIO,a=X0-10,b=X0+(COL-1)*PX+LW+10,[p,q]=l%2?[b,a]:[a,b],s=l%2?-1:1;d+=l?`L${p} ${y}`:`M${p} ${y}`;d+=`L${q} ${y}`;if(l<nl-1)d+=`C${q+s*86} ${y} ${q+s*86} ${y+PY} ${q} ${y+PY}`}
  document.head.append(Object.assign(document.createElement('style'),{textContent:CSS()}));
  el.innerHTML=`<div class="m-fundo"></div><div class="m-mundo"><svg width="1920" height="1080" aria-hidden="true"><path class="m-b" d="${d}"/><path class="m-t" d="${d}"/></svg>${C.map((c,i)=>{const p=pos(i);return`<button type="button" data-i="${i}" style="left:${p.x}px;top:${p.y}px"><i style="background-position:${(mini(c.id)%6)*20}% ${Math.floor(mini(c.id)/6)*25}%"></i><span><b>${i+1}</b>${CURTO[c.id]||c.nome}</span></button>`}).join('')}<img class="m-van" src="img/van-topo-p.webp" alt=""></div><p class="m-a">${toque?'Toque numa tela para ir até ela. Deslize para o lado para avançar ou voltar.':'Setas avançam e voltam. M abre o menu e F põe em tela cheia.'}</p><button type="button" class="m-x">Fechar</button>`;
  palco.append(el);ruas=el.querySelector('.m-t');van=el.querySelector('.m-van');
  /* comprimento da estrada até cada parada */
  const T=ruas.getTotalLength(),alvo=C.map((_,i)=>{const p=pos(i);return[p.x+LW/2,p.y+FIO]});let i=0,s=0;for(let u=0;u<=T&&i<C.length;u+=3){const q=ruas.getPointAtLength(u);if(Math.abs(q.y-alvo[i][1])<2&&(pos(i).l%2?q.x<=alvo[i][0]:q.x>=alvo[i][0])){comp[i++]=u}}ruas.dataset.t=T;
  el.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)escolhe(+b.dataset.i);else if(e.target.closest('.m-x'))fecha()});
  addEventListener('keydown',e=>{if(!aberto)return;const n=C.length,g=pos(foco),busca=dl=>{const l=g.l+dl;for(let j=0;j<n;j++){const p=pos(j);if(p.l===l&&p.k===g.k)return j}return foco},j={ArrowRight:()=>g.l%2?foco-1:foco+1,ArrowLeft:()=>g.l%2?foco+1:foco-1,ArrowDown:()=>busca(1),ArrowUp:()=>busca(-1),Home:()=>0,End:()=>n-1,PageDown:()=>foco+1,PageUp:()=>foco-1}[e.key];if(j){e.preventDefault();foca(Math.min(n-1,Math.max(0,j())))}})}
const foca=i=>{foco=i;el.querySelector(`[data-i="${i}"]`).focus({preventScroll:true})};
const estado={u:0};function poeVan(){const T=+ruas.dataset.t,a=ruas.getPointAtLength(Math.max(0,estado.u-6)),b=ruas.getPointAtLength(Math.min(T,estado.u+6)),q=ruas.getPointAtLength(estado.u);van.style.transform=`translate(${q.x-52}px,${q.y-20}px) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}deg)`;ruas.style.strokeDasharray=`${estado.u} ${T}`}
/* de onde a câmera sobe: a miniatura da tela atual ocupando o palco inteiro */
const perto=i=>{const p=pos(i),k=1920/LW;return{scale:k,x:-p.x*k,y:-p.y*k}};
function abre(){if(!el)monta();if(aberto)return;aberto=true;document.body.classList.add('com-mapa');const i=cenas().findIndex(c=>c.id===atualId()),m=el.querySelector('.m-mundo');foca(i);el.querySelectorAll('[data-i]').forEach((b,j)=>b.classList.toggle('on',j===i));estado.u=comp[i];poeVan();tl?.kill();
  el.style.visibility='visible';tl=G.timeline();if(calmo.matches){tl.set(m,{x:0,y:0,scale:1}).fromTo(el,{opacity:0},{opacity:1,duration:.2});return}
  el.classList.add('voa');tl.add(()=>el.classList.remove('voa'),.8).fromTo(van,{autoAlpha:0},{autoAlpha:1,duration:.35},.35).fromTo(el,{opacity:0},{opacity:1,duration:.22,ease:'none'},0).fromTo(m,perto(i),{x:0,y:0,scale:1,duration:1,ease:'passa'},.04).fromTo(el.querySelectorAll('.m-x,.m-a'),{autoAlpha:0},{autoAlpha:1,duration:.3},.8)}
function some(){aberto=false;document.body.classList.remove('com-mapa');el.style.visibility='hidden';document.activeElement?.blur?.()}
function fecha(i=cenas().findIndex(c=>c.id===atualId())){if(!aberto)return;tl?.kill();const m=el.querySelector('.m-mundo');tl=G.timeline({onComplete:some});if(calmo.matches){tl.to(el,{opacity:0,duration:.2});return}el.classList.add('voa');tl.to(van,{autoAlpha:0,duration:.25},.1).to(m,{...perto(i),duration:.75,ease:'passa'},0).to(el,{opacity:0,duration:.25,ease:'none'},.58)}
function escolhe(i){if(!aberto)return;const a=cenas().findIndex(c=>c.id===atualId());if(i===a)return fecha();tl?.kill();const m=el.querySelector('.m-mundo');if(calmo.matches){vai(i,{seco:true});some();return}
  el.querySelectorAll('[data-i]').forEach((b,j)=>b.classList.toggle('on',j===i));const d=Math.min(1.1,.35+Math.abs(comp[i]-comp[a])/4200);
  tl=G.timeline({onComplete:some}).to(estado,{u:comp[i],duration:d,ease:'passa',onUpdate:poeVan},0).add(()=>el.classList.add('voa'),d*.62).to(van,{autoAlpha:0,duration:.25},d*.62+.25).to(m,{...perto(i),duration:.8,ease:'passa'},d*.62).add(()=>vai(i,{seco:true}),d*.62+.55).to(el,{opacity:0,duration:.28,ease:'none'},d*.62+.66)}
setTimeout(()=>{new Image().src='img/mini.webp'},5000);        // deixa as miniaturas prontas
addEventListener('mapa',()=>aberto?fecha():abre());
const CSS=()=>`#mapa{position:absolute;inset:0;z-index:12;visibility:hidden;opacity:0}
.m-fundo{position:absolute;inset:calc(-1*var(--sy) - 2px) calc(-1*var(--sx) - 2px);background:radial-gradient(ellipse at 50% 40%,#43101C,#25050D 78%)}
.m-mundo{position:absolute;inset:0;transform-origin:0 0}.m-mundo svg{position:absolute;inset:0;overflow:visible}
.m-mundo path{fill:none;stroke-linecap:round;stroke-linejoin:round}.m-b{stroke:#FFF1D2;stroke-opacity:.2;stroke-width:4}.m-t{stroke:#F2A64A;stroke-width:5}
.m-mundo button{position:absolute;display:block;width:${LW}px;height:${LH+66}px;text-align:left}
.m-mundo button i{position:absolute;left:0;top:0;width:${LW}px;height:${LH}px;background:#3A0D18 url(img/mini.webp) 0 0/600% 500%;border-radius:8px;outline:2px solid rgba(255,241,210,.16);transition:outline-color .25s}
.m-mundo button span{position:absolute;left:0;top:${LH+36}px;width:${PX-6}px;font-size:${COL>6?21:23}px;line-height:1.2;font-weight:600;white-space:nowrap}.m-mundo b{color:var(--AM);margin-right:9px;font-weight:700}
.m-mundo button.on i{outline:4px solid var(--AM)}#mapa.voa button i{outline-color:transparent!important}
@media(hover:hover) and (pointer:fine){.m-mundo button:hover i{outline:3px solid var(--LU)}}
.m-mundo button:focus-visible{outline:none}.m-mundo button:focus-visible i{outline:4px solid var(--LU)}
.m-van{position:absolute;left:0;top:0;width:104px;height:auto;transform-origin:52px 20px;pointer-events:none}
.m-a{position:absolute;left:104px;top:1022px;font-size:24px;color:var(--AP)}
.m-x{position:absolute;right:62px;top:1012px;height:52px;padding:0 14px;font-size:24px;font-weight:600;border-radius:6px}`;
