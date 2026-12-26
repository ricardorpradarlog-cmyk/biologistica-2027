/* cme: na ordem em que acontece. 1: o esterilizado sai da Central e é entregue no hospital. 2: na mesma parada, o contaminado é retirado e levado para a Central. 3: no fim, uma pessoa de manga amarela e avental higieniza o baú.
   A porta traseira da Fiorino abre, a caixa entra no compartimento certo, a porta fecha e o carro segue. O caminho é um circuito desenrolado (Central, hospital, Central...): o carro anda sempre para a frente e a câmera acompanha. */
import {cena,G,lim,mix,calmo,medida} from '../motor.js';
/* contorno dos compartimentos na foto original (1382 x 1191) */
const LIMPO='636,346 700,345 780,348 853,352 841,398 833,470 826,540 819,629 722,600 626,575 622,560 629,460',SUJO='626,578 722,603 818,634 814,700 811,770 806,830 797,880 792,916 700,856 642,816 608,792 612,705 619,630';
const mascara=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1382 1191" preserveAspectRatio="none"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter><polygon points="${p}" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round" filter="url(#b)"/></svg>`)}")`;
/* pedaços da foto (x0, y0, x1, y1): só os compartimentos nas duas primeiras etapas e a foto inteira na higienização */
const PERTO=[575,285,1382,943],PERTO2=[480,338,1382,842],TODA=[0,30,1382,1160];
const D=2300,VX=1335,VW=400,TR=.022,PX=91.3;                      // distância entre paradas, meio e largura do carro parado, traseira (fração da largura), px por metro
const g=n=>n*Math.PI/180,DIR=g(72),ESQ=g(-78),BAU=g(88);          // para que lado a pessoa está virada: um pouco aberta para quem assiste
/* folha da porta girando na dobradiça (à direita), desenhada em tiras com perspectiva. ang: -90 fechada para o fundo, 0 de frente para quem assiste, 90 na direção de quem assiste.
   É desenho comum, sem 3D do navegador: no Safari a porta em 3D presa no carro saía do lugar. frente e verso: as duas faces; W, H: largura e altura da folha; px: dobradiça na tela pequena */
/* a figura da porta é reduzida aos poucos (metade por vez) até o tamanho em que aparece no aparelho: reduzida de uma vez só, a borda serrilha no Safari */
const TIRAS=22,LP=100,AP=170,imagem=(s,pronta)=>{const o={},i=o.i=new Image();i.onload=()=>{o.ok=1;reduz(o);pronta()};i.src=s;return o};
function reduz(o){if(!o.ok||!o.lx)return;let a=o.i,x=a.naturalWidth,y=a.naturalHeight,m=true;while(m){m=x/2>=o.lx;const nx=m?Math.round(x/2):o.lx,ny=m?Math.round(y/2):o.ly,q=document.createElement('canvas');q.width=nx;q.height=ny;const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,0,0,nx,ny);a=q;x=nx;y=ny}o.fig=a;o.w=x;o.h=y}
function folha(q,frente,verso,W,H,hx,topo,ang,luz){const{width:w,height:h}=q.el,c=q.g;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);const co=Math.cos(ang*Math.PI/180),se=Math.sin(ang*Math.PI/180),im=co>=0?frente:verso;if(!im.fig||Math.abs(co)<.012)return;c.scale(q.k,q.k);const P=1240,ey=topo+H*.47,iw=im.w,ih=im.h,X=d=>hx-d*co*P/(P-d*se);
 for(let i=0;i<TIRAS;i++){const a=W*i/TIRAS,b=W*(i+1)/TIRAS,m=(a+b)/2,s=P/(P-m*se),x0=X(a),x1=X(b),x=Math.min(x0,x1),l=Math.abs(x1-x0),u=co>=0?W-b:a;c.drawImage(im.fig,u/W*iw,0,iw/TIRAS,ih,x-.3,ey-(ey-topo)*s,l+.6,H*s)}
 const esc=(1-luz)*.5+.28*(1-Math.abs(co));c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(24,5,10,${esc.toFixed(3)})`;c.fillRect(0,0,w/q.k,h/q.k);c.globalCompositeOperation='source-over'}
const FAC=['img/rua-cme.webp','img/rua-hospital.webp'];
cena({id:'cme',nome:'CME: limpo e sujo',vanLivre:true,passos:2,
 html:`<div class="rua" aria-hidden="true">${[0,1,2].map(()=>'<img class="fac" src="img/rua-cme.webp" alt="">').join('')}${[0,1,2,3].map(()=>'<i class="poste"><b></b></i>').join('')}<i class="fino"></i><i class="chaoluz"></i>
   <canvas class="plonge" width="200" height="340"></canvas><i class="brilho"></i></div>
  <h2 class="a" style="left:72px;top:72px;width:1776px;font-size:92px">Limpo e sujo seguem separados.</h2>
  <div class="a foto" style="left:72px;top:196px"><div class="fz">
   <img class="base" src="img/cme2.webp" alt="Baú do veículo da Biologística com compartimentos identificados como limpo e sujo e, na última etapa, a higienização"><img class="semhaste" src="img/cme-limpa.webp" alt="">
   <i class="noite"></i><img class="aceso sujo" src="img/cme2.webp" alt=""><img class="aceso limpo" src="img/cme2.webp" alt=""><img class="semhaste acesa" src="img/cme-limpa.webp" alt="">
   <img class="nafoto s" src="img/cx-sujo.webp" alt=""><img class="nafoto l" src="img/cx-limpo.webp" alt="">
   <svg class="traco" viewBox="0 0 1382 1191" preserveAspectRatio="none" aria-hidden="true"><polygon class="t-sujo" points="${SUJO}"/><polygon class="t-limpo" points="${LIMPO}"/></svg></div></div>
  <p class="a ap" style="left:766px;top:192px;width:1082px;font-size:31px;color:var(--LU2)">CME é a Central de Material e Esterilização. Entregamos o esterilizado ao hospital, levamos o contaminado e, no fim, higienizamos o veículo.</p>
  ${[['Compartimentos identificados','Áreas de limpo e de sujo separadas no veículo',300],['Veículo higienizado','Desinfecção da área de carga no fim do trajeto',402],['Cada viagem registrada','Horário, fotos, quem liberou e quem recebeu',504]].map(([a,b,y])=>`<div class="a item" style="left:766px;top:${y}px;width:1082px;height:98px"><i class="fio"></i><h3 class="a" style="left:0;top:12px;width:1082px;font-size:36px;color:var(--AM)">${a}</h3><p class="a" style="left:0;top:55px;width:1082px;font-size:27px">${b}</p></div>`).join('')}
  <div class="a clientes" style="left:766px;top:610px;width:1082px;height:136px"><i class="fio"></i><p class="a" style="left:0;top:20px;width:380px;font-size:26px;line-height:1.3;font-weight:600;color:var(--LU2)">Hospitais que<br>atendemos em CME</p>
   <div class="a painel" style="left:330px;top:20px;width:752px;height:112px"><img class="a" src="img/h0.webp" alt="Logo Rede D'Or São Luiz" style="left:120px;top:19px;width:122px;height:74px"><img class="a" src="img/h1.webp" alt="Logo Athena Saúde" style="left:420px;top:24px;width:236px;height:64px"></div></div>
  <canvas class="gente a" role="img" aria-label="O colaborador da Biologística recebe a caixa, guarda no baú da Fiorino e entrega no destino a uma pessoa de avental. No fim, uma pessoa de manga amarela e avental higieniza o baú"></canvas>
  <div class="a seletor" style="left:72px;top:740px" role="group" aria-label="Etapas do transporte"><i class="pl"></i><i class="pl"></i><i class="pl"></i><i class="polegar"></i>${['Entregamos o esterilizado','Levamos o contaminado','Higienizamos o veículo'].map((n,i)=>`<button type="button" data-n="${i}"><b>${i+1}</b>${n}</button>`).join('')}</div>`,
 css:`.foto{width:638px;height:520px;border-radius:8px;overflow:hidden;background:var(--NO)}.fz{position:absolute;left:0;top:0;width:756px;height:651.5px;transform-origin:0 0}
  .fz>img:not(.nafoto):not(.semhaste),.fz>.noite,.traco{position:absolute;left:0;top:0;width:756px;height:651.5px}
  .semhaste{position:absolute;left:33.719%;top:58.270%;width:17.800%;height:9.908%}.semhaste.acesa{opacity:0}
  .noite{background:rgba(34,4,12,.46)}
  .aceso{filter:brightness(1.1) saturate(1.06);opacity:0;-webkit-mask-size:100% 100%;mask-size:100% 100%}
  .aceso.sujo{-webkit-mask-image:${mascara(SUJO)};mask-image:${mascara(SUJO)}}.aceso.limpo{-webkit-mask-image:${mascara(LIMPO)};mask-image:${mascara(LIMPO)}}
  .traco polygon{fill:none;stroke-width:7;stroke-linejoin:round}.t-sujo{stroke:var(--VM)}.t-limpo{stroke:var(--LU)}
  .nafoto{position:absolute;left:0;top:0;width:756px;height:652px}
  .item .fio,.clientes .fio{position:absolute;left:0;top:0;width:1082px;height:2px;background:rgba(255,241,210,.35)}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}
  .seletor{width:470px;height:202px}.seletor button{position:absolute;left:0;top:0;width:470px;height:62px;padding:0 24px 0 20px;text-align:left;font-size:27px;font-weight:650;border-radius:8px;white-space:nowrap}.seletor button:nth-of-type(2){top:70px}.seletor button:nth-of-type(3){top:140px}.seletor b{display:inline-block;width:34px;font-weight:760;opacity:.72}
  .pl{position:absolute;left:0;top:0;width:470px;height:62px;border-radius:8px;background:rgba(126,51,67,.42)}.pl+.pl{top:70px}.pl+.pl+.pl{top:140px}
  .polegar{position:absolute;left:0;top:0;width:470px;height:62px;border-radius:8px;background:var(--LU);z-index:1}.seletor button{z-index:2}
  .rua{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.rua>*{position:absolute;left:0;top:0}
  .fac{top:716px;width:767px;height:302px;max-width:none}
  .poste{width:4px;height:226px;margin-top:774px;background:linear-gradient(180deg,#6d4a4a,#3a141d);border-radius:2px}.poste::before{content:"";position:absolute;left:0;top:0;width:44px;height:4px;border-radius:2px;background:#6d4a4a}
  .poste::after{content:"";position:absolute;left:24px;top:-1px;width:30px;height:7px;border-radius:4px;background:#FFE4B0;box-shadow:0 0 18px 6px rgba(255,205,128,.55)}.poste b{position:absolute;left:-92px;top:4px;width:262px;height:222px;background:radial-gradient(ellipse 50% 100% at 50% 0,rgba(255,206,134,.3),rgba(255,206,134,.07) 62%,rgba(255,206,134,0));clip-path:polygon(44% 0,56% 0,100% 100%,0 100%)}
  .plonge{width:100px;height:170px;transform-origin:88px 147px}
  .brilho{width:300px;height:250px;margin:770px 0 0 -236px;background:radial-gradient(ellipse 52% 50% at 78% 48%,rgba(255,248,230,.92),rgba(255,230,178,.36) 46%,rgba(255,214,150,0))}
  .chaoluz{width:420px;height:26px;margin:988px 0 0 -330px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,228,176,.42),rgba(255,214,150,0))}
  .fino{display:none;left:-400px;top:999px;width:2800px;height:3px;background:rgba(255,241,210,.24)}
  .gente{left:0;top:716px;pointer-events:none}
  @media(hover:hover) and (pointer:fine){.seletor button:not([aria-pressed=true]):hover{color:var(--AM)}}`,
 monta(c){
  c.fac=c.$$('.fac').map(e=>({e,n:-9}));c.pos=c.$$('.poste');c.bt=c.$$('.seletor button');c.tela3=c.$('.gente');c.foto=c.$('.foto');c.fz=c.$('.fz');c.sh=c.$('.semhaste');c.noite=c.$('.noite');
  c.d={sujo:c.$('.aceso.sujo'),limpo:c.$('.aceso.limpo'),ts:c.$('.t-sujo'),tl:c.$('.t-limpo'),pol:c.$('.polegar'),ns:c.$('.nafoto.s'),nl:c.$('.nafoto.l'),longe:c.$('.plonge'),brilho:c.$('.brilho'),chaoluz:c.$('.chaoluz')};
  /* números que a linha do tempo anima: cam (rua que passa), porta (0 fechada, 1 aberta), luz do baú; pessoas e caixas em metros, a partir da traseira do carro ou da parada */
  c.b={k:0,cam:0,pc:0,porta:0,luz:0,rua:0};const p=()=>({x:0,z:0,ang:0,mao:0,curva:0,cabeca:0,vis:0,alc:.42,alt:.92,alvo:'',n:0});c.P={log:p(),hosp:p(),cme:p(),hig:p()};c.J={y:1.02,dx:.40,inc:0,jato:0};c.B={sujo:{de:'hosp',para:'hosp',t:0,vis:0,alto:.5},limpo:{de:'cme',para:'cme',t:0,vis:0,alto:1.13}};c.H={x:0,larg:.7};
  const ja=()=>{c.pd=null};c.im={d:imagem('img/porta-d.webp',ja),d2:imagem('img/porta-d2.webp',ja),e2:imagem('img/porta-e2.webp',ja),e:imagem('img/porta-e.webp',ja)};c.lg={el:c.d.longe,g:c.d.longe.getContext('2d'),k:1};
  /* o desenho das portas tem a mesma densidade da tela em que aparece */
  c.afina=k=>{k=Math.max(.6,Math.min(2.8,k));c.kp=k;for(const n in c.im){c.im[n].lx=Math.round((n[0]==='d'?51.1:72.7)*k);c.im[n].ly=Math.round(124.8*k);reduz(c.im[n])}for(const q of [c.lg,c.pg])if(q){q.el.width=Math.round(LP*k);q.el.height=Math.round(AP*k);q.k=k}c.pd=null};
  c.abre3=()=>{if(c.m||c.indo||c.sem)return;c.indo=true;const tela=c.tela3;import('../modelos/gente.js').then(m=>m.monta(tela,{medida,teto:window.__cel?.toque?2.6:1.6})).then(m=>{c.indo=false;if(c.tela3!==tela){m.descarta();return}c.m=m;if(c.jan)m.mede(...c.jan);for(const q of Object.values(m.gente))q.vis=1;m.quadro(0,.016)}).catch(e=>{c.indo=false;c.sem=true;console.warn('pessoas em 3D',e)})};
  c.abre3();
  const POE={z:0,mao:0,curva:0,cabeca:0,alc:.42,alt:.92,alvo:''};
  /* o colaborador sai de trás do carro, chega na traseira e puxa as duas portas */
  c.desce=(t,L,s)=>{t.set(L,{...POE,x:1.05,z:-1.3,ang:g(-96),vis:1},s).to(L,{x:-.7,duration:1.12,ease:'power1.inOut'},s).to(L,{z:0,duration:.62,ease:'power1.inOut'},s+.6).to(L,{ang:BAU,duration:.42,ease:'power2.inOut'},s+.92)
    .set(L,{alvo:'porta'},s+1.05).set(c.H,{x:-.03,larg:.5},s+1.05).to(L,{mao:1,duration:.24,ease:'power2.out'},s+1.05).to(c.b,{porta:1,duration:.95,ease:'power2.inOut'},s+1.22).to(c.b,{luz:1,duration:.5,ease:'power1.out'},s+1.36)
    .to(c.H,{x:-.42,larg:1.5,duration:.52,ease:'power2.in'},s+1.22).to(L,{x:-1.05,duration:.55,ease:'sine.inOut'},s+1.3).to(L,{mao:0,duration:.3,ease:'power1.inOut'},s+1.7)};
  /* fecha as portas e volta para a direção, por trás do carro */
  c.sobe=(t,L,s)=>{t.to(L,{curva:0,cabeca:0,duration:.36,ease:'power1.inOut'},s).to(L,{x:-.98,duration:.36,ease:'sine.inOut'},s).to(L,{x:-.7,duration:.45,ease:'sine.inOut'},s+.46).set(L,{alvo:'porta'},s+.3).set(c.H,{x:-.42,larg:1.5},s+.3).to(L,{mao:1,duration:.22,ease:'power2.out'},s+.3).to(c.H,{x:-.03,larg:.5,duration:.5,ease:'power2.out'},s+.46)
    .to(c.b,{porta:0,duration:.62,ease:'power2.inOut'},s+.4).to(c.b,{luz:0,duration:.3,ease:'power1.in'},s+.72).to(L,{mao:0,duration:.25,ease:'power1.inOut'},s+1.0).to(L,{z:-1.3,duration:.62,ease:'power1.inOut'},s+1.05).to(L,{x:1.05,duration:1.05,ease:'power1.in'},s+1.15);return s+2.05};
  /* passa a caixa de uma pessoa para a outra: as duas mãos se encontram nela */
  c.passa=(t,X,tp,de,para,q,s)=>{const A=c.P[de],Z=c.P[para];t.set(Z,{alvo:tp},s).set(X,{de,para,t:0},s).to(Z,{mao:1,alc:.52,duration:.34,ease:'power2.out'},s).to(A,{alc:.55,duration:.34,ease:'power1.inOut'},s).to([A,Z],{curva:.07,duration:.34},s).to(X,{t:1,duration:.5,ease:'power1.inOut'},s+.28).to(A,{mao:0,duration:.42,ease:'power1.inOut'},s+.66).set(A,{alc:.42},s+1.1).to(Z,{alc:.42,duration:.36,ease:'power1.inOut'},s+.62).to([A,Z],{curva:0,duration:.36},s+.62)};
  /* escolha acesa: creme para o esterilizado, vermelho para o contaminado, âmbar para a higienização. Quem já viu uma etapa não volta para trás na contagem */
  c.marca=(t,e)=>{c.passo=Math.max(c.passo,e);c.b.e=e;c.bt.forEach((q,i)=>q.setAttribute('aria-pressed',i===e));t.to(c.d.pol,{y:e*70,backgroundColor:['#FFF1D2','#BE1E2D','#F2A64A'][e],duration:.42,ease:'passa'},0);c.bt.forEach((q,i)=>t.to(q,{color:i===e&&e!==1?'#2E0711':'#FFF1D2',duration:.2,ease:'none'},i===e?.14:.05))};
  /* aproxima ou abre a foto */
  c.enquadra=(perto,ja)=>{const f=c.foto,W=f.clientWidth,H=f.clientHeight,r=perto?(W/H>1.5?PERTO2:PERTO):TODA,k=756/1382,s=Math.max(W/((r[2]-r[0])*k),H/((r[3]-r[1])*k)),x=(r[0]+r[2])/2*k,y=(r[1]+r[3])/2*k,o={scale:s,x:lim(W/2-x*s,W-756*s,0),y:lim(H/2-y*s,H-651.5*s,0)};if(ja)G.set(c.fz,o);else G.to(c.fz,{...o,duration:1.7,ease:'passa',overwrite:true});G.to(c.sh,{opacity:perto?1:0,duration:ja?0:perto?.5:.9,delay:ja?0:perto?1.1:.1,overwrite:true});G.to(c.noite,{opacity:perto?1:.25,duration:ja?0:.8,overwrite:true});c.perto=perto};
  /* uma viagem: k par entrega o esterilizado (da Central para o hospital), k ímpar leva o contaminado (do hospital para a Central). novo: o carro acabou de encostar, com as portas fechadas */
  c.leva=(k,novo)=>{const b=c.b,d=c.d,suj=k%2,tp=suj?'sujo':'limpo',X=c.B[tp],O=c.B[suj?'limpo':'sujo'],L=c.P.log,na=suj?'hosp':'cme',nz=suj?'cme':'hosp',A=c.P[na],Z=c.P[nz],sai=suj?d.limpo:d.sujo,entra=suj?d.sujo:d.limpo,ts=suj?d.tl:d.ts,te=suj?d.ts:d.tl,nf=suj?d.ns:d.nl,no=suj?d.nl:d.ns,l=1-suj;b.k=k;c.J.jato=0;
   c.tv?.kill();const t=c.tv=G.timeline({defaults:{overwrite:'auto'}});c.marca(t,suj);if(!c.perto)c.enquadra(true);
   let T;if(novo){t.to(c.van,{facho:.28,duration:.5,ease:'power1.inOut'},.1);Object.assign(A,POE,{x:-3.35,z:-.35,ang:DIR,mao:1,alvo:tp,vis:1,n:k});c.desce(t,L,0);T=1.85;t.to(A,{x:-2.52,duration:.95,ease:'sine.inOut'},.95).to(A,{z:0,duration:.8,ease:'sine.inOut'},.95)}
   else{T=1.95;t.set(A,{...POE,x:-3.92,z:-2.7,ang:0,mao:1,alvo:tp,vis:0,n:k},0).to(A,{vis:1,duration:.3,ease:'none'},0).to(A,{z:-.2,duration:1.35,ease:'sine.inOut'},.05).to(A,{ang:DIR,duration:.5,ease:'power1.inOut'},1.05).to(A,{x:-2.52,duration:1.0,ease:'sine.inOut'},1.1).to(A,{z:0,duration:.6},1.3)}
   t.set(X,{de:na,para:na,t:0,vis:1},0).set(c.P.hig,{vis:0},0).set(O,{vis:0},0).set(no,{autoAlpha:0},0).set(Z,{...POE,x:-3.35,z:-.35,ang:DIR,vis:1,n:k+1},.02);
   /* recebe */
   t.to(L,{ang:ESQ,duration:.46,ease:'power2.inOut'},T-.12).to(L,{x:-1.42,duration:.42,ease:'sine.inOut'},T-.08);c.passa(t,X,tp,na,'log',0,T+.3);t.addLabel('entrega0',T+.86);
   /* vira, leva até a porta e guarda */
   const T2=T+1.12;t.to(L,{ang:BAU,duration:.56,ease:'power2.inOut'},T2).to(L,{x:-.68,duration:.72,ease:'sine.inOut'},T2+.1).to(A,{ang:g(-92),duration:.5,ease:'power1.inOut'},T2+.5).to(A,{x:-3.7,duration:1.2,ease:'sine.inOut'},T2+.7);
   const T3=T2+.8;t.set(X,{de:'log',para:'beira',t:0},T3).to(X,{t:1,duration:.42,ease:'power1.inOut'},T3).to(L,{curva:l?.1:.5,cabeca:l?.02:.1,duration:.5,ease:'power1.inOut'},T3).set(X,{de:'beira',para:'vao',t:0},T3+.43).to(X,{t:1,duration:.42,ease:'power1.inOut'},T3+.43).to(L,{mao:0,duration:.3,ease:'power1.inOut'},T3+.8).set(X,{vis:0},T3+.95);
   /* na foto, o compartimento certo acende quando a caixa muda de mão e ela entra nele quando é guardada */
   t.to(sai,{opacity:0,duration:.35,ease:'power1.out'},T-.1).to(ts,{autoAlpha:0,duration:.25,ease:'none'},T-.1).to(entra,{opacity:1,duration:.5,ease:'power2.out'},T).fromTo(te,{autoAlpha:0,drawSVG:'0%'},{autoAlpha:1,duration:.05,ease:'none'},T).to(te,{drawSVG:'100%',duration:.8,ease:'power2.inOut'},T).fromTo(nf,{autoAlpha:0,x:-34,y:16},{autoAlpha:1,x:0,y:0,duration:.5,ease:'power2.out'},T3+.42);
   const T4=c.sobe(t,L,T3+.86);t.set(L,{vis:0},T4+.1).to(A,{vis:0,duration:.3,ease:'none'},T4-.25);
   /* segue viagem */
   t.to(c.van,{facho:1,duration:.3,ease:'power1.out'},T4-.25).fromTo(b,{cam:k*D},{cam:(k+1)*D,duration:2.7,ease:'passa',immediateRender:false},T4).to(c.van,{facho:.28,duration:.5,ease:'power1.inOut'},T4+2.3).to(c.van,{x:VX+110,duration:1.0,ease:'power2.inOut'},T4+.05).to(c.van,{x:VX,duration:1.5,ease:'power2.inOut'},T4+1.15);
   /* chega: abre, tira a caixa, vira e entrega para quem está de avental */
   const T5=T4+2.45;c.desce(t,L,T5);const T6=T5+1.95;t.set(X,{de:'vao',para:'vao',t:0,vis:1},T6).set(L,{alvo:tp},T6).to(L,{x:-.7,duration:.35,ease:'sine.inOut'},T6-.1).to(L,{curva:l?.1:.46,cabeca:.06,duration:.42,ease:'power1.inOut'},T6).to(L,{mao:1,duration:.36,ease:'power2.out'},T6+.06)
    .set(X,{para:'beira',t:0},T6+.38).to(X,{t:1,duration:.4,ease:'power1.inOut'},T6+.38).to(nf,{autoAlpha:0,x:-34,y:16,duration:.4,ease:'power2.in'},T6+.36).set(X,{de:'beira',para:'log',t:0},T6+.79).to(X,{t:1,duration:.42,ease:'power1.inOut'},T6+.79).to(L,{curva:0,cabeca:0,duration:.45,ease:'power1.inOut'},T6+.72);
   const T7=T6+1.16;t.to(L,{ang:ESQ,duration:.56,ease:'power2.inOut'},T7).to(L,{x:-1.42,duration:.62,ease:'sine.inOut'},T7+.08).to(Z,{x:-2.52,duration:.9,ease:'sine.inOut'},T7-.35).to(Z,{z:0,duration:.8,ease:'sine.inOut'},T7-.35);
   c.passa(t,X,tp,'log',nz,0,T7+.62);t.addLabel('entrega1',T7+1.2);
   const T8=T7+1.75;t.to(Z,{ang:g(-94),duration:.5,ease:'power1.inOut'},T8).to(Z,{x:-3.92,duration:1.15,ease:'sine.inOut'},T8+.15).to(Z,{ang:g(-180),duration:.45,ease:'power1.inOut'},T8+.95).to(Z,{z:-2.7,duration:1.2,ease:'sine.inOut'},T8+1.05).to(Z,{vis:0,duration:.3,ease:'none'},T8+1.95);
   t.set(X,{vis:0},T8+2.25).call(()=>{suj?c.limpa(k+1,false):c.leva(k+1,false)},null,T8+2.35);      // só depois que quem recebeu a caixa entrou e saiu de cena
   if(calmo.matches)t.pause(suj?'entrega0':'entrega1')};
  /* no fim, na Central: o colaborador se afasta e uma pessoa de manga amarela e avental, com o pulverizador nas costas, higieniza os dois compartimentos */
  c.limpa=(k,novo)=>{const b=c.b,d=c.d,L=c.P.log,H=c.P.hig,J=c.J;b.k=k;c.tv?.kill();const t=c.tv=G.timeline({defaults:{overwrite:'auto'}});c.marca(t,2);t.call(()=>c.enquadra(false),null,novo?1.2:.5);
   t.to([d.sujo,d.limpo],{opacity:0,duration:.4,ease:'power1.out'},0).to([d.ts,d.tl,d.ns,d.nl],{autoAlpha:0,duration:.3,ease:'none'},0).set([c.B.sujo,c.B.limpo],{vis:0},novo?0:1.1);
   let T=0;if(novo){t.to(c.van,{facho:.28,duration:.5,ease:'power1.inOut'},.1);c.desce(t,L,0);T=1.75}
   t.to(L,{ang:DIR,duration:.6,ease:'power1.inOut'},T+.25).to(L,{x:-2.35,duration:1.15,ease:'sine.inOut'},T+.05).to(L,{z:-1.25,duration:1.15,ease:'sine.inOut'},T+.05);
   t.set(H,{...POE,x:-3.92,z:-2.7,ang:0,mao:1,alvo:'lanca',vis:0,n:k},T).to(H,{vis:1,duration:.3,ease:'none'},T+.02).to(H,{z:0,duration:1.35,ease:'sine.inOut'},T+.05).to(H,{ang:DIR,duration:.5,ease:'power1.inOut'},T+.95).to(H,{x:-1.42,duration:1.5,ease:'sine.inOut'},T+1.0).set(J,{y:.98,dx:.38,inc:-.35},T);
   const T1=T+2.5;t.to(J,{jato:1,duration:.25,ease:'none'},T1).to(H,{curva:.12,duration:.5,ease:'power1.inOut'},T1).to(J,{inc:.30,y:1.16,duration:1.1,ease:'sine.inOut'},T1).to(J,{inc:.02,y:1.06,duration:.7,ease:'sine.inOut'},T1+1.15).to(J,{inc:.34,y:1.18,duration:.7,ease:'sine.inOut'},T1+1.9).to(J,{inc:-.42,y:.96,duration:1.1,ease:'sine.inOut'},T1+2.65).to(J,{inc:-.12,y:1.0,duration:.7,ease:'sine.inOut'},T1+3.8).to(J,{inc:-.46,y:.95,duration:.7,ease:'sine.inOut'},T1+4.55).to(H,{x:-1.3,duration:.9,ease:'sine.inOut'},T1+2.5);t.addLabel('jato',T1+1.4);
   const T2=T1+5.4;t.to(J,{jato:0,duration:.25,ease:'none'},T2-.1).to(H,{curva:0,duration:.5},T2).to(J,{inc:-.7,duration:.6,ease:'power1.inOut'},T2+.1).to(H,{ang:g(-92),duration:.6,ease:'power1.inOut'},T2+.35).to(H,{x:-3.92,duration:1.6,ease:'sine.inOut'},T2+.55).to(H,{ang:g(-180),duration:.45,ease:'power1.inOut'},T2+1.75).to(H,{z:-2.7,duration:1.2,ease:'sine.inOut'},T2+1.85).to(H,{vis:0,duration:.3,ease:'none'},T2+2.8)
    .to(L,{x:-1.42,duration:1.2,ease:'sine.inOut'},T2+1.7).to(L,{z:0,duration:1.2,ease:'sine.inOut'},T2+1.7).to(L,{ang:ESQ,duration:.6,ease:'power1.inOut'},T2+2.5).call(()=>{c.leva(k,false)},null,T2+3.2);
   if(calmo.matches)t.pause('jato')};
  /* escolher o outro sentido: o carro segue até a parada certa e a história recomeça ali */
  c.vaiPara=n=>{const b=c.b,k=Math.ceil(b.cam/D-.02),q=k%2===n%2?k:k+1;c.passo=n;c.J.jato=0;c.tv?.kill();const t=c.tv=G.timeline();t.to(b,{porta:0,luz:0,duration:.25,ease:'power1.in'},0).to([...Object.values(c.P),c.B.sujo,c.B.limpo],{vis:0,duration:.18,ease:'none'},0).to([c.d.ns,c.d.nl],{autoAlpha:0,duration:.2},0);c.marca(t,n);
   if(q*D-b.cam>2)t.to(b,{cam:q*D,duration:calmo.matches?.01:1.15,ease:'passa'},.12).to(c.van,{x:VX,facho:1,duration:.6},.12);t.call(()=>n===2?c.limpa(q,true):c.leva(q,true))};
  c.on('.seletor button','click',(e,el)=>{const n=+el.dataset.n;if(n===c.passo){c.usou();c.vaiPara(n)}else c.irPasso(n)});
 },
 entra(c){const b=c.b,d=c.d,v=c.van;Object.assign(b,{k:0,e:0,cam:0,pc:0,porta:0,luz:0,rua:0});c.tv?.kill();for(const p of Object.values(c.P))Object.assign(p,{vis:0,mao:0,curva:0,cabeca:0});c.B.sujo.vis=c.B.limpo.vis=0;for(const f of c.fac)f.n=-9;c.abre3();
  G.set([d.sujo,d.limpo],{opacity:0});G.set([d.ts,d.tl,d.ns,d.nl],{autoAlpha:0});c.J.jato=0;G.set(d.pol,{y:0,backgroundColor:'#FFF1D2'});G.set(c.bt,{color:'#FFF1D2'});G.set(c.bt[0],{color:'#2E0711'});c.enquadra(true,true);c.bt.forEach((e,i)=>e.setAttribute('aria-pressed',i===0));
  /* porta da direita da Fiorino, presa no próprio carro (medidas em fração da largura dele) */
  c.porta?.remove();const p=c.porta=document.createElement('canvas');p.style.cssText='position:absolute;left:-.194em;top:-.041em;width:.25em;height:.425em;transform-origin:88% 86.5%;transform:rotate(4.6deg);pointer-events:none;visibility:hidden';v.d.chassi.append(p);c.pg={el:p,g:p.getContext('2d'),k:1};
  /* névoa da higienização na boca do baú, também presa no carro */
  c.nevoa?.remove();const nv=c.nevoa=document.createElement('div');nv.style.cssText='position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;visibility:hidden';nv.innerHTML=[0,1,2,3].map(()=>'<i style="position:absolute;left:-.15em;top:-.12em;width:.30em;height:.24em;background:radial-gradient(closest-side,rgba(244,251,255,.62),rgba(236,247,255,.26) 48%,rgba(232,245,255,0))"></i>').join('');v.d.chassi.append(nv);c.nvs=[...nv.children];c.afina(medida.s*devicePixelRatio);
  if(!c.nitida&&medida.s*devicePixelRatio>1.05){c.nitida=v.d.chassi.firstElementChild;c.nitida.src='img/van-corpo.webp'}
  const tl=G.timeline().to(v,{x:VX,w:VW,y:1000,giro:0,facho:1,farol:1,mira:0,opacidade:1,sombra:1,duration:1.25,ease:'freia'},0).add(c.titulo('h2'),0).from(c.$('.foto'),{autoAlpha:0,y:'+=40',duration:.9},.1).fromTo(c.noite,{opacity:0},{opacity:1,duration:.8,ease:'power1.inOut'},.55)
   .add(c.chega('.ap',{y:26}),.18).add(c.chega('.item',{y:26,passo:{each:.075,ease:'power1.out'}}),.27).add(c.chega('.clientes',{y:30}),.5).fromTo(b,{rua:0},{rua:1,duration:.8,ease:'power1.inOut'},.15).add(c.chega('.seletor',{y:26}),.6);
  c.depois(calmo.matches?.01:.95,()=>{if(!c.passo)c.leva(0,true)});return tl},
 passo(c,n,{ja}={}){if(ja)c.depois(calmo.matches?.02:.95,()=>c.vaiPara(n));else c.vaiPara(n)},
 sai(c,{tl}){tl.to(c.b,{porta:0,luz:0,duration:.18,ease:'none'},0).to(Object.values(c.P),{vis:0,duration:.2,ease:'none'},0).to(c.J,{jato:0,duration:.1},0)},
 fim(c){c.tv?.kill();c.porta?.remove();c.porta=null;c.nevoa?.remove();c.nevoa=null;if(c.nitida){c.nitida.src='img/van-corpo-p.webp';c.nitida=null}},
 mede(c){const pe=window.__cel?.pe,x=pe?-medida.ox/medida.s:-medida.sx,w=pe?window.__cel.w/medida.s:1920+2*medida.sx;c.jan=[x,w];c.tela3.style.left=x+'px';c.tela3.style.width=w+'px';c.tela3.style.height='302px';c.m?.mede(x,w);if(c.perto!==undefined)c.enquadra(c.perto,true);const k=medida.s*devicePixelRatio;if(k!==c.kp)c.afina(k)},
 solta(c){c.tela3=null},
 quadro(c,t,dt){const b=c.b,v=c.van,P=c.P,m=c.m,d=c.d;v.extra+=b.cam-b.pc;b.pc=b.cam;const tr=v.x-v.w/2+TR*v.w,k0=Math.floor((b.cam-1500)/D);
  /* fachadas e postes passam com a rua; somem antes de chegar aos botões da esquerda */
  c.fac.forEach((f,i)=>{const n=k0+((i-k0)%3+3)%3;if(f.n!==n){f.n=n;const q=((n%2)+2)%2;f.e.src=FAC[q];f.e.style.visibility=n<0?'hidden':''}const x=594+n*D-b.cam;f.e.style.opacity=(b.rua*Math.max(0,Math.min(1,(x-330)/230))).toFixed(3);f.e.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`});
  const e0=Math.floor((b.cam-1900)/(D/4));c.pos.forEach((e,i)=>{let n=e0+((i-e0)%4+4)%4+1,x=300+n*D/4-b.cam;const so=((n%4)+4)%4;e.style.visibility=so<2||x<-300-medida.sx||x>2200+medida.sx?'hidden':'';e.style.opacity=Math.max(0,Math.min(1,(x-560)/170)).toFixed(2);e.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`});
  /* portas da traseira: a da direita vem na direção de quem assiste, a da esquerda abre para trás */
  const a=b.porta,ve=a>.004&&v.w>200;if(c.porta)c.porta.style.visibility=ve?'':'hidden';d.longe.style.visibility=ve?'':'hidden';
  if(ve){if(c.pd!==a||c.pl!==b.luz){c.pd=a;c.pl=b.luz;if(c.pg)folha(c.pg,c.im.d,c.im.d2,51.1,124.8,88,22.8,-90+192*a,.75);folha(c.lg,c.im.e2,c.im.e,72.7,124.8,88,22.8,90-97*a,.45+.55*b.luz)}d.longe.style.transform=`translate(${(tr+4-88).toFixed(1)}px,${(1000-v.w*.4388+.0165*v.w-22.8).toFixed(1)}px) rotate(4.6deg)`}else c.pd=null;
  d.brilho.style.transform=d.chaoluz.style.transform=`translate(${tr.toFixed(1)}px,0)`;d.brilho.style.opacity=d.chaoluz.style.opacity=b.luz.toFixed(3);
  {const j=c.J.jato*c.P.hig.vis,n=c.nevoa;c.nj=(c.nj||0)+(j-(c.nj||0))*Math.min(1,dt*(j?3.2:1.6));if(n){const o=c.nj>.01;n.style.visibility=o?'':'hidden';if(o){n.style.opacity=Math.min(1,c.nj).toFixed(3);const y=.4383-.2283*(c.J.y+.82*Math.sin(c.J.inc));c.ny=c.ny===undefined?y:mix(c.ny,y,Math.min(1,dt*4));c.nvs.forEach((e,i)=>{const f=(t*.55+i*.25)%1;e.style.transform=`translate(${(-.075+.13*f+.012*Math.sin(t*1.7+i*2)).toFixed(4)}em,${(c.ny+.018*Math.sin(t*1.3+i*1.9)-.03*f).toFixed(4)}em) scale(${(.45+.85*f).toFixed(3)})`;e.style.opacity=(Math.sin(Math.PI*f)).toFixed(3)})}}}
  if(!m)return;
  /* passa os números para as pessoas e para as caixas */
  const xv=(tr-960)/PX,xs=n=>(VX-VW/2+TR*VW+n*D-b.cam-960)/PX,ox={log:xv,hosp:xs(P.hosp.n),cme:xs(P.cme.n),hig:xs(P.hig.n)};
  const onde=(n,X)=>{if(n==='vao')return[xv+.30,X.alto,0,0];if(n==='beira')return[xv-.14,X.alto+.1,0,0];const p=P[n];return[ox[n]+p.x+Math.sin(p.ang)*p.alc,p.alt,p.z+Math.cos(p.ang)*p.alc,p.ang-Math.PI/2]};
  for(const n in c.B){const X=c.B[n],q=m.cx[n];q.vis=X.vis;if(X.vis<.01)continue;const A=onde(X.de,X),Z=onde(X.para,X);let r=Z[3];r+=Math.PI*Math.round((A[3]-r)/Math.PI);q.x=mix(A[0],Z[0],X.t);q.y=mix(A[1],Z[1],X.t);q.z=mix(A[2],Z[2],X.t);q.ry=mix(A[3],r,X.t)}
  c.Hp??={y:1.02,z:0,pega:0,larg:.7,x:0};c.Hp.x=xv+c.H.x;c.Hp.larg=c.H.larg;
  const H=P.hig,J=c.J;c.Hl??={x:0,y:1,z:0,pega:0,larg:.05};c.Hl.x=ox.hig+H.x+Math.sin(H.ang)*J.dx;c.Hl.z=H.z+Math.cos(H.ang)*J.dx;c.Hl.y=J.y;
  for(const n in P){const p=P[n],q=m.gente[n];q.x=p.x;q.z=p.z;q.ox=ox[n];q.ang=p.ang;q.mao=p.mao;q.curva=p.curva;q.cabeca=p.cabeca;q.vis=p.vis;q.caixa=p.alvo==='porta'?c.Hp:p.alvo==='lanca'?c.Hl:p.alvo?m.cx[p.alvo]:null}
  m.luzBau(b.luz,xv);m.anda(t,dt);m.borrifa(c.Hl,J.inc,J.jato,dt);if(!window.motor.pula)m.desenha()}
});
