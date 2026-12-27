/* rota.js: as etapas de transporte do slide de hemocentros, com a Fiorino rodando entre os prédios.
   lab: as amostras saem da coleta, seguem para o laboratório e o resultado volta liberando a bolsa.
   entrega: as três faixas de temperatura saem do hemocentro e são conferidas no hemonúcleo e no hospital.
   Tudo em px do palco (1920x1080). Cada percurso é uma linha do tempo que se repete; tocar de novo na etapa recomeça. */
import {G,calmo} from '../motor.js';
import {Van} from '../van.js';
const CHAO=872,RODA=900,PORTA=828;                      // linha da calçada, das rodas e da mão na porta
/* [nome na placa, borda esquerda, largura] */
const PERCURSOS={lab:{van:370,predios:[['Hemocentro',90,780],['Laboratório',1060,780]]},
 entrega:{van:305,predios:[['Hemocentro',20,620],['Hemonúcleo',650,620],['Hospital',1280,620]]}};
const porta=([,x,w])=>x+w*.333,parada=(p,van)=>porta(p)+van*.56;  // meio da porta e onde a Fiorino para, com a traseira junto dela
export const CSS_ROTA=`
 .rota3{left:0;top:0;width:1920px;height:1080px;pointer-events:none!important}
 .percurso{position:absolute;left:0;top:0;width:1920px;height:1080px;visibility:hidden}
 .predio{position:absolute}.predio img{position:absolute;left:0;top:0;width:100%;height:100%}
 .predio b{position:absolute;left:50.6%;top:21.6%;width:31%;height:16.6%;display:flex;align-items:center;justify-content:center;border-radius:6px;background:linear-gradient(180deg,#43101a,#2b0710);border:1.5px solid rgba(255,214,160,.45);color:#FFF1D2;font-weight:700;letter-spacing:-.01em;text-shadow:0 0 12px rgba(255,214,150,.75);box-shadow:0 8px 18px rgba(20,0,5,.45)}
 .pista{position:absolute;left:0;top:${CHAO}px;width:1920px;height:44px;background:linear-gradient(180deg,#3a1016,#1f060c);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
 .pista::after{content:"";position:absolute;left:0;right:0;top:33px;height:3px;background:repeating-linear-gradient(90deg,rgba(255,241,210,.5) 0 34px,transparent 34px 68px)}
 .percurso .van{z-index:2}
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

export function Rota(raiz){
  const P={};
  for(const[nome,d]of Object.entries(PERCURSOS)){
    const tela=el(raiz,'percurso p-'+nome);el(tela,'pista');const trilha=el(tela,'trilha');
    for(const[n,x,w]of d.predios){const h=w*528/1342,p=el(tela,'predio',`<img src="img/rua-hospital.webp" alt=""><b style="font-size:${(w*.043).toFixed(1)}px">${n}</b>`);Object.assign(p.style,{left:x+'px',top:(CHAO-h*.909)+'px',width:w+'px',height:h+'px'})}
    const van=new Van(tela,{w:d.van,x:parada(d.predios[0],d.van),y:RODA,facho:.55});
    P[nome]={tela,van,trilha,d,tl:null,ativo:false}}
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

  const monta={
   lab(q){const[a,b]=q.d.predios,w=q.d.van,xa=parada(a,w),xb=parada(b,w),bau=x=>[x-w*.3,RODA-w*.23];q.x0=xa;
     const cx=caixa(q.tela,['UN 3373','amostras','#8e0f1c']),carga=selo(q.tela,'carga','<em>UN 3373</em> na temperatura do exame'),res=selo(q.tela,'ok','Exames: não reagente'),lib=selo(q.tela,'ok','Bolsa liberada');
     no(cx,porta(a),PORTA,{opacity:0});q.alto=566;q.volta=[7.6,11.2];no(carga,xa,q.alto,{opacity:0});no(res,xb-90,566,{opacity:0});no(lib,xa-90,566,{opacity:0});
     const tl=G.timeline({repeat:-1,repeatDelay:3});
     tl.set([cx,carga,res,lib],{opacity:0},0).set(q.van,{x:xa,px:xa},0).set(q.trilha,{x:xa,width:0},0);
     tl.fromTo(cx,{x:porta(a),y:PORTA,scale:.6,opacity:0},{scale:1,opacity:1,duration:.45,ease:'sai',immediateRender:false},.5);
     vai(tl,cx,[porta(a),PORTA],bau(xa),1.3,true);roda(tl,q,carga,xa,xb,2.2,3);
     vai(tl,cx,bau(xb),[porta(b),PORTA],5.35,false);some(tl,cx,6.35);
     surge(tl,res,6.6);
     tl.to(res,{x:xa-90,keyframes:{y:[566,486,566]},duration:1.3,ease:'power1.inOut'},7.6).to(res,{opacity:0,duration:.25},8.8);surge(tl,lib,8.9);
     tl.to([lib,q.trilha],{opacity:0,duration:.4},11).set(q.trilha,{opacity:1},11.5);return tl},
   entrega(q){const[a,b,h]=q.d.predios,w=q.d.van,xs=q.d.predios.map(p=>parada(p,w)),bau=x=>[x-w*.3,RODA-w*.23];q.x0=xs[0];
     const COMP=[['CH','1 a 10 °C','#8e0f1c'],['CP','20 a 24 °C','#8a6212'],['PFC','congelado','#1f6c9c']];
     /* as três caixas ao lado da porta: duas no chão e uma em cima */
     const pilha=p=>[[porta(p)-60,PORTA+2],[porta(p)+56,PORTA+2],[porta(p)-2,PORTA-88]];
     const lotes=[a,b,h].map(()=>COMP.map(k=>caixa(q.tela,k)));
     const carga=selo(q.tela,'carga','<em>1 a 10 °C</em> · <em>20 a 24 °C</em> · <em>congelado</em>'),ok=['Conferido na saída','Conferido na chegada','Entregue ao hospital'].map(t=>selo(q.tela,'ok',t));
     lotes.flat().forEach(e=>no(e,0,0,{opacity:0}));q.alto=614;no(carga,xs[0],q.alto,{opacity:0});ok.forEach((e,i)=>no(e,porta(q.d.predios[i])+90,662,{opacity:0}));
     const tl=G.timeline({repeat:-1,repeatDelay:3.2});
     tl.set([...lotes.flat(),carga,...ok],{opacity:0},0).set(q.van,{x:xs[0],px:xs[0]},0).set(q.trilha,{x:xs[0],width:0},0);
     lotes[0].forEach((e,i)=>{const p=pilha(a)[i];tl.fromTo(e,{x:p[0],y:p[1],scale:.6,opacity:0},{scale:1,opacity:1,duration:.4,ease:'sai',immediateRender:false},.4+i*.18)});
     surge(tl,ok[0],1.2);
     lotes[0].forEach((e,i)=>vai(tl,e,pilha(a)[i],bau(xs[0]),1.9+i*.22,true));
     const chega=(k,t)=>{lotes[k].forEach((e,i)=>vai(tl,e,bau(xs[k]),pilha(q.d.predios[k])[i],t+i*.22,false));surge(tl,ok[k],t+1.1)};
     roda(tl,q,carga,xs[0],xs[1],3.2,2.4);chega(1,5.75);
     roda(tl,q,carga,xs[1],xs[2],7.9,2.4);chega(2,10.45);
     tl.to([...lotes.flat(),...ok,q.trilha],{opacity:0,duration:.4},14).set(q.trilha,{opacity:1},14.5);return tl}};

  let atual=null;
  const para=q=>{q.tl?.kill();q.tl=null;q.tela.querySelectorAll('.cxm,.selo').forEach(e=>e.remove());q.ativo=false};
  return{
    /* nome: 'lab', 'entrega' ou null */
    mostra(nome,ja){
      for(const[k,q]of Object.entries(P)){const on=k===nome;G.killTweensOf(q.tela);
        if(on){para(q);q.ativo=true;q.tl=monta[k](q);
          /* sem movimento: fica o percurso já feito */
          if(calmo.matches)q.tl.pause(q.tl.duration()-1.2,false);else if(!ja)q.tl.delay(.35);
          if(calmo.matches)q.van.poe({x:q.van.x});
          G.to(q.tela,{autoAlpha:1,duration:ja||calmo.matches?0:.5})}
        else if(q.ativo)G.to(q.tela,{autoAlpha:0,duration:ja||calmo.matches?0:.25,onComplete:()=>para(q)});else G.set(q.tela,{autoAlpha:0})}
      atual=nome?P[nome]:null},
    repete(){atual?.tl?.restart()},
    busca(t){atual?.tl?.pause(t,false);if(atual){atual.van.px=atual.van.x}},
    quadro(dt){for(const q of Object.values(P))if(q.ativo)q.van.quadro(dt)},
    /* onde a Fiorino está, para a câmera do celular ir junto */
    get x(){if(!atual)return 960;const t=atual.tl?.time()??0,v=atual.volta;return v&&t>v[0]&&t<v[1]?atual.x0:atual.van.x},
    mata(){for(const q of Object.values(P)){G.killTweensOf(q.tela);para(q);q.van.solta()}}
  }
}
