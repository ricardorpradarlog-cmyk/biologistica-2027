/* laboratorios: a temperatura muda a cena. Arraste o mercúrio: fora de 2 a 8 °C a foto esquenta ou esfria e a frase acende. */
import {cena,G,medida,lim,mix,calmo} from '../motor.js';
import {Foto} from '../foto.js';
const MIN=-6,MAX=16,MEIO=5,GRAU=20,Y0=260;                       // escala do termômetro: 20 px por grau, 5 °C em y=260 do desenho
/* tubos na foto (px): centro e altura da superfície, meia largura, jeito de balançar, área de toque */
const TUBOS=[{x:1201.5,y:455,w:57,f:8.6,n:'amarela',t:232},{x:1389,y:387,w:70.4,f:7.4,n:'vermelha',t:102},{x:1577,y:450,w:59.3,f:8.2,n:'lilás',t:228}];
const passo=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const riscos=Array.from({length:MAX-MIN+1},(_,i)=>{const g=MIN+i,y=Y0-(g-MEIO)*GRAU;return g>=2&&g<=8?'':`M${g%5?137:130} ${y}H145`}).join('');
cena({id:'laboratorios',nome:'Laboratórios',
 fundo:`<div class="veu"></div><div class="base"></div>${TUBOS.map((q,i)=>`<button class="tubo" type="button" data-i="${i}" aria-label="Balançar o tubo de tampa ${q.n}"></button>`).join('')}`,
 html:`<h2 class="a" style="left:72px;top:96px;width:1060px;font-size:112px">A temperatura<br>não pode falhar.</h2>
  <p class="a ap" style="left:76px;top:356px;width:790px;font-size:34px">Da unidade de coleta à área técnica, em rotas programadas e coletas eventuais.</p>
  <p class="a ap frase" style="left:76px;top:540px;width:780px;font-size:30px;color:var(--LU2)"><b>Amostra fora da faixa pode virar nova coleta do paciente.</b> <span class="resto">Horário, volumes, fotos e temperatura de cada coleta.</span></p>
  <div class="a termo" style="left:922px;top:150px;width:300px;height:586px">
   <div class="faixa">Faixa de<br>2 a 8 °C</div>
   <svg class="a" viewBox="0 0 300 586" width="300" height="586" aria-hidden="true">
    <defs><clipPath id="lab-vidro"><path d="M155 34a7 7 0 0 1 14 0V506a24 24 0 1 1-14 0Z"/></clipPath>
     <linearGradient id="lab-merc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8E1220"/><stop offset=".34" stop-color="#E0364A"/><stop offset=".6" stop-color="#C6202F"/><stop offset="1" stop-color="#8E1220"/></linearGradient></defs>
    <path class="traco" d="${riscos}"/>
    <path class="vidro" d="M145 32a17 17 0 0 1 34 0V500a35 35 0 1 1-34 0Z"/>
    <g clip-path="url(#lab-vidro)"><rect class="merc" x="130" y="0" width="64" height="900" fill="url(#lab-merc)"/></g>
    <path class="brilho" d="M151.5 34V486M141 520a22 22 0 0 0-1 14"/></svg>
   <button class="pino" type="button" aria-label="Mudar a temperatura" aria-valuetext="5 °C"><span class="leitura"><i></i><b>5 °C</b></span></button></div>
  <div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/b0.webp" alt="Logo Fleury" style="left:79px;top:37px;width:172px;height:76px">
    <img class="a" src="img/b1.webp" alt="Logo Dasa" style="left:345px;top:45px;width:218px;height:60px">
    <img class="a" src="img/b2.webp" alt="Logo Sabin" style="left:650px;top:40px;width:186px;height:70px">
    <img class="a" src="img/b3.webp" alt="Logo Hermes Pardini" style="left:940px;top:40px;width:186px;height:70px">
    <img class="a" src="img/b4.webp" alt="Logo Richet" style="left:1263px;top:26px;width:118px;height:99px">
    <img class="a" src="img/b5.webp" alt="Logo Laboratório São Marcos" style="left:1496px;top:52px;width:231px;height:45px"></div></div>`,
 css:`.veu,.base{position:absolute;pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
  .veu{left:0;top:0;width:1240px;height:1080px;background:linear-gradient(90deg,rgba(46,7,17,.86),rgba(46,7,17,.7) 45%,rgba(46,7,17,0))}
  .base{left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.92) 60%)}
  .tubo{position:absolute}
  .frase{isolation:isolate}.frase i{position:absolute;z-index:-1;border-radius:6px;background:var(--VM);transform-origin:0 50%;transform:scaleX(0)}
  .termo{pointer-events:none!important}
  .faixa{position:absolute;left:8px;top:${Y0-3*GRAU}px;width:171px;height:${6*GRAU}px;padding:25px 0 0 15px;border:solid var(--LU);border-width:3px 0;background:linear-gradient(90deg,rgba(255,241,210,.1),rgba(255,241,210,.28));font-size:26px;line-height:1.24;font-weight:650;white-space:nowrap}
  .traco{stroke:var(--LU);stroke-opacity:.5;stroke-width:2}
  .vidro{fill:rgba(46,7,17,.34);stroke:var(--LU);stroke-width:2.6}.brilho{fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:2.4;stroke-linecap:round}
  .pino{position:absolute;left:96px;top:-10px;width:200px;height:606px;pointer-events:auto}
  .leitura{position:absolute;left:87px;top:${Y0+10-28}px;width:104px;height:56px;border-radius:8px;background:var(--LU);color:var(--NO);font-size:30px;line-height:56px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}
  .leitura i{position:absolute;left:-16px;top:26px;width:17px;height:4px;background:var(--LU)}
  .leitura.fora,.leitura.fora i{background:var(--VM)}.leitura.fora{color:var(--LU)}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}`,
 monta(c){
  c.f=new Foto(c,{img:'img/tubos.webp',alt:'Tubos de amostra ao pôr do sol',forca:22,foco:.55,agua:[.70,.0016,60,.7],liq:TUBOS.map(q=>({x:q.x/1920,y:q.y/1080,w:q.w/1920,s:.034,tilt:0,onda:0})),luz:[.72,.56,0,.62],luzC:[1,.30,.10]});
  c.b={q:TUBOS.map(()=>({a:0,v:0}))};c.d={merc:c.$('.merc'),lei:c.$('.leitura'),num:c.$('.leitura b'),frase:c.$('.frase b'),resto:c.$('.resto'),pino:c.$('.pino')};
  c.arrasta(c.d.pino,{eixo:'xy',inicio(d){const b=c.b;b.mao=true;b.t0=b.t;b.alvo=MEIO;c.volta?.kill()},
   move(d){const b=c.b,x=b.t0-d.dy/GRAU;b.t1=x>MAX?MAX+1.4*(1-Math.exp((MAX-x)/3)):x<MIN?MIN-1.4*(1-Math.exp((x-MIN)/3)):x;b.andou=d.andou},
   solta(d){const b=c.b;b.mao=false;b.foi=d.andou>=6;b.t1=null;if(b.foi)b.v=lim(-(d.vy||0)/GRAU,-34,34)}});
  /* sem arrastar (toque curto ou teclado): sobe, mostra e volta. No próximo toque, desce */
  c.on(c.d.pino,'click',()=>{const b=c.b;if(b.foi){b.foi=false;return}c.usou();b.lado=-(b.lado||-1);b.alvo=b.lado>0?14:-4;c.volta?.kill();c.volta=c.depois(1.9,()=>{b.alvo=MEIO})});
  const mexe=(i,f)=>{const q=c.b.q[i];q.v=lim(q.v+f,-3.2,3.2)};
  c.on('.tubo','click',(e,el)=>{const i=+el.dataset.i,r=el.getBoundingClientRect(),l=e.detail?Math.sign(e.clientX-r.left-r.width/2)||1:c.b.q[i].v>0?1:-1;mexe(i,-l*2.3);c.b.q[i].on=1});
  c.on('.tubo','pointerenter',(e,el)=>{if(e.pointerType!=='touch')mexe(+el.dataset.i,(e.movementX<0?1:-1)*.7)});
 },
 mede(c){
  /* avanço da foto: abre lugar para o termômetro à esquerda dos tubos. Em tela mais quadrada avança menos, para caberem os três */
  const q=lim((medida.sy>1?medida.cobre-1:0)/.333,0,1),u=c.f.u;u.zoom=mix(.11,.03,q);u.cx=mix(.10,.30,q);u.cy=.13;
  const X=x=>1920*(u.cx+(x/1920-u.cx)*(1+u.zoom)),Y=y=>1080*(u.cy+(y/1080-u.cy)*(1+u.zoom));c.$$('.tubo').forEach((e,i)=>{const T=TUBOS[i];e.style.cssText=`left:${(X(T.x)-T.w*1.24).toFixed(0)}px;top:${Y(T.t).toFixed(0)}px;width:${(T.w*2.48).toFixed(0)}px;height:${(772-Y(T.t)).toFixed(0)}px`});
  /* uma barra vermelha por linha da frase, na medida exata do texto */
  const p=c.$('.frase'),k=p.getBoundingClientRect(),e=k.width/780||1;p.querySelectorAll('i').forEach(x=>x.remove());let ini=0;c.barras=[...c.d.frase.getClientRects()].map((r,i,L)=>{const el=document.createElement('i'),w=r.width/e+(i<L.length-1?20:14);el.style.cssText=`left:${((r.left-k.left)/e-10).toFixed(1)}px;top:${((r.top-k.top)/e+(r.height/e-41)/2).toFixed(1)}px;width:${w.toFixed(1)}px;height:41px`;p.append(el);const o={el,ini,w};ini+=w;return o});c.barras.total=ini;c.b.cor=-1},
 entra(c){const b=c.b;Object.assign(b,{t:calmo.matches?MEIO:MIN+1.5,v:0,alvo:calmo.matches?MEIO:MIN+1.5,mao:false,foi:false,t1:null,lado:0,txt:'',fora:null,cor:-1,chegou:calmo.matches});for(const q of b.q)q.a=q.v=q.on=0;c.volta=null;
  if(!calmo.matches)c.depois(.62,()=>{if(!b.mao)b.alvo=MEIO});
  c.dica('Arraste o mercúrio',700,656,{espera:2.4});
  return G.timeline().add(c.titulo('h2'),0).add(c.chega('.ap',{y:26,passo:.11}),.16).from(c.$('.termo'),{autoAlpha:0,y:26,duration:.8},.22).add(c.chega('.clientes',{y:34,dur:.85}),.34)},
 quadro(c,t,dt){const b=c.b,u=c.f.u,d=c.d,parado=calmo.matches,antes=b.t;
  if(b.mao&&b.t1!=null){b.t=b.t1;b.v=0}
  else if(!b.mao){const n=Math.ceil(dt*180),h=dt/n,w=parado?14:7,z=parado?1:.44;for(let i=0;i<n;i++){b.v+=(-w*w*(b.t-b.alvo)-2*z*w*b.v)*h;b.t+=b.v*h}}
  const vt=(b.t-antes)/dt,quente=passo(8,15,b.t),frio=passo(2,-5,b.t),sai=Math.abs(b.t-MEIO)-3;if(sai<0||b.mao)b.chegou=true;const fora=b.chegou?lim(sai/1.1,0,1):0;
  /* a cena inteira segue o mercúrio */
  u.temp=quente*.86-frio*.95;u.vida=1-.62*frio;u.escuro=.1*frio;u.luz[2]=quente*.5;u.agua[1]=.0016+.0022*quente;u.agua[3]=mix(.7,.16,frio)+.9*quente;
  b.q.forEach((q,i)=>{const T=TUBOS[i],w=T.f,ag=quente*(Math.sin(t*(5.3+i)+i*2)+.7*Math.sin(t*(8.9-i*.7)+i))*5.4,n=Math.ceil(dt*180),h=dt/n;for(let k=0;k<n;k++){q.v+=(-w*w*q.a-1.5*q.v+(parado?0:ag)-lim(vt,-60,60)*.085*(i-1.2))*h;q.a+=q.v*h}
   q.on=Math.max(quente,(q.on||0)*Math.exp(-dt*1.1));const l=u.liq[i];l.tilt=Math.tan(lim(q.a,-.3,.3))*T.w/1080;l.onda=parado?0:(.0042*quente+.0022*(q.on-quente))*(1-frio)});
  /* termômetro e frase */
  const y=(MEIO-b.t)*GRAU;d.merc.setAttribute('y',(Y0+y).toFixed(1));d.lei.style.transform=`translate(0,${y.toFixed(1)}px)`;
  const g=Math.round(b.t),x=(g<0?'−':'')+Math.abs(g)+' °C';if(x!==b.txt){b.txt=x;d.num.textContent=x;d.pino.setAttribute('aria-valuetext',x)}
  const f=b.t<2||b.t>8;if(f!==b.fora){b.fora=f;d.lei.classList.toggle('fora',f)}
  if(Math.abs(fora-b.cor)>.002){b.cor=fora;for(const q of c.barras)q.el.style.transform=`scaleX(${lim((fora*c.barras.total-q.ini)/q.w,0,1).toFixed(4)})`;d.frase.style.color=fora>.5?'var(--LU)':'';d.resto.style.opacity=(1-.42*fora).toFixed(2)}}
});
