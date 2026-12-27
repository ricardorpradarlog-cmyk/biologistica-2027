/* menu: janelas com profundidade. O cartão inclina com o mouse, a foto anda ao contrário do texto e uma luz âmbar segue o ponteiro.
   Cada foto tem um gesto próprio; no Radar, a van anda de verdade. */
import {borra} from '../borra.js';
import {mostra} from '../publico.js';
import {cena,G,medida,onde,lim,mix,calmo,vai} from '../motor.js';
const L=576,A=350,FX=22,FY=15,LL=L+2*FX,AA=A+2*FY;            // cartão e a folga da foto em volta dele
const CAR=[['hospitais','Hospitais','Amostras e material esterilizado','k_hosp'],['laboratorios','Laboratórios','Da coleta à área técnica','k_tubos'],['hemocentros','Bancos de sangue<br>e hemocentros','Sangue e hemocomponentes','k_sangue'],
 ['reproducao','Reprodução humana','Embriões, óvulos e sêmen','k_embriao2'],['medicamentos','Medicamentos','Ambiente, refrigerado e congelado','k_medic'],['pesquisa','Pesquisa e saúde pública','Insumos e vacinas','k_vacina'],['radar','Radar','Acompanhe em tempo real','noite']];
const ATA=[['validacao','Validação'],['documentos','Documentos'],['diretrizes','Diretrizes']];
const suave=t=>t*t*(3-2*t),deg=(a,b,x)=>suave(lim((x-a)/(b-a),0,1));
const mancha=(R,cor,a)=>{const c=document.createElement('canvas');c.width=c.height=R*2;const g=c.getContext('2d'),r=g.createRadialGradient(R,R,0,R,R,R);r.addColorStop(0,`rgba(${cor},${a})`);r.addColorStop(.45,`rgba(${cor},${a*.45})`);r.addColorStop(1,`rgba(${cor},0)`);g.fillStyle=r;g.fillRect(0,0,2*R,2*R);return c};
/* desenha a foto cobrindo a janela; devolve a conversão de px do cartão para px da foto */
const cobre=i=>{const s=Math.max(LL/i.naturalWidth,AA/i.naturalHeight),w=LL/s,h=AA/s;return{x:(i.naturalWidth-w)/2,y:(i.naturalHeight-h)/2,w,h,s}};
const inteira=(g,i)=>{const q=cobre(i);g.drawImage(i,q.x,q.y,q.w,q.h,0,0,LL,AA)};
/* a mesma foto em faixas finas, cada uma com um desvio: balança e ondula sem recorte nem fantasma */
const faixas=(g,i,de,ate,passo,f)=>{const q=cobre(i);for(let y=de;y<ate;y+=passo){const h=Math.min(passo+.6,AA-y);g.drawImage(i,q.x,q.y+y/q.s,q.w,h/q.s,f(y),y,LL,h)}};
const GESTO=[
 /* hospitais: a foto da van, parada */
 (g,i)=>inteira(g,i),
 /* tubos: o reflexo na água ondula */
 (g,i,t,h)=>{const y0=FY+262;g.save();inteira(g,i);g.restore();faixas(g,i,y0,AA,3,y=>Math.sin(y*.42-t*2.1)*deg(y0-4,y0+70,y)*(2.4+2.2*h)+Math.sin(y*.17+t*1.3)*deg(y0,y0+80,y)*1.6)},
 /* bolsa: balança pendurada pelo gancho */
 (g,i,t,h)=>{const a=(Math.sin(t*1.15)+.25*Math.sin(t*2.3+1))*(5.2+5*h);faixas(g,i,0,AA,4,y=>a*Math.pow(deg(FY+18,FY+250,y),.9)*(1-deg(FY+262,FY+330,y)*.75))},
 /* cilindro: vapor frio que sai da tampa e escorre */
 (g,i,t,h,c)=>{const D=15;g.save();g.translate(-D,0);inteira(g,i);g.translate(2*LL,0);g.scale(-1,1);inteira(g,i);g.restore();/* puxa a foto para o cilindro aparecer inteiro e espelha a beirada */for(let j=0;j<11;j++){const v=.12+.05*(j%4),u=((t*v*(1+.5*h)+j*.391)%1),x=FX+500-D+Math.sin(j*2.4+t*.35)*16+(j%2?-1:1)*u*(34+9*(j%5)),y=FY+62-u*(86+7*(j%3))+u*u*36,r=16+u*46;g.globalAlpha=Math.sin(Math.PI*Math.pow(u,.6))*.2*(1+.5*h);g.drawImage(c.m.nevoa,x-r,y-r,2*r,2*r)}g.globalAlpha=1},
 /* frasco: a luz de dentro pulsa como um farol */
 (g,i,t,h,c)=>{inteira(g,i);const p=.5+.5*Math.sin(t*1.5),b=Math.pow(p,2)*(1+.5*h),x=FX+410,y=FY+165;g.globalCompositeOperation='lighter';g.globalAlpha=.16+.5*b;g.drawImage(c.m.quente,x-150,y-150,300,300);g.globalAlpha=.3*b;g.drawImage(c.m.facho,x-430,y-105,440,170);g.globalCompositeOperation='source-over';g.globalAlpha=1},
 /* gelo: névoa baixa que passa entre os frascos */
 (g,i,t,h,c)=>{inteira(g,i);for(let j=0;j<8;j++){const w=230+34*(j%4),x=((t*(9+3.5*(j%3))*(1+1.2*h)+j*131)%(LL+w))-w,y=FY+212+19*(j%4)+Math.sin(t*.4+j)*5;g.globalAlpha=.17+.05*(j%3);g.drawImage(c.m.nevoa,x,y,w,96)}g.globalAlpha=1},
 /* radar: a van passa de lado, com a plotagem à vista, e a noite corre atrás dela */
 (g,i,t,h,c)=>{const s=.372,w=4000*s,H=1080*s,CH=FY+226,y=CH-889*s,vw=408,X=FX+346-vw/2,Y=CH-vw*835/1903+Math.sin(t*8.3)*.5;g.fillStyle='#24060f';g.fillRect(0,0,LL,AA);for(let x=-(c.pista%w);x<LL;x+=w)g.drawImage(i,x,y,w+1,H);
  g.globalAlpha=.8;g.drawImage(c.m.sombra,X-8,CH-17,vw+16,34);g.globalAlpha=1;if(!c.van2.complete||!c.roda.complete)return;g.drawImage(c.van2,X,Y,vw,vw*442/960);
  for(const a of[246.3,1471.6]){const d=vw*.09406;g.save();g.translate(X+vw*a/1903+d/2,Y+vw*.32396+d/2);g.rotate(c.pista/(vw*.0683));g.drawImage(c.roda,-d/2,-d/2,d,d);g.restore()}
  g.globalCompositeOperation='lighter';g.globalAlpha=.85+.05*Math.sin(t*9);g.drawImage(c.m.farol,X+vw*.972,Y+vw*.2564-50,240,100);g.globalCompositeOperation='source-over';g.globalAlpha=1}
];
cena({id:'menu',nome:'Menu',
 html:`<h2 class="a" style="left:72px;top:64px;width:1240px;font-size:74px">Cada material pede um cuidado.</h2>
 <nav class="a atas" aria-label="Atalhos" style="left:1266px;top:76px;width:600px">${ATA.map(([k,n])=>`<button type="button" class="ata" data-vai="${k}">${n}</button>`).join('')}</nav>
 <div class="a grade">${CAR.map(([k,n,s],i)=>`<button type="button" class="a cartao" data-vai="${k}" style="left:${72+i%3*600}px;top:${196+(i/3|0)*376}px"><span class="corpo3"><span class="foto"></span><i class="som"></i><i class="brilho"></i><span class="txt"><b class="larga">${n}</b><span>${s}</span></span><i class="borda"></i></span></button>`).join('')}</div>`,
 css:`.grade{left:0;top:0;width:1920px;height:1080px;pointer-events:none;transform-origin:960px 196px}.grade .cartao{pointer-events:auto}
 .atas{display:flex;justify-content:flex-end;gap:8px}
 .ata{height:68px;padding:0 18px;border-radius:8px;font-size:24px;font-weight:600;color:var(--AM);white-space:nowrap;transition:color .2s,background-color .2s}
 .cartao{width:${L}px;height:${A}px;text-align:left;border-radius:8px;perspective:1100px}
 .corpo3{position:absolute;inset:0;display:block;border-radius:8px;overflow:hidden;background:#1d040a;will-change:transform}
 .foto{position:absolute;left:${-FX}px;top:${-FY}px;width:${LL}px;height:${AA}px;display:block;will-change:transform}
 .som,.borda{position:absolute;inset:0;border-radius:8px}.som{top:128px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.94))}
 .brilho{position:absolute;left:-300px;top:-300px;width:600px;height:600px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,190,104,.3),rgba(242,166,74,.1) 48%,rgba(242,166,74,0));opacity:0;will-change:transform}
 .borda{border:2px solid var(--AM);opacity:0}
 .txt{position:absolute;left:28px;top:238px;width:530px;display:block}.txt b{display:block;font-size:40px;color:var(--LU);white-space:nowrap}.txt span{display:block;margin-top:8px;font-size:26px;line-height:1.36;color:var(--LU2);white-space:nowrap}
 @media(hover:hover) and (pointer:fine){.ata:hover{color:var(--LU);background:rgba(255,241,210,.09)}}`,
 monta(c){c.pista=0;c.m={quente:mancha(120,'255,232,178',.95),nevoa:mancha(80,'226,214,222',.8)};
  const oco=(w,h,f)=>{const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'));return e};
  c.m.facho=oco(440,170,g=>{const r=g.createLinearGradient(440,0,0,0);r.addColorStop(0,'rgba(255,236,190,.8)');r.addColorStop(1,'rgba(255,236,190,0)');g.filter='blur(7px)';g.fillStyle=r;g.beginPath();g.moveTo(438,104);g.lineTo(0,34);g.lineTo(0,118);g.closePath();g.fill();borra(g,7)});
  c.m.farol=oco(300,124,g=>{const r=g.createRadialGradient(6,62,2,6,62,292);r.addColorStop(0,'rgba(255,240,205,.8)');r.addColorStop(.25,'rgba(255,226,170,.36)');r.addColorStop(1,'rgba(255,214,150,0)');g.filter='blur(5px)';g.fillStyle=r;g.beginPath();g.moveTo(4,56);g.lineTo(300,4);g.lineTo(300,120);g.lineTo(4,68);g.closePath();g.fill();borra(g,5)});
  c.m.sombra=oco(366,161,g=>{g.filter='blur(13px)';g.fillStyle='rgba(8,1,4,.95)';g.beginPath();g.roundRect(24,20,318,118,26);g.fill();borra(g,13)});
  c.van2=new Image();c.van2.src='img/van-lado.webp';c.roda=new Image();c.roda.src='img/van-aro.webp';
   /* título em duas linhas: sobe uma linha para o texto de baixo ficar no mesmo lugar */
  c.$$('.txt b br').forEach(e=>e.closest('.txt').style.top='190px');
  c.car=c.$$('.cartao').map((e,i)=>{const q=s=>e.querySelector(s),im=new Image();im.src=`img/${CAR[i][3]}.webp`;const o={e,i,im,pronto:false,foto:q('.foto'),c3:q('.corpo3'),luz:q('.brilho'),txt:q('.txt'),borda:q('.borda'),ax:0,ay:0,x:0,y:0,lx:L/2,ly:A/2,mx:L/2,my:A/2,h:0,ah:0};
   o.cv=c.tela(LL,AA,{pai:o.foto,max:1.5});im.decode().then(()=>{o.pronto=true;o.novo=true}).catch(()=>0);
   c.on(e,'pointerenter',v=>{o.ah=1;if(!o.h){const r=e.getBoundingClientRect();o.lx=(v.clientX-r.left)/r.width*L;o.ly=(v.clientY-r.top)/r.height*A}});
   c.on(e,'pointermove',v=>{if(v.pointerType==='touch')return;const r=e.getBoundingClientRect(),a=lim((v.clientX-r.left)/r.width,0,1),b=lim((v.clientY-r.top)/r.height,0,1);o.ax=a*2-1;o.ay=b*2-1;o.mx=a*L;o.my=b*A});
   c.on(e,'pointerleave',()=>{o.ah=o.ax=o.ay=0});c.on(e,'focus',()=>{if(e.matches(':focus-visible'))o.ah=1});c.on(e,'blur',()=>{o.ah=0});
   c.on(e,'click',()=>{const d=e.dataset.vai;setTimeout(()=>vai(d,{abre:e}),0)});return o});
  /* só os setores do público; quando sobram poucos, os cartões ficam numa fileira centrada; passando de seis, a grade encolhe para quatro por linha */
  const ficam=c.car.filter(o=>!(o.fora=!mostra(o.e.dataset.vai)));c.car.forEach(o=>{if(o.fora)o.e.style.display='none'});c.esc=1;
  const poe=(o,x,y)=>{o.e.style.left=x+'px';o.e.style.top=y+'px'},fila=n=>960-(n*600-24)/2;
  if(ficam.length>6){c.esc=.74;c.$('.grade').style.transform=`translateY(90px) scale(${c.esc})`;ficam.forEach((o,k)=>poe(o,fila(k<4?4:ficam.length-4)+(k%4)*600,196+(k/4|0)*376))}
  else if(ficam.length<=3)ficam.forEach((o,k)=>poe(o,fila(ficam.length)+k*600,384));
  else ficam.forEach((o,k)=>poe(o,72+k%3*600,196+(k/3|0)*376));
  c.$$('.ata').forEach(e=>c.on(e,'click',()=>{const d=e.dataset.vai;setTimeout(()=>vai(d),0)}))},
 entra(c,{dir}){const s=dir<0?-1:1,tl=G.timeline();for(const o of c.car){o.ax=o.ay=o.x=o.y=o.h=o.ah=0;o.novo=true}
  tl.add(c.titulo('h2',{dur:.9}),0);
  /* chegam da frente da estrada, em diagonal: primeiro os que estão mais perto de quem vem */
  c.car.forEach((o,i)=>{const k=s>0?i%3:2-i%3,l=i/3|0;tl.fromTo(o.e,{x:s*(330+90*k),y:46+34*l,rotationY:-s*26,autoAlpha:0,transformPerspective:1500,transformOrigin:s>0?'0% 50%':'100% 50%'},{x:0,y:0,rotationY:0,autoAlpha:1,duration:.98,ease:'sai',clearProps:'transform'},.1+.085*k+.12*l)});
  tl.from(c.$$('.ata'),{autoAlpha:0,x:s*30,duration:.55,stagger:.05},.36);return tl},
 /* a própria foto do cartão cresce até virar o fundo da tela nova, que é a mesma imagem */
 sai(c,{tl,abre}){const o=c.car.find(q=>q.e===abre);c.capa?.remove();if(!o||!o.pronto||calmo.matches)return;const r=onde(abre),{sx,sy,cobre:b}=medida,w=c.capa=document.createElement('div'),k=(t,d,b,e,q)=>`inset(${t}px ${d}px ${b}px ${e}px round ${q}px)`;let im,s;
  if(o.i<CAR.length-1){im=new Image();im.src=o.im.src;s=c.esc*cobre(o.im).s/Math.max(1920/o.im.naturalWidth,1080/o.im.naturalHeight)}else{const v=o.cv.el;im=document.createElement('canvas');im.width=v.width;im.height=v.height;im.getContext('2d').drawImage(v,0,0);s=c.esc*LL/1920}
  w.style.cssText='position:absolute;inset:0;z-index:4;pointer-events:none';im.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover';w.append(im);c.el.parentNode.append(w);
  tl.fromTo(w,{clipPath:k(r.y,1920-r.x-r.w,1080-r.y-r.h,r.x,8)},{clipPath:k(-sy,-sx,-sy,-sx,0),duration:.95,ease:'passa'},0).fromTo(im,{x:r.x+r.w/2-960,y:r.y+r.h/2-540,scale:s},{x:0,y:0,scale:b*1.02,duration:.95,ease:'passa'},0).to(w,{autoAlpha:0,duration:o.i<CAR.length-1?.42:.34,ease:'power1.inOut'},o.i<CAR.length-1?.5:.42).add(()=>w.remove(),1)},
 fim(c){c.capa?.remove();c.capa=null},
 quadro(c,t,dt){const seco=calmo.matches,k=seco?1:1-Math.exp(-dt*9),kl=1-Math.exp(-dt*13),pula=window.motor.pula;c.n=(c.n||0)+1;const r=c.car[CAR.length-1];c.pista+=seco?0:dt*(300+260*r.h);
  for(const o of c.car){o.h=Math.abs(o.h-o.ah)<.003?o.ah:mix(o.h,o.ah,k);o.x=mix(o.x,seco?0:o.ax,k);o.y=mix(o.y,seco?0:o.ay,k);o.lx=mix(o.lx,o.mx,kl);o.ly=mix(o.ly,o.my,kl);
   const s=`${o.x.toFixed(3)},${o.y.toFixed(3)},${o.h.toFixed(3)},${o.lx.toFixed(1)},${o.ly.toFixed(1)}`;if(s!==o.s){o.s=s;o.c3.style.transform=o.h||Math.abs(o.x)+Math.abs(o.y)>.002?`rotateX(${(-o.y*6.5).toFixed(2)}deg) rotateY(${(o.x*8).toFixed(2)}deg) scale(${(1+.018*o.h).toFixed(4)})`:'';
    o.foto.style.transform=`translate(${(-o.x*15).toFixed(1)}px,${(-o.y*10).toFixed(1)}px)`;o.txt.style.transform=`translate(${(o.x*10).toFixed(1)}px,${(o.y*6).toFixed(1)}px)`;o.luz.style.transform=`translate(${o.lx.toFixed(1)}px,${o.ly.toFixed(1)}px)`;o.luz.style.opacity=o.h.toFixed(3);o.borda.style.opacity=(.75*o.h).toFixed(3)}
   /* gestos a 30 quadros quando ninguém aponta, a 60 no cartão apontado */
   if(o.fora||!o.pronto||pula||(!o.novo&&(seco||(!o.h&&(c.n+o.i)%2))))continue;o.novo=false;GESTO[o.i](o.cv.g,o.im,seco?1.05:t,o.h,c)}}
});
