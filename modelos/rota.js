/* rota.js: as etapas de transporte do slide de hemocentros, com a Fiorino rodando entre os prédios.
   lab: as amostras saem da coleta, seguem para o laboratório e o resultado volta liberando a bolsa.
   entrega: as três faixas de temperatura saem do hemocentro e são conferidas no hemonúcleo e no hospital.
   A carga passa de mão em mão, em 3D (modelos/dupla.js): no hemocentro a biomédica libera e o motorista da Biologística carrega;
   no laboratório, no hemonúcleo e no hospital ele tira a carga da Fiorino e entrega a quem recebe.
   Tudo em px do palco (1920x1080). Cada percurso é uma linha do tempo que se repete; tocar de novo na etapa recomeça. */
import {G,calmo,medida} from '../motor.js';
import {Van} from '../van.js';
const CHAO=872,RODA=900,PORTA=828,PES=897,RECUO=176;                      // linha da calçada, das rodas e da mão na porta
/* [nome na placa, borda esquerda, largura] */
/* van = comprimento da Fiorino; pes = tamanho das pessoas (1 = 91,3 px por metro); zoom = quanto a cena se aproxima durante o carregamento */
const PERCURSOS={lab:{van:420,pes:1.05,zoom:1.45,predios:[['Hemocentro',90,780],['Laboratório',1060,780]]},
 entrega:{recuo:116,van:330,pes:.875,zoom:1.55,predios:[['Hemocentro',20,620],['Hemonúcleo',650,620],['Hospital',1265,620]]}};
const porta=([,x,w])=>x+w*.333,parada=(p,van)=>porta(p)+van*.56;  // meio da porta e onde a Fiorino para, com a traseira junto dela
export const CSS_ROTA=`
 .rota3{left:0;top:0;width:1920px;height:1080px;pointer-events:none!important}
 .percurso{position:absolute;left:0;top:0;width:1920px;height:1080px;visibility:hidden}
 .predio{position:absolute}.predio img{position:absolute;left:0;top:0;width:100%;height:100%}
 .predio b{position:absolute;left:50.6%;top:21.6%;width:31%;height:16.6%;display:flex;align-items:center;justify-content:center;border-radius:6px;background:linear-gradient(180deg,#43101a,#2b0710);border:1.5px solid rgba(255,214,160,.45);color:#FFF1D2;font-weight:700;letter-spacing:-.01em;text-shadow:0 0 12px rgba(255,214,150,.75);box-shadow:0 8px 18px rgba(20,0,5,.45)}
 .pista{position:absolute;left:0;top:${CHAO}px;width:1920px;height:44px;background:linear-gradient(180deg,#3a1016,#1f060c);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
 .pista::after{content:"";position:absolute;left:0;right:0;top:33px;height:3px;background:repeating-linear-gradient(90deg,rgba(255,241,210,.5) 0 34px,transparent 34px 68px)}
 .percurso .van{z-index:2}
 .dupla{position:absolute;z-index:3}
 .porta-aberta{position:absolute;left:-.06em;top:.05em;width:.066em;height:.29em;transform-origin:100% 50%;transform:scaleX(0);clip-path:polygon(0 8%,100% 0,100% 100%,0 92%);background:linear-gradient(90deg,#b9bac0,#ececef 40%,#cfd0d5 85%,#7d7e86)}
 .porta-aberta::before{content:"";position:absolute;left:14%;right:16%;top:13%;height:27%;border-radius:3px;background:linear-gradient(160deg,#4a5662,#1d242c)}
 .porta-aberta::after{content:"";position:absolute;left:0;width:13%;top:44%;height:19%;background:#c4101d}
 .cxm{position:absolute;left:0;top:0;width:110px;height:86px;border-radius:10px;z-index:3;background:linear-gradient(180deg,#dc121e,#9d0912);box-shadow:0 10px 18px rgba(20,0,4,.45)}
 .cxm::before{content:"";position:absolute;left:-4px;right:-4px;top:-5px;height:18px;border-radius:7px 7px 4px 4px;background:linear-gradient(180deg,#fdfcf9,#ddd8d0)}
 .cxm i{position:absolute;left:7px;right:7px;top:22px;bottom:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:5px;background:#fbf8f1;font-style:normal;line-height:1.05}
 .cxm i b{font-size:26px;white-space:nowrap}.cxm.longa i b{font-size:21px}.cxm i small{font-size:15.5px;font-weight:650;color:#4a3a3d;white-space:nowrap}
 .selo{position:absolute;left:0;top:0;z-index:4;padding:10px 20px 12px;border-radius:999px;background:var(--LU);color:var(--NO);font-size:24px;font-weight:650;white-space:nowrap;box-shadow:0 14px 30px rgba(15,0,4,.45)}
 .selo.ok::before{content:"✓";margin-right:.45em;color:#1d7a46;font-weight:800}
 .selo.carga{background:rgba(20,4,10,.86);color:var(--LU);border:1.5px solid rgba(255,241,210,.3);font-size:22px}
 .selo.carga em{font-style:normal;color:var(--AM)}
 .trilha{position:absolute;left:0;top:${CHAO+22}px;height:3px;background:var(--AM);transform-origin:0 50%;z-index:1}`;
const el=(pai,classe,html='')=>{const e=document.createElement('div');e.className=classe;e.innerHTML=html;pai.append(e);return e};
const caixa=(pai,[sigla,faixa,cor])=>el(pai,sigla.length>4?'cxm longa':'cxm',`<i><b style="color:${cor}">${sigla}</b><small>${faixa}</small></i>`);
const selo=(pai,classe,html)=>el(pai,'selo '+classe,html);
/* põe um elemento com o centro em (x, y) */
const no=(e,x,y,o={})=>G.set(e,{x,y,xPercent:-50,yPercent:-50,...o});

/* estado inicial do carregamento: ninguém em cena */
const PESSOAS=['mot','bio','lab','hem','hos'],pessoa=()=>({x:0,z:0,ang:0,mao:0,curva:0,cabeca:0,vis:0,cx:-1});
const palco=()=>({bau:0,...Object.fromEntries(PESSOAS.map(n=>[n,pessoa()])),caixas:[0,1,2,3,4,5,6].map(()=>({vis:0,de:'bio',para:'mot',t:0,em:-1}))});
const DIR=Math.PI/2-.3,ESQ=-Math.PI/2+.3,FUNDO=Math.PI;       // virada para a direita, para a esquerda (um pouco de frente) e para a porta

export function Rota(raiz){
  const P={},tela3=document.createElement('canvas');tela3.className='dupla';let dupla=null,morta=false;
  import('./dupla.js').then(m=>m.monta(tela3,{medida,teto:window.__cel?.toque?1.6:2})).then(m=>{if(morta){m.descarta();return}dupla=m;const q=Object.values(P).find(q=>q.ativo);if(q)m.mede(PES,q.d.pes,window.__cel?.toque?1:q.d.zoom)}).catch(e=>console.warn('pessoas em 3D',e));
  for(const[nome,d]of Object.entries(PERCURSOS)){
    const tela=el(raiz,'percurso p-'+nome);el(tela,'pista');const trilha=el(tela,'trilha');
    for(const[n,x,w]of d.predios){const h=w*528/1342,p=el(tela,'predio',`<img src="img/rua-hospital.webp" alt=""><b style="font-size:${(w*.043).toFixed(1)}px">${n}</b>`);Object.assign(p.style,{left:x+'px',top:(CHAO-h*.909)+'px',width:w+'px',height:h+'px'})}
    /* na saída a Fiorino fica um pouco afastada da porta: é o espaço do carregamento */
    const recuo=d.recuo??RECUO,saida=porta(d.predios[0])+RECUO+d.van/2,van=new Van(tela,{w:d.van,x:saida,y:RODA,facho:.55}),porta3=el(van.el,'porta-aberta');
    P[nome]={recuo,porta3,tela,van,trilha,d,saida,E:palco(),tl:null,ativo:false}}
  /* a caixa sobe da porta para o baú, ou desce dele */
  const vai=(tl,cx,de,para,t,entra)=>{const dur=.7;
    tl.fromTo(cx,{x:de[0],y:de[1],scale:entra?1:.5,opacity:entra?1:0},{x:para[0],duration:dur,ease:'power1.inOut',immediateRender:false},t)
      .to(cx,{keyframes:{y:[de[1],Math.min(de[1],para[1])-62,para[1]]},duration:dur,ease:'none'},t)
      .to(cx,{scale:entra?.5:1,duration:dur,ease:'power1.in'},t)
      .to(cx,{opacity:entra?0:1,duration:.2,ease:'none'},entra?t+dur-.2:t)};
  const surge=(tl,e,t,y=18)=>tl.fromTo(e,{opacity:0,marginTop:y},{opacity:1,marginTop:0,duration:.45,ease:'sai',immediateRender:false},t);
  const some=(tl,e,t)=>tl.to(e,{opacity:0,duration:.3,ease:'none'},t);
  /* a Fiorino anda de uma parada à outra; o traço amarelo marca o caminho feito e o selo da carga vai junto */
  const roda=(tl,q,carga,a,b,t,dur)=>{tl.fromTo(q.van,{x:a},{x:b,duration:dur,ease:'power2.inOut',immediateRender:false,onUpdate(){const x=q.van.x;carga&&no(carga,x,q.alto);G.set(q.trilha,{x:q.x0,width:Math.max(0,x-q.x0)})}},t);if(carga)surge(tl,carga,t+.15,10),some(tl,carga,t+dur-.3)};

  /* gestos do carregamento */
  const anda=(tl,p,x,t,dur,o={})=>tl.to(p,{x,duration:dur,ease:'power1.inOut',...o},t);
  const vira=(tl,p,ang,t,dur=.35)=>tl.to(p,{ang,duration:dur,ease:'power1.inOut'},t);
  /* da biomédica para o motorista: as quatro mãos se encontram na caixa */
  const entrega=(tl,E,i,t)=>{const{bio,mot}=E,c=E.caixas[i];
    tl.to(bio,{cabeca:.24,duration:.25},t-.35).to(bio,{cabeca:0,duration:.25},t-.05)
      .set(mot,{cx:i},t).to(mot,{mao:1,curva:.07,duration:.35,ease:'power2.out'},t).to(c,{t:1,duration:.45,ease:'power1.inOut'},t+.2).to(bio,{mao:0,curva:0,duration:.35},t+.55).set(bio,{cx:-1},t+.9)};
  /* o motorista guarda a caixa no baú */
  const guarda=(tl,E,i,t)=>{const{mot}=E,c=E.caixas[i];
    tl.to(mot,{curva:.34,duration:.3},t).set(c,{de:'mot',para:'van',t:0},t+.1).to(c,{t:1,duration:.4,ease:'power1.inOut'},t+.12)
      .to(c,{vis:0,duration:.15},t+.42).to(mot,{mao:0,curva:0,duration:.3},t+.45).set(mot,{cx:-1},t+.75)};
  /* a porta traseira abre para a carga entrar ou sair */
  const porta2=(tl,q,abre,t)=>tl.to(q.porta3,{scaleX:abre?1:0,duration:.35,ease:'power2.inOut'},t);
  /* os dois saem de cena: ela volta para dentro, ele vai até a cabine */
  const despede=(tl,q,t)=>{const{bio,mot}=q.E,w=q.d.van;
    vira(tl,bio,FUNDO,t);tl.to(bio,{z:-.5,duration:.7,ease:'power1.in'},t+.2).to(bio,{vis:0,duration:.45},t+.45);
    vira(tl,mot,DIR,t+.1,.3);anda(tl,mot,q.saida-w/2+w*.66,t+.3,1.75,{z:.3});tl.to(mot,{vis:0,duration:.35},t+1.75)};
  /* a cena se aproxima para mostrar quem entrega e quem recebe, e se afasta quando a Fiorino sai (no celular em pé a câmera já está perto) */
  const emPe=()=>window.__cel?.toque&&innerHeight>innerWidth,perto=q=>emPe()?1:q.d.zoom;
  const aproxima=(tl,q,centro)=>{tl.set(q.tela,{transformOrigin:`${q.foco}px 905px`,scale:1,x:0},0);zoom(tl,q,q.foco,centro,0,q.sai-.35)};
  /* aproxima de um ponto do percurso (levando-o para 'centro' no palco) de t0 a t1 */
  const zoom=(tl,q,x,centro,t0,t1)=>{const z=perto(q);if(z===1)return;tl.to(q.tela,{scale:z,x:centro-q.foco-(x-q.foco)*z,duration:1.2,ease:'power2.inOut'},t0).to(q.tela,{scale:1,x:0,duration:1.1,ease:'power2.inOut'},t1)};
  /* chegada a um destino: o motorista desce, abre a porta traseira e quem recebe vem até a porta; xp = onde ele fica junto ao carro */
  const chega=(tl,q,rec,p,xp,T)=>{const{mot}=q.E,r=q.E[rec],fim=p+q.recuo;
    tl.set(q.E,{bau:fim+26},T).set(mot,{x:fim+72,z:.22,ang:ESQ,mao:0,curva:0,cx:-1},T).to(mot,{vis:1,duration:.3},T);anda(tl,mot,xp,T,.8,{z:0});
    tl.set(r,{x:p-12,z:-.4,ang:DIR,mao:0,curva:0,cabeca:0,cx:-1},T).to(r,{vis:1,z:0,duration:.6,ease:'power1.out'},T+.25);porta2(tl,q,true,T+.5)};
  /* o motorista volta para a cabine; quem recebeu entra */
  const volta=(tl,q,rec,p,t,dentro)=>{const{mot}=q.E,r=q.E[rec],fim=p+q.recuo;
    vira(tl,mot,DIR,t,.3);anda(tl,mot,fim+100,t+.15,.9,{z:.3});tl.to(mot,{vis:0,duration:.3},t+.8);porta2(tl,q,false,t+.5);
    if(dentro)return;vira(tl,r,FUNDO,t+.2);tl.to(r,{z:-.5,duration:.6,ease:'power1.in'},t+.35).to(r,{vis:0,duration:.4},t+.55)};
  /* a caixa k sai do baú para as mãos do motorista */
  const tira=(tl,E,k,t)=>{const{mot}=E,c=E.caixas[k];vira(tl,mot,DIR,t,.2);
    tl.set(mot,{cx:k},t+.08).to(mot,{mao:1,curva:.12,duration:.3},t+.08).set(c,{de:'van',para:'mot',t:0,em:-1},t+.08).to(c,{vis:1,duration:.15},t+.1).to(c,{t:1,duration:.35,ease:'power1.inOut'},t+.15).to(mot,{curva:0,duration:.25},t+.45)};
  /* do motorista para quem recebe */
  const recebe=(tl,E,rec,k,t)=>{const{mot}=E,r=E[rec],c=E.caixas[k];
    tl.to(r,{cabeca:.22,duration:.2},t).to(r,{cabeca:0,duration:.2},t+.35).set(r,{cx:k},t).to(r,{mao:1,curva:.07,duration:.28,ease:'power2.out'},t)
      .set(c,{de:'mot',para:rec,t:0},t+.1).to(c,{t:1,duration:.32,ease:'power1.inOut'},t+.12).to(mot,{mao:0,curva:0,duration:.25},t+.4).set(mot,{cx:-1},t+.68)};
  /* quem recebe leva a caixa para dentro: vira para a porta e some lá no fundo, com ela nas mãos */
  const entra=(tl,E,rec,k,t)=>{const r=E[rec],c=E.caixas[k];vira(tl,r,FUNDO,t,.25);
    tl.to(r,{z:-1.6,duration:.75,ease:'power1.in'},t+.15).to([r,c],{vis:0,duration:.35},t+.55)};
  /* e volta de mãos vazias para buscar a próxima */
  const sai=(tl,E,rec,t)=>{const r=E[rec];
    tl.set(r,{ang:0,mao:0,curva:0,cx:-1},t).to(r,{vis:1,duration:.3},t).to(r,{z:0,duration:.6,ease:'power1.out'},t);vira(tl,r,DIR,t+.4,.25)};
  const zera=(tl,q,xb,xm)=>{const E=q.E;
    tl.set(E,{bau:q.saida-q.d.van/2+26},0);PESSOAS.slice(2).forEach(n=>tl.set(E[n],{vis:0,cx:-1,mao:0},0));
    tl.set(E.bio,{x:xb,z:-.4,ang:DIR,mao:1,curva:.07,cabeca:0,vis:0,cx:-1},0).set(E.mot,{x:xm+60,z:0,ang:ESQ,mao:0,curva:0,cabeca:0,vis:0,cx:-1},0);
    E.caixas.forEach(c=>tl.set(c,{vis:0,de:'bio',para:'mot',t:0,em:-1},0));
    tl.to(E.mot,{vis:1,duration:.3},.15);anda(tl,E.mot,xm,.15,.9);
    tl.to(E.bio,{vis:1,z:0,duration:.6,ease:'power1.out'},.2)};

  const monta={
   lab(q){const[a,b]=q.d.predios,w=q.d.van,xa=q.saida,xb=porta(b)+q.recuo+w/2,E=q.E;q.x0=xa;
     const lbl=selo(q.tela,'carga','<em>Hemocentro:</em> a biomédica confere as amostras'),ok=selo(q.tela,'ok','Liberadas: o motorista da Biologística carrega'),
       carga=selo(q.tela,'carga','<em>UN 3373</em> na temperatura do exame'),rec=selo(q.tela,'ok','Recebidas no laboratório'),res=selo(q.tela,'ok','Exames: não reagente'),lib=selo(q.tela,'ok','Bolsa liberada');
     const x0=porta(a),xbio=x0-6,xm=x0+66,xp=xa-w/2-24,p=porta(b),T=10.05;
     q.foco=x0+120;q.sai=6.9;q.alto=606;q.janelas=[[T,14.5,p+110],[15.3,19.2,q.foco]];
     [lbl,ok].forEach(e=>no(e,x0+150,606,{opacity:0}));no(carga,xa,q.alto,{opacity:0});no(rec,p+70,606,{opacity:0});no(res,xb-90,606,{opacity:0});no(lib,x0,606,{opacity:0});
     const tl=G.timeline({repeat:-1,repeatDelay:3});
     tl.set([lbl,ok,carga,rec,res,lib],{opacity:0},0).set(q.van,{x:xa,px:xa},0).set(q.trilha,{x:xa,width:0},0).set(q.porta3,{scaleX:0},0);
     aproxima(tl,q,720);zera(tl,q,xbio,xm);tl.set(E.bio,{cx:0},0).to(E.caixas[0],{vis:1,duration:.4},.3);
     surge(tl,lbl,.9);
     entrega(tl,E,0,2.3);some(tl,lbl,2.8);surge(tl,ok,3);
     vira(tl,E.mot,DIR,3.3);anda(tl,E.mot,xp,3.45,1);
     porta2(tl,q,true,4);guarda(tl,E,0,4.5);porta2(tl,q,false,5.25);despede(tl,q,4.9);some(tl,ok,6.5);
     roda(tl,q,carga,xa,xb,7,3);
     /* no laboratório: ele tira a caixa do baú, leva até a porta e entrega */
     zoom(tl,q,p+90,760,T,14.2);chega(tl,q,'lab',p,p+q.recuo-24,T);
     tira(tl,E,0,T+1);vira(tl,E.mot,ESQ,T+1.5,.25);anda(tl,E.mot,p+64,T+1.6,.8);
     recebe(tl,E,'lab',0,T+2.45);surge(tl,rec,T+2.8);
     volta(tl,q,'lab',p,T+3.2);tl.to(E.caixas[0],{vis:0,duration:.4},T+3.75);some(tl,rec,T+4.2);
     surge(tl,res,14.6);
     tl.to(res,{x:x0,keyframes:{y:[606,516,606]},duration:1.3,ease:'power1.inOut'},15.5).to(res,{opacity:0,duration:.25},16.7);surge(tl,lib,16.8);
     tl.to([lib,q.trilha],{opacity:0,duration:.4},19).set(q.trilha,{opacity:1},19.5);return tl},
   entrega(q){const[a,b,h]=q.d.predios,w=q.d.van,xs=[q.saida,porta(b)+q.recuo+w/2,porta(h)+q.recuo+w/2],E=q.E;q.x0=xs[0];
     const COMP=['CH','CP','PFC'],DEST=[['hem',porta(b),13.45],['hos',porta(h),24.7]];
     const carga=selo(q.tela,'carga','<em>1 a 10 °C</em> · <em>20 a 24 °C</em> · <em>congelado</em>'),ok=['Conferido na chegada','Entregue ao hospital'].map(t=>selo(q.tela,'ok',t));
     const lbl=selo(q.tela,'carga','<em>Hemocentro:</em> a biomédica libera cada bolsa'),n=COMP.map((k,i)=>selo(q.tela,'ok',`${k} liberado · ${i+1} de 3`));
     const x0=porta(a),xbio=x0-6,xm=x0+56,xp=xs[0]-w/2-20,QUANDO=[1.5,4.4,7.3];
     q.foco=x0+110;q.sai=10.9;q.alto=614;q.janelas=DEST.map(([,p,T])=>[T,T+8.6,p+90]);
     [lbl,...n].forEach(e=>no(e,x0+190,q.alto,{opacity:0}));no(carga,xs[0],q.alto,{opacity:0});ok.forEach((e,i)=>no(e,DEST[i][1]+60,662,{opacity:0}));
     const tl=G.timeline({repeat:-1,repeatDelay:3.2});
     tl.set([carga,lbl,...n,...ok],{opacity:0},0).set(q.van,{x:xs[0],px:xs[0]},0).set(q.trilha,{x:xs[0],width:0},0).set(q.porta3,{scaleX:0},0);
     aproxima(tl,q,660);zera(tl,q,xbio,xm);surge(tl,lbl,.6);some(tl,lbl,2);
     /* no hemocentro cada viagem leva duas caixas do mesmo componente: uma para o hemonúcleo, outra para o hospital */
     QUANDO.forEach((t,i)=>{const k=i+1,c=E.caixas[k],d=E.caixas[k+3];
       /* ela busca as próximas lá dentro e se vira com elas */
       if(i){vira(tl,E.bio,DIR,t-.7);tl.to(E.bio,{mao:1,curva:.07,duration:.3},t-.75)}
       tl.set(E.bio,{cx:k},i?t-.75:.2).set(d,{em:k},0).to([c,d],{vis:1,duration:.3},i?t-.6:.3);
       entrega(tl,E,k,t);surge(tl,n[i],t+.65);some(tl,n[i],t+2.5);
       if(i<2)vira(tl,E.bio,FUNDO,t+1);
       vira(tl,E.mot,DIR,t+1,.3);anda(tl,E.mot,xp,t+1.1,.75);
       guarda(tl,E,k,t+1.85);tl.to(d,{vis:0,duration:.15},t+2.27);
       if(i<2){vira(tl,E.mot,ESQ,t+2.3,.3);anda(tl,E.mot,xm,t+2.45,.75)}});
     porta2(tl,q,true,2.6);porta2(tl,q,false,9.35);despede(tl,q,9);
     /* em cada destino: ele tira uma caixa por vez, entrega, e quem recebe leva cada uma para dentro */
     DEST.forEach(([rec,p,T],j)=>{const xr=p+q.recuo-22,xm2=p+60;
       zoom(tl,q,p+80,j?900:760,T,T+8);chega(tl,q,rec,p,xr,T);
       COMP.forEach((_,i)=>{const k=1+i+3*j,t=T+1+i*2.4;
         tira(tl,E,k,t);vira(tl,E.mot,ESQ,t+.42,.22);anda(tl,E.mot,xm2,t+.45,.3);
         recebe(tl,E,rec,k,t+.72);anda(tl,E.mot,xr,t+1.2,.25);
         entra(tl,E,rec,k,t+1.3);if(i<2)sai(tl,E,rec,t+2.25)});
       surge(tl,ok[j],T+7.4);volta(tl,q,rec,p,T+7.6,true)});
     roda(tl,q,carga,xs[0],xs[1],11,2.4);roda(tl,q,carga,xs[1],xs[2],22.2,2.4);
     /* o aviso do hemonúcleo sai enquanto a cena está no hospital (ficaria cortado na borda) e volta com o percurso inteiro */
     some(tl,ok[0],22);surge(tl,ok[0],33.7);
     tl.to([...E.caixas],{vis:0,duration:.4},34.8).to([...ok,q.trilha],{opacity:0,duration:.4},34.8).set(q.trilha,{opacity:1},35.3);return tl}};

  let atual=null;
  const para=q=>{q.tl?.kill();q.tl=null;q.tela.querySelectorAll('.cxm,.selo').forEach(e=>e.remove());q.ativo=false};
  return{
    /* nome: 'lab', 'entrega' ou null */
    mostra(nome,ja){
      for(const[k,q]of Object.entries(P)){const on=k===nome;G.killTweensOf(q.tela);
        if(on){para(q);q.ativo=true;G.set(q.tela,{scale:1,x:0});G.set(q.porta3,{scaleX:0});q.E=palco();q.tl=monta[k](q);q.tela.append(tela3);dupla?.mede(PES,q.d.pes,perto(q));
          /* sem movimento: fica o percurso já feito */
          if(calmo.matches)q.tl.pause(q.tl.duration()-1.2,false);else if(!ja)q.tl.delay(.35);
          if(calmo.matches)q.van.poe({x:q.van.x});
          G.to(q.tela,{autoAlpha:1,duration:ja||calmo.matches?0:.5})}
        else if(q.ativo)G.to(q.tela,{autoAlpha:0,duration:ja||calmo.matches?0:.25,onComplete:()=>para(q)});else G.set(q.tela,{autoAlpha:0})}
      atual=nome?P[nome]:null},
    limpa(){for(const q of Object.values(P)){G.killTweensOf(q.tela);para(q);G.set(q.tela,{autoAlpha:0})}atual=null},
    repete(){atual?.tl?.restart()},
    busca(t){atual?.tl?.pause(t,false);if(atual){atual.van.px=atual.van.x}},
    quadro(dt){for(const q of Object.values(P))if(q.ativo){q.van.quadro(dt);if(tela3.parentNode===q.tela)dupla?.quadro(q.E,dt)}},
    /* onde a Fiorino está, para a câmera do celular ir junto */
    get x(){if(!atual)return 960;const t=atual.tl?.time()??0,j=atual.janelas?.find(([a,b])=>t>=a&&t<=b);return t<atual.sai?atual.foco:j?j[2]:atual.van.x},
    mata(){morta=true;dupla?.descarta();dupla=null;for(const q of Object.values(P)){G.killTweensOf(q.tela);para(q);q.van.solta()}}
  }
}
