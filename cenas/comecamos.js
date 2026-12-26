/* comecamos: as quatro linhas do slide viram uma estrada só. A van passa pelas etapas; a luminária acende a mesa. */
import {cena,G,medida,lim,mix,calmo,bioritmo} from '../motor.js';
import {Foto} from '../foto.js';
const COL=[72,528,984,1440],W=164,X=COL.map(x=>x+W/2),Y=641,LAMP=[1150,566,.62],MAPA=[1070,776,.83];
const E=[['Levantamento','Pontos, horários, volumes e faixa de temperatura da rota'],['Validação','Embalagem definida e percurso ensaiado com registrador de temperatura'],['Teste','Viagens reais, com o cliente acompanhando pelo Radar'],['Operação','Rota implantada, com registro de cada viagem']];
const perto=x=>X.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(X[b]-x)?i:b,0),elas=x=>x<X[0]?X[0]-80*(1-Math.exp((x-X[0])/140)):x>X[3]?X[3]+150*(1-Math.exp((X[3]-x)/230)):x;
function leva(c,n,ja){const s=c.s;assume(c);G.killTweensOf(s);if(ja){s.x=X[n];return}const d=X[n]-s.x,v=c.vel,junto=v*d>0&&Math.abs(v)>90;
 if(Math.abs(d)>.5)G.to(s,{x:X[n],duration:junto?lim(2.6*d/v,.5,1.5):lim(.7+Math.abs(d)/640,.7,2),ease:junto?'freia':'passa'})}
/* vindo na sombra da van gigante a troca não aparece; por outro caminho a van some da linha antes de entrar na estrada */
function assume(c,leve){if(c.dono)return;const ir=()=>{c.dono=true;c.lig=1;c.van.poe({x:-200,y:Y,w:W,giro:0,opacidade:1,facho:1,farol:1,mira:0})};
 if(leve&&!calmo.matches&&getComputedStyle(document.querySelector('#passagem')).visibility==='hidden')c.faz(()=>G.to(c.van,{opacidade:0,duration:.2,ease:'power1.out',onComplete(){if(c.ativa)ir()}}));else ir()}
cena({id:'comecamos',nome:'Como começamos',passos:3,passagem:true,vanLivre:true,cor:'#1C040B',
 fundo:'<i class="clar"></i><i class="veu"></i><i class="mesa"></i><i class="lamp"></i>',
 html:`<i class="a luzp"></i><svg class="a via" aria-hidden="true"><g class="seg">${COL.map(x=>`<path d="M${x} ${Y}h408"/>`).join('')}</g><g class="vao"><path/>${COL.slice(0,3).map(x=>`<path d="M${x+408} ${Y}h48"/>`).join('')}<path/></g><path class="halo"/><path class="feito"/>${X.map(x=>`<circle cx="${x}" cy="${Y}" r="7"/>`).join('')}</svg><div class="a trilho"></div>
 <h2 class="a" style="left:72px;top:84px;width:1400px;font-size:124px">Começamos pela<br>rota mais crítica.</h2>
 ${E.map(([a,b],i)=>`<button class="a et" type="button" style="left:${COL[i]}px"><span class="tx"><b class="larga n">${i+1}</b><b class="larga t">${a}</b><em>${b}</em></span></button>`).join('')}`,
 css:`.clar,.veu,.mesa,.lamp,.luzp{position:absolute;display:block;pointer-events:none!important}
  .lamp,.clar,.luzp{will-change:transform,opacity}.via{will-change:transform}
  .veu{left:-20px;top:-20px;width:1960px;height:1120px;background:linear-gradient(180deg,rgba(46,7,17,.8) 0,rgba(46,7,17,.5) 30%,rgba(46,7,17,.24) 48%,rgba(38,5,14,.62) 63%,rgba(32,4,12,.74) 76%,#1C040B 96%)}
  .mesa{left:-20px;top:-20px;width:1960px;height:1120px;background:linear-gradient(180deg,rgba(28,4,11,0) 50%,rgba(28,4,11,.5) 68%,rgba(28,4,11,.62) 100%);-webkit-mask-image:radial-gradient(ellipse 520px 230px at 1120px 700px,rgba(0,0,0,.12) 0,rgba(0,0,0,.34) 42%,#000 100%);mask-image:radial-gradient(ellipse 520px 230px at 1120px 700px,rgba(0,0,0,.12) 0,rgba(0,0,0,.34) 42%,#000 100%)}
  .lamp{left:-330px;top:-330px;width:660px;height:660px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,232,186,.8) 0,rgba(255,206,130,.36) 11%,rgba(242,166,74,.15) 34%,rgba(242,166,74,0) 100%)}
  .clar{left:-520px;top:-250px;width:1040px;height:500px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,196,110,.44),rgba(242,166,74,.14) 48%,rgba(242,166,74,0))}
  .luzp{left:-330px;top:${Y-10}px;width:760px;height:360px;background:radial-gradient(ellipse 330px 300px at 50% 0,rgba(255,206,130,.26),rgba(255,206,130,0));opacity:0}
  .via{left:0;top:0;width:1920px;height:1080px;overflow:visible;pointer-events:none}.via path{fill:none;stroke-linejoin:round;stroke-linecap:round}.seg path,.vao path{stroke:#FFF1D2;stroke-opacity:.4;stroke-width:3;stroke-linecap:butt}.via .feito{stroke:var(--AM);stroke-width:5}.via .halo{stroke:var(--AM);stroke-opacity:.17;stroke-width:15}.via circle{fill:var(--AM);opacity:.55}
  .trilho{left:calc(-1*var(--sx));top:${Y-88}px;width:calc(1920px + 2*var(--sx));height:104px}
  .et{top:658px;width:430px;height:268px;text-align:left}.tx{position:absolute;left:0;top:0;width:420px;height:268px}.tx b,.tx em{position:absolute;left:0;display:block}
  .n{top:10px;font-size:56px;color:var(--AM);transform-origin:0 100%}.t{top:84px;font-size:44px;color:var(--LU);transition:color .2s}.tx em{top:144px;width:400px;font-style:normal;font-size:28px;line-height:1.36;color:var(--LU2)}
  @media(hover:hover) and (pointer:fine){.et:hover .t{color:var(--AM)}}`,
 monta(c){c.f=new Foto(c,{img:'img/equipe.webp',alt:'Equipe reunida à noite em volta de um mapa iluminado',forca:15,foco:.8,zoom:.05,luz:[MAPA[0]/1920,MAPA[1]/1080,1,.17],luzC:[1,.76,.42]});
  c.s={x:X[0]};c.o={v:0};c.b={v:1};c.lig=1;c.vel=0;c.dono=false;const q=c.q={};for(const k of['lamp','clar','luzp','feito','halo'])q[k]=c.$('.'+k);c.ets=c.$$('.et');c.tx=c.$$('.tx');c.ns=c.$$('.n');c.pts=c.$$('.via circle');c.seg=c.$$('.seg path');c.vao=c.$$('.vao path');
  const usa={inicio(d){assume(c);G.killTweensOf([c.s,c.o]);c.pega=true;c.px=d.x;c.o.v=c.s.x-d.x;if(Math.abs(c.o.v)>95)G.to(c.o,{v:0,duration:.4})},move(d){c.px=d.x},
   solta(d){c.pega=false;G.killTweensOf(c.o);const cl=d.andou<6,van=d.el===c.van.el;if(cl&&van)pisca(c);const n=perto(cl&&!van?d.x:c.s.x+lim(d.vx,-1600,1600)*.18);c.vel=cl?0:d.vx;n===c.passo?leva(c,n):c.irPasso(n)}};
  c.arrasta(c.van.el,{eixo:'x',...usa});c.arrasta('.trilho',{eixo:'x',...usa});c.ets.forEach((e,i)=>c.on(e,'click',()=>i===c.passo?leva(c,i):c.irPasso(i)))},
 mede(c){const a=medida.sx+30;c.vao[0].setAttribute('d',`M${-a} ${Y}H72`);c.vao[4].setAttribute('d',`M1848 ${Y}H${1920+a}`);c.p=NaN},
 entra(c,{passo}){const tl=G.timeline(),v=c.van,u=c.f.u;c.p=NaN;c.pega=false;c.vel=0;c.o.v=0;c.ult=null;
  tl.add(c.titulo('h2',{dur:1,passo:.11}),0).fromTo(u,{escuro:.55},{escuro:0,duration:1.1,ease:'power2.out'},.1);
  /* a luminária pisca e acende a mesa */
  tl.fromTo(c.b,{v:0},{v:.75,duration:.06,ease:'none'},.3).to(c.b,{v:.12,duration:.07,ease:'none'},.37).to(c.b,{v:1,duration:.7,ease:'power2.out'},.5);
  /* quatro linhas, depois uma estrada só */
  tl.from(c.seg,{drawSVG:'0% 0%',duration:.7,stagger:.07},.3).from(c.vao,{autoAlpha:0,drawSVG:'50% 50%',duration:.45,ease:'power2.out'},.85).from(c.pts,{autoAlpha:0,duration:.3,stagger:.05},.8)
   .from(c.ets,{autoAlpha:0,y:30,duration:.75,stagger:{each:.08,ease:'power1.out'}},.4);
  if(passo){c.s.x=X[passo];c.dono=true;c.de={x:v.x,y:v.y,w:v.w};c.lig=0;tl.fromTo(c,{lig:0},{lig:1,duration:1.05,ease:'passa'},0)}
  else{const x0=-150-medida.sx;c.s.x=x0;c.dono=false;c.lig=1;tl.call(()=>assume(c,true),null,.01).fromTo(c.s,{x:x0},{x:X[0],duration:1.45,ease:'freia'},.03);c.dica('Arraste o carro',300,492,{espera:2.1})}
  return tl},
 passo(c,n,{ja}){leva(c,n,ja)},
 quadro(c,t,dt){const s=c.s,q=c.q,f=c.f;if(c.pega)s.x=elas(c.px+c.o.v);const x=s.x;c.vel=mix(c.vel,(x-(c.ult??x))/dt,Math.min(1,dt*18));c.ult=x;
  if(c.ativa&&c.dono){const v=c.van,k=c.lig,d=c.de;if(k<1){v.x=mix(d.x,x,k);v.y=mix(d.y,Y,k);v.w=mix(d.w,W,k)}else{v.x=x;v.y=Y;v.w=W}v.giro=0}
  if(!(Math.abs(x-c.p)<.3)){c.p=x;
   c.tx.forEach((e,i)=>{const a=lim(.5+(228-Math.abs(x-X[i]))/96,0,1),b=a*a*(3-2*a);e.style.opacity=mix(.72,1,b).toFixed(3);c.ns[i].style.transform=`scale(${mix(1,1.22,b).toFixed(3)})`;c.pts[i].style.opacity=x>X[i]-60?1:.55;const on=b>.5;if(e.on!==on){e.on=on;on?c.ets[i].setAttribute('aria-current','step'):c.ets[i].removeAttribute('aria-current')}});
   q.luzp.style.transform=`translateX(${(x+66).toFixed(1)}px)`;q.luzp.style.opacity=lim((x+60)/200,0,1).toFixed(3)}
  /* luz da mesa: respira de leve e cresce quando a van chega perto */
  const p=Math.exp(-(((x-1064)/420)**2)),br=calmo.matches?1:1+.035*Math.sin(t*2.1)+.02*Math.sin(t*5.3),b=c.b.v*br*(1+.35*p),L=f.naTela(...LAMP),M=f.naTela(...MAPA);f.u.luz[0]=M.x/1920;f.u.luz[1]=M.y/1080;f.u.luz[2]=1.15*b;
  q.lamp.style.transform=`translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px) scale(${mix(.8,1.04,lim(b,0,1.3)).toFixed(3)})`;q.lamp.style.opacity=lim(b,0,1).toFixed(3);q.clar.style.transform=`translate(${M.x.toFixed(1)}px,${(M.y-20).toFixed(1)}px)`;q.clar.style.opacity=lim(b*.6,0,1).toFixed(3);
  if(window.motor.pula)return;
  const bt=(t%2.3)/2.3,z=calmo.matches?0:Math.exp(-(((bt-.62)/.035)**2))+.6*Math.exp(-(((bt-.74)/.04)**2)),r=x-.3235*W,lo=lim((x-X[0])/200,0,1),k=mix(.5,.86,lo),i=x-.5*W-(82.6+mix(2,18,lo))*k,A=-medida.sx-30,d=`${i>A?`M${A} ${Y}L${i.toFixed(1)} ${Y}`:`M${i.toFixed(1)} ${Y}`}${bioritmo(i,Y,k,1+.14*z)}L${r.toFixed(1)} ${Y}`;q.feito.setAttribute('d',d);q.halo.setAttribute('d',d)},
 fim(c){c.pisca=null}
});
/* clique na van: pisca o farol */
function pisca(c){if(c.pisca)return;const v=c.van;c.pisca=G.timeline({onComplete(){c.pisca=null}}).to(v,{farol:.1,facho:0,duration:.07,repeat:3,yoyo:true}).to(v,{farol:1,facho:1,duration:.12})}
