/* pesquisa: sem registro, não há prova. A névoa cobre o gelo e os frascos estão apagados. Cada registro acende um frasco; com os quatro, a névoa vai embora e o comprovante aparece. */
import {cena,G,dedo,medida,lim,mix,calmo} from '../motor.js';
import {Foto} from '../foto.js';
/* frascos na foto (px): gargalo, profundidade, líquido [x,y,l,a], corpo [x,y,l,a], etiqueta (largura, corda) */
const FR=[
 {t:'Foto',a:'a foto',g:[940,432],d:.28,q:[870,528,141,262],c:[868,350,146,430],w:126,k:42,m:'linear-gradient(#000 84%,transparent)'},
 {t:'Temperatura',a:'a temperatura',g:[1250,243],d:.42,q:[1125,394,258,440],c:[1122,88,264,684],w:232,k:64,m:'linear-gradient(#000 88%,transparent)'},
 {t:'Horário',a:'o horário',g:[1499,336],d:.33,q:[1416,444,174,204],c:[1412,240,182,404],w:168,k:48,m:'linear-gradient(163deg,#000 66%,transparent 86%)'},
 {t:'Quem recebeu',a:'quem recebeu',g:[1713,376],d:.32,q:[1661,452,114,122],c:[1652,318,132,262],w:228,k:38,m:'linear-gradient(158deg,#000 56%,transparent 80%)'}];
/* os três do fundo não têm marcador: acendem quando os quatro registros estão feitos */
const FUNDO=[{q:[1040,548,65,86],d:.3},{q:[1596,526,48,48],d:.32},{q:[1812,493,60,32],d:.34}];
cena({id:'pesquisa',nome:'Pesquisa e saúde pública',
 fundo:`${FR.map(()=>`<i class="treva"></i><i class="clarao"></i>`).join('')}${FUNDO.map(()=>'<i class="treva longe"></i>').join('')}<div class="veu"></div><div class="base"></div>
  ${FR.map((f,i)=>`<div class="frasco" data-i="${i}"><button class="toque" type="button" aria-label="Registrar ${f.a}" style="left:${f.c[0]-f.g[0]}px;top:${f.c[1]-f.g[1]}px;width:${f.c[2]}px;height:${f.c[3]}px"></button>
   <span class="marca" style="left:${f.q[0]+f.q[2]/2-f.g[0]}px;top:${f.q[1]+Math.min(f.q[3]*.42,118)-f.g[1]}px"><i></i><b></b></span>
   <div class="etiqueta" aria-hidden="true"><i class="corda" style="height:${f.k}px"></i><span style="width:${f.w}px;top:${f.k-15}px">${f.t}</span></div></div>`).join('')}`,
 html:`<h2 class="a" style="left:72px;top:96px;width:1060px;font-size:112px">Sem registro,<br>não há prova.</h2>
  <p class="a ap" style="left:76px;top:356px;width:790px;font-size:34px">Amostras de pesquisa clínica, insumos, vacinas e material de laboratórios centrais.</p>
  <p class="a ap frase" style="left:76px;top:540px;width:780px;font-size:30px;color:var(--LU2)"><b>Sem registro, a amostra perde valor para o estudo.</b> <span class="prova">Comprovante em PDF e validação térmica do transporte.</span></p>
  <div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/p0.webp" alt="Logo Fiocruz" style="left:111px;top:26px;width:108px;height:99px">
    <img class="a" src="img/p1.webp" alt="Logo Funed, Fundação Ezequiel Dias" style="left:352px;top:43px;width:204px;height:64px">
    <img class="a" src="img/p2.webp" alt="Logo EMSERH, Empresa Maranhense de Serviços Hospitalares" style="left:640px;top:44px;width:207px;height:63px">
    <img class="a" src="img/p3.webp" alt="Logo Fundação ABC" style="left:962px;top:29px;width:141px;height:92px">
    <img class="a" src="img/p4.webp" alt="Logo IDOR, Instituto D'Or de Pesquisa e Ensino" style="left:1260px;top:26px;width:125px;height:99px">
    <img class="a" src="img/p5.webp" alt="Logo A.C.Camargo Cancer Center" style="left:1554px;top:26px;width:115px;height:99px"></div></div>`,
 css:`.veu,.base{position:absolute;pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
  .veu{left:0;top:0;width:1200px;height:1080px;background:linear-gradient(90deg,rgba(46,7,17,.88),rgba(46,7,17,.8) 42%,rgba(46,7,17,.55) 64%,rgba(46,7,17,.14) 80%,rgba(46,7,17,0))}
  .base{left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.92) 60%)}
  .treva,.clarao{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0}
  .treva{background:linear-gradient(180deg,rgba(18,0,5,.729),rgba(17,0,5,.792) 60%,rgba(20,0,8,.624));border-radius:26px;filter:blur(7px)}
  .clarao{background:radial-gradient(closest-side,rgba(255,235,195,.62),rgba(255,225,175,.22) 52%,rgba(255,222,170,0));opacity:0}
  .frasco{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}
  .toque{position:absolute}
  .marca{position:absolute;width:0;height:0;pointer-events:none}.marca i,.marca b{position:absolute;border-radius:50%}
  .marca i{left:-26px;top:-26px;width:52px;height:52px;border:3px solid var(--LU)}.marca b{left:-9px;top:-9px;width:18px;height:18px;background:var(--AM)}
  .etiqueta{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;visibility:hidden}
  .corda{position:absolute;left:-1px;top:0;width:2.5px;background:var(--LU)}
  .etiqueta span{position:absolute;left:0;transform:translateX(-50%);height:62px;padding-top:11px;border-radius:8px;background:var(--LU);color:var(--NO);font-size:28px;line-height:48px;font-weight:700;text-align:center;white-space:nowrap;box-shadow:0 8px 22px rgba(24,3,9,.4)}
  .etiqueta span::before{content:"";position:absolute;left:50%;top:7px;width:11px;height:11px;margin-left:-5.5px;border-radius:50%;background:var(--BR)}
  .frase{isolation:isolate}.frase i{position:absolute;z-index:-1;border-radius:6px;background:var(--LU);transform-origin:0 50%;transform:scaleX(0)}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}`,
 monta(c){
  c.f=new Foto(c,{img:'img/vacina.webp',alt:'Frascos de vacina iluminados sobre o gelo',forca:26,foco:.4,fog:[.50,1.7,2.4,.9],luz:[.66,.5,.25,.30],luzC:[1,.84,.62]});
  c.e=c.$$('.frasco').map((el,i)=>({el,treva:c.$$('.treva')[i],clarao:c.$$('.clarao')[i],marca:el.querySelector('.marca'),tag:el.querySelector('.etiqueta'),on:0,luz:0,f:FR[i]}));
  for(const e of c.e){const q=e.f.q;e.treva.style.width=q[2]-6+'px';e.treva.style.height=q[3]+'px';e.clarao.style.width=q[2]*2.7+'px';e.clarao.style.height=q[3]*1.7+'px';if(e.f.m)e.treva.style.maskImage=e.treva.style.webkitMaskImage=e.f.m}
  c.longe=c.$$('.longe').map((el,i)=>{const q=FUNDO[i].q;el.style.cssText=`width:${q[2]-4}px;height:${q[3]}px;border-radius:9px;filter:blur(4px)`;return{el,...FUNDO[i]}});
  c.b={};c.prova=c.$('.prova');
  const reg=el=>c.registra(+el.closest('.frasco').dataset.i);
  c.on('.toque','pointerenter',(e,el)=>{if(e.pointerType!=='touch'&&c.b.pronto)reg(el)});c.on('.toque','click',(e,el)=>reg(el));
  /* um registro: o frasco acende e a etiqueta cai no gargalo, balançando */
  c.registra=(i,auto)=>{const e=c.e[i];if(e.on)return;e.on=1;c.b.n++;if(!auto){c.usou();c.auto?.kill()}const n=c.b.n;
   const tl=G.timeline().to(e,{luz:1,duration:.5,ease:'power2.out'},0).to(e.marca,{autoAlpha:0,scale:1.7,duration:.32,ease:'power2.out'},0)
    .set(e.tag,{autoAlpha:1},.04).fromTo(e.tag,{y:-26,scale:.92},{y:0,scale:1,duration:.34,ease:'sai'},.04).fromTo(e.tag,{rotation:i%2?17:-17},{rotation:0,duration:1.5,ease:'elastic.out(1,.28)'},.04);
   if(calmo.matches)tl.progress(1);
   G.to(c.b,{nev:[1.75,1.55,1.3,1,0][n],duration:n===4?2.4:.9,ease:n===4?'power2.inOut':'power1.out',overwrite:'auto'});
   if(n===4)c.usou(),G.to(c.b,{todos:1,duration:.9,ease:'power2.out',delay:.35}),G.to(c.b,{frase:1,duration:calmo.matches?.01:.85,ease:'power2.inOut',delay:calmo.matches?0:.45})};
 },
 mede(c){c.oy=medida.sy>1?540:70;c.fundo.style.transformOrigin=`50% ${c.oy}px`;
  /* tela mais quadrada que 16:9: afasta a foto para os quatro frascos caberem */
  const q=lim((medida.sy>1?medida.cobre-1:0)/.333,0,1);c.f.u.zoom=mix(.035,-.18,q);c.f.u.cy=mix(.5,.04,q);
  const p=c.$('.frase'),k=p.getBoundingClientRect(),e=k.width/780||1;p.querySelectorAll('i').forEach(x=>x.remove());let ini=0;c.barras=[...c.prova.getClientRects()].map(r=>{const el=document.createElement('i'),w=r.width/e+20;el.style.cssText=`left:${((r.left-k.left)/e-10).toFixed(1)}px;top:${((r.top-k.top)/e+(r.height/e-41)/2).toFixed(1)}px;width:${w.toFixed(1)}px;height:41px`;p.append(el);const o={el,ini,w};ini+=w;return o});c.barras.total=ini;c.b.fr=-1},
 entra(c){const b=c.b;Object.assign(b,{n:0,todos:0,nev:2,frase:0,fr:-1,x:.66,y:.5,ab:0,pronto:false});for(const e of c.e){e.on=e.luz=0;G.set(e.tag,{autoAlpha:0,rotation:0,y:0,scale:1});G.set(e.marca,{autoAlpha:0,scale:.92})}
  c.depois(.9,()=>{b.pronto=true});
  /* ninguém mexeu: depois de um tempo os registros acontecem sozinhos */
  c.auto=c.depois(7.5,()=>{const l=[0,1,2,3];const f=()=>{const i=l.find(i=>!c.e[i].on);if(i==null)return;c.registra(i,true);c.auto=c.depois(1.3,f)};f()});
  c.dica('Toque nos frascos',548,650,{icone:'clica',espera:2.2});
  return G.timeline().add(c.titulo('h2'),0).add(c.chega('.ap',{y:26,passo:.11}),.16).add(c.chega('.clientes',{y:34,dur:.85}),.34).to(b,{nev:1.75,duration:1.4},.2).to(c.e.map(e=>e.marca),{autoAlpha:1,scale:1,duration:.5,stagger:{each:.07,from:0}},.62)},
 quadro(c,t,dt){const b=c.b,u=c.f.u,k=1-Math.exp(-dt*7),x=.5+(dedo.x-960)/1920/medida.cobre,y=(c.oy+(dedo.y-c.oy)/medida.cobre)/1080;
  b.x=mix(b.x,dedo.dentro?x:.66,k);b.y=mix(b.y,dedo.dentro?y:.5,k);b.ab=mix(b.ab,dedo.dentro?.92:.15,k*.6);u.luz[0]=b.x;u.luz[1]=b.y;u.luz[2]=dedo.dentro?.34:.12;u.fog[1]=b.nev;u.fog[3]=b.ab;
  const puls=calmo.matches?0:(t%2.3)/2.3;
  for(const e of c.e){const f=e.f,z=1+u.zoom+u.zper*f.d,p=c.f.naTela(f.g[0],f.g[1],f.d),X=(gx,gy)=>`translate3d(${(p.x+(gx-f.g[0])*z).toFixed(1)}px,${(p.y+(gy-f.g[1])*z).toFixed(1)}px,0) scale(${z.toFixed(4)})`,q=f.q;
   e.el.style.transform=X(f.g[0],f.g[1]);e.treva.style.transform=X(q[0]+3,q[1]);e.clarao.style.transform=X(q[0]+q[2]/2-q[2]*1.35,q[1]+q[3]*.45-q[3]*.85);
   e.treva.style.opacity=(.92*(1-e.luz)).toFixed(3);e.clarao.style.opacity=(e.luz*.34).toFixed(3);
   if(!e.on)e.marca.firstElementChild.style.transform=`scale(${(1+.55*puls).toFixed(3)})`,e.marca.firstElementChild.style.opacity=(1-puls).toFixed(3)}
  if(Math.abs(b.frase-b.fr)>.002){b.fr=b.frase;for(const q of c.barras)q.el.style.transform=`scaleX(${lim((b.frase*c.barras.total-q.ini)/q.w,0,1).toFixed(4)})`;c.prova.style.color=b.frase>.5?'var(--NO)':''}
  for(const e of c.longe){const z=1+u.zoom+u.zper*e.d,p=c.f.naTela(e.q[0]+2,e.q[1],e.d);e.el.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${z.toFixed(4)})`;e.el.style.opacity=(.85*(1-b.todos)).toFixed(3)}}
});
