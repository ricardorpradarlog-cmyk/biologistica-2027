/* capa: a van chega na chuva, freia, e o farol acende o título. Arraste a van: a luz vai junto. */
import {cena,G,Van,mundo,medida,lim,mix,calmo,avanca} from '../motor.js';
import {publico,trocaPublico} from '../publico.js';
const X=482,Y=889,L=968,FX=X+.4758*L,FY=Y-.1823*L,CX=1500,CY=560,RAIO=632;
cena({id:'capa',nome:'Capa',rodape:false,vanLivre:true,
 fundo:'<div class="estrada"></div>',
 html:`<div class="halo"></div><div class="claro"><div class="dentro">
  <h1 class="a" style="left:1140px;top:300px;width:760px;font-size:132px">Nada viaja<br>no escuro.</h1>
  <p class="a sub" style="left:1146px;top:612px;width:640px;font-size:40px;line-height:1.35">A logística que a saúde acompanha de perto, da coleta à assinatura.</p>
  <button class="bt a ir" type="button" style="left:1146px;top:800px">Dar a partida</button>
  <button class="a cheia" type="button" style="left:1410px;top:800px">Abrir em tela cheia</button>
  <button class="a mus" type="button" data-musica aria-pressed="true" style="left:1128px;top:884px"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 18V5.500L20 3.500V16"/><circle cx="5.700" cy="18" r="2.800"/><circle cx="17.200" cy="16" r="2.800"/><path class="nao" d="M2.500 3.500 21.500 21.500"/></svg><span>Música ligada</span></button>
  <button class="a troca" type="button" data-som style="left:1410px;top:884px">Trocar música</button></div></div>
  <img class="a logo" src="img/logo_branco.webp" alt="Biologística" style="left:72px;top:64px;width:300px;height:112px;object-fit:contain">
  <div class="a pe" style="left:72px;top:930px"><h3 style="font-size:44px">Apresentação institucional</h3><p style="font-size:28px;color:var(--AP);margin-top:8px">2027</p></div>`,
 css:`.estrada{position:absolute;left:0;top:0;width:8000px;height:1080px;background:url(img/noite.webp) repeat-x 0 0/4000px 1080px}
  .claro{position:absolute;inset:calc(-1*var(--sy)) calc(-1*var(--sx));color:var(--NO);background:radial-gradient(circle at calc(940px + var(--sx)) calc(640px + var(--sy)),#FFFDF6 0,#FFF6E0 260px,#FFF1D2 700px);pointer-events:none}
  .claro .bt{pointer-events:auto}.dentro{position:absolute;left:var(--sx);top:var(--sy);width:1920px;height:1080px}
  .mus{display:flex;align-items:center;gap:14px}.mus svg{width:28px;height:28px;fill:none;stroke:var(--VM);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
  .cheia,.mus,.troca{height:68px;padding:0 18px;border-radius:8px;font-size:26px;font-weight:600;pointer-events:auto;transition:color .2s}
  @media(hover:hover) and (pointer:fine){.cheia:hover,.mus:hover,.troca:hover{color:var(--VM)}}
  .halo{position:absolute;left:-900px;top:-900px;width:1800px;height:1800px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,241,210,.62) 66%,rgba(255,232,184,.26) 78%,rgba(255,220,160,0));pointer-events:none}
  .pub{position:relative;pointer-events:auto!important;margin-left:22px;font-size:22px;font-weight:600;color:var(--LU2);text-decoration:underline;text-underline-offset:5px}
  .van{z-index:2}`,
 monta(c){const p=c.$('.pe p');if(publico.id!=='completa'){p.textContent=publico.nome+' · 2027';p.style.color='var(--AM)'}
  if(!publico.travado){const b=document.createElement('button');b.type='button';b.className='pub';b.textContent='Trocar tipo de cliente';p.append(b);c.on(b,'click',trocaPublico)}
  c.luz={r:0,x:FX,y:FY,d:0};c.halo=c.$('.halo');c.claro=c.$('.claro');c.g=new Van(c.corpo,{w:L,x:-900,y:Y});c.chao=0;c.acesa=1;
  const t=c.chuva=c.tela(1920,1080,{pai:c.fundo,max:1});t.gotas=Array.from({length:170},()=>({x:Math.random()*2300-200,y:Math.random()*1080,z:.35+Math.random()*.9}));
  c.on('.ir','click',avanca);c.on('.mus','click',()=>import('../som.js').then(m=>m.alterna()));c.on('.troca','click',()=>window.musica?.trocar());import('../som.js').then(m=>m.pinta()).catch(()=>0);const ch=c.$('.cheia');ch.hidden=!document.fullscreenEnabled;c.on(ch,'click',()=>document.querySelector('#cheia').onclick());document.addEventListener('fullscreenchange',c.cheiaMuda=()=>{ch.hidden=!!document.fullscreenElement});
  c.arrasta(c.g.el,{eixo:'x',inicio(){G.killTweensOf(c.g);G.killTweensOf(c.luz);c.tl?.progress(1);c.x0=c.g.x},
   move(d){const x=c.x0-X+d.dx;c.g.x=X+(x<0?-460*(1-Math.exp(x/460)):x)},
   solta(d){if(d.andou<6){G.timeline().to(c.g,{farol:.08,duration:.07},0).to(c.luz,{r:0,duration:.08,ease:'none'},0).to(c.g,{farol:1,duration:.09},.3).to(c.luz,{r:RAIO,duration:.5},.3);return}
    if(c.g.x-X>300||d.vx>1100)return avanca();G.to(c.g,{x:X,duration:1.1,ease:'freia'})}});
  c.pinta=()=>{const l=c.luz,x=l.x+(c.g.x-X)*l.d,sx=medida.sx,sy=medida.sy;const r=Math.max(0,l.r),m=`radial-gradient(circle at ${(x+sx).toFixed(1)}px ${(l.y+sy).toFixed(1)}px,#000 ${(r*.9).toFixed(1)}px,rgba(0,0,0,.72) ${(r*.95).toFixed(1)}px,transparent ${(r*1.03).toFixed(1)}px)`;c.claro.style.maskImage=c.claro.style.webkitMaskImage=m;c.claro.style.visibility=r>2?'':'hidden';c.g.facho=c.acesa*(1-Math.min(1,r/300));G.set(c.halo,{x,y:l.y,scale:l.r/740})}},
 solta(c){document.removeEventListener('fullscreenchange',c.cheiaMuda)},
 entra(c){const l=c.luz;Object.assign(l,{r:0,x:FX,y:FY,d:1});c.g.poe({x:-900,farol:1,facho:1,opacidade:1});c.vel=1;
  const tl=G.timeline();tl.fromTo(c.g,{x:-900},{x:X,duration:1.9,ease:'freia'},0).to(c,{vel:0,duration:1.7,ease:'power2.out'},.1)
   .from(c.$('.logo'),{autoAlpha:0,y:-16,duration:.8},.5).add(c.chega('.pe>*',{y:20}),.9)
   .to(l,{r:RAIO,duration:1,ease:'sai'},1.35).to(l,{x:CX,y:CY,duration:1.15,ease:'sai'},1.35)
   .add(c.titulo('h1',{dur:1}),1.55).add(c.chega('.sub',{y:26}),1.95).add(c.chega('.ir,.cheia,.mus,.troca',{y:22}),2.15);
  c.dica('Arraste o carro',690,926,{espera:4.2});return tl},
 quadro(c,t,dt){const v=c.vel*2600+mundo.v*.9;c.chao=(c.chao+v*dt)%4000;c.$('.estrada').style.transform=`translate3d(${(-c.chao-medida.sx).toFixed(1)}px,0,0)`;
  c.g.extra+=c.vel*2600*dt*.35;if(!calmo.matches&&c.vel<.05)c.g.y=Y+Math.sin(t*31)*.35;c.g.quadro(dt);c.pinta();if(window.motor.pula||calmo.matches)return;
  const{g,gotas}=c.chuva;g.clearRect(0,0,1920,1080);g.lineCap='round';for(const p of gotas){const q=(1150+p.z*900)*dt;p.y+=q;p.x-=q*.12+v*dt*p.z*.55;if(p.y>1090){p.y=-40;p.x=Math.random()*2400-200}if(p.x<-220)p.x+=2360;
   g.strokeStyle=`rgba(255,225,205,${.05+.13*p.z*p.z*.6})`;g.lineWidth=.7+p.z*.8;const h=26+46*p.z;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+h*.12+v*.012*p.z,p.y-h);g.stroke()}},
 /* partida: a van arranca, leva a luz embora e a próxima tela surge no rastro */
 sai(c,{tl,para,dir}){if(dir<0||calmo.matches||para.id!=='numeros')return;const l=c.luz;c.tl?.progress(1);G.killTweensOf(c.g);G.killTweensOf(l);
  tl.to(c.g,{x:3300,duration:1.25,ease:'power2.in'},0).to(l,{r:RAIO+90,duration:.7,ease:'power1.in'},0).to([c.$('.logo'),c.$('.pe')],{autoAlpha:0,duration:.4,ease:'power1.in'},.35)
   .set(para.el,{autoAlpha:0},0).to(para.el,{autoAlpha:1,duration:.5,ease:'power1.out'},.95).add(()=>para.tl?.play(),1);
  c.van.poe({x:-420});tl.to(mundo,{x:'+=1500',duration:1.3,ease:'passa'},.5);return true}
});
