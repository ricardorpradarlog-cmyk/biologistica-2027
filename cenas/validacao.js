/* validacao: a van percorre o ensaio. Quando ela chega ao Ensaio o registrador desenha a curva sozinho; na Análise ela ganha o visto. A curva fraca, por baixo, fica sempre à vista.
   Quem conduz é a pessoa: as setas passam por Definição, Ensaio, Análise e Relatório, e só depois mudam de tela. Também dá para arrastar a van ou tocar nas etapas; tocar em Ensaio desenha a curva outra vez. */
import {cena,G,medida,lim,mix,calmo} from '../motor.js';
import {abreLupa,fechaLupa} from '../lupa.js';
const Y=514,PAR=[238,700,1162,1624],COL=[72,534,996,1458],INI=790,FIM=1090,GRAVA=2.6;          // chão da estrada, paradas, colunas, trecho em que a curva se completa se a van seguir viagem e segundos que o registrador leva para desenhar
const TXT=[['1','Definição','Com o cliente, escolhemos a embalagem e o material refrigerante.'],['2','Ensaio','A carga simulada é monitorada por 24 a 48 horas, com registrador de temperatura (datalogger).'],['3','Análise','O Responsável Técnico avalia o relatório térmico e define com o cliente o padrão do transporte.'],['4','Relatório','Você recebe o estudo assinado, com método, registros, calibração e conclusão.']];
/* modelo do relatório que o cliente recebe (gera/relat.html), com dados de exemplo */
const PAGS=[1,2,3,4,5].map(i=>`img/rel-${i}.webp`);
const LUPA='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="17" r="12"/><path d="m26 26 9 9M17 12v10M12 17h10"/></svg>';
const f=n=>n.toFixed(1),suave=t=>t*t*(3-2*t);
/* curva de exemplo: entra um pouco alta, assenta e oscila dentro da faixa */
const PX=28,PL=520,curva=u=>164-34*Math.exp(-u*9)+9*Math.sin(u*17+.6)+5*Math.sin(u*41)+13*Math.exp(-(((u-.56)/.035)**2))*-1;
const PTS=Array.from({length:131},(_,i)=>[PX+PL*i/130,curva(i/130)]),CURVA='M'+PTS.map(p=>f(p[0])+' '+f(p[1])).join('L');
cena({id:'validacao',nome:'Validação',passos:3,vanLivre:true,
 html:`<h2 class="a" style="left:72px;top:84px;width:1180px;font-size:104px">A rota é validada<br>antes de começar.</h2>
 <p class="a sub" style="left:76px;top:330px;width:1130px">O estudo mostra como a temperatura se comporta no percurso e na embalagem do cliente.</p>
 <div class="a papel" style="left:1272px;top:88px"><svg width="576" height="322" viewBox="0 0 576 322" aria-hidden="true">
  ${[92,128,164,200,236].map(y=>`<path d="M28 ${y}H548" stroke="#2E0711" stroke-opacity=".1" stroke-width="2"/>`).join('')}${[1,2,3,4,5,6,7].map(i=>`<path d="M${28+65*i} 74V252" stroke="#2E0711" stroke-opacity="${i===4?.34:.08}" stroke-width="2"/>`).join('')}
  <rect x="28" y="116" width="520" height="96" fill="#F2A64A" fill-opacity=".24"/><path d="M28 116H548M28 212H548" stroke="#C9772A" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><path d="M28 252H548M548 74V252" stroke="#2E0711" stroke-opacity=".34" stroke-width="2.5" fill="none"/>
  <path d="${CURVA}" fill="none" stroke="#BE1E2D" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path class="cv" d="${CURVA}" fill="none" stroke="#BE1E2D" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><g class="pena"><path d="M0-90V90" stroke="#BE1E2D" stroke-opacity=".28" stroke-width="2.5"/><circle r="8.5" fill="#BE1E2D"/><circle r="3.4" fill="#FFF1D2"/></g>
  <g class="visto" transform="translate(520 40)"><circle r="25" fill="#BE1E2D"/><path class="vt" d="M-11 .5L-3.4 8.4L11.5-8" fill="none" stroke="#FFF1D2" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100"/></g></svg>
  <p style="left:28px;top:20px">Curva ilustrativa</p><p style="left:188px;width:200px;top:266px;text-align:center">24 horas</p><p style="right:28px;top:266px">48 horas</p></div>
 <button type="button" class="a fan" style="left:1272px;top:26px" aria-label="Abrir o modelo do relatório de qualificação térmica">${[4,2,0].map(i=>`<img src="${PAGS[i]}" alt="">`).join('')}<span>${LUPA}Ver o modelo</span></button>
 <svg class="a via" width="1920" height="1080" viewBox="0 0 1920 1080" aria-hidden="true"><path d="M-1200 ${Y}H3200" stroke="#FFF1D2" stroke-opacity=".32" stroke-width="3"/><path class="feita" stroke="#F2A64A" stroke-width="5" stroke-linecap="round"/>${PAR.map(x=>`<g class="par" transform="translate(${x} ${Y})"><circle r="13" fill="#2E0711" stroke="#D3BFC1" stroke-width="3"/><circle class="mi" r="6.5" fill="#F2A64A"/></g>`).join('')}</svg>
 ${TXT.map(([n,t,p],i)=>`<button type="button" class="a col" style="left:${COL[i]}px;top:538px"><b class="larga n">${n}</b><b class="larga t">${t}</b><span${i===3?' style="width:388px"':''}>${p}</span></button>`).join('')}
 <p class="a pe" style="left:72px;top:884px;width:1500px">Transporte conforme a RDC (Resolução da Diretoria Colegiada) ANVISA 504, de material biológico humano.</p>`,
 css:`.ln-mask+.ln-mask{margin-top:-.34em}
 .sub{font-size:34px;line-height:1.36;color:var(--LU2)}
 .papel{width:576px;height:322px;border-radius:8px;background:var(--LU);color:var(--CZ);pointer-events:none}.papel svg{position:absolute;left:0;top:0}.papel p{position:absolute;font-size:24px;line-height:1.36;font-weight:500;white-space:nowrap}
 .via{left:0;top:0;overflow:visible;pointer-events:none}.via path{fill:none}
 .fan{width:576px;height:430px;visibility:hidden}.fan img{position:absolute;left:146px;top:6px;width:284px;height:402px;border-radius:4px;background:#fff;box-shadow:0 18px 44px rgba(10,0,3,.5)}.fan span{position:absolute;right:0;top:326px;display:flex;align-items:center;gap:10px;height:54px;padding:0 20px 0 14px;border-radius:8px;background:var(--VM);font-size:25px;font-weight:640}.fan svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round}
 @media(hover:hover) and (pointer:fine){.fan:hover span{background:#D42637}}
 .col{width:440px;height:352px;text-align:left;border-radius:8px}.col b,.col span{position:absolute;left:0}
 .n{top:0;font-size:96px;color:var(--AM)}.t{top:112px;font-size:52px;white-space:nowrap}.col span{top:182px;width:420px;font-size:28px;line-height:1.36;color:var(--LU2)}
 .pe{font-size:24px;line-height:1.36;color:var(--AP)}`,
 monta(c){c.g=c.van;c.dono=false;          // é a mesma van da linha: some de lá e entra pela estrada do ensaio
  Object.assign(c,{e:{x:-200},cv:c.$('.cv'),pena:c.$('.pena'),visto:c.$('.visto'),vt:c.$('.vt'),feita:c.$('.feita'),mi:c.$$('.mi'),col:c.$$('.col'),a:[0,0,0,0],ok:0,fan:c.$('.fan'),pp:c.$('.papel'),pg:c.$$('.fan img'),ver:c.$('.fan span')});c.L=c.cv.getTotalLength();c.cv.setAttribute('stroke-dasharray',c.L);
  /* comprimento acumulado da curva, para a pena ficar sempre na ponta do traço */
  c.ac=[0];for(let i=1;i<PTS.length;i++)c.ac.push(c.ac[i-1]+Math.hypot(PTS[i][0]-PTS[i-1][0],PTS[i][1]-PTS[i-1][1]));
  c.perto=x=>x<469?0:x<931?1:x<1393?2:3;
  c.leva=(i,solto,ja)=>{if(i===1&&!solto&&!ja)c.denovo=true;const d=Math.abs(PAR[i]-c.e.x);G.killTweensOf(c.e);if(ja){c.e.x=PAR[i];return}G.to(c.e,{x:PAR[i],duration:solto?lim(d/520,.45,1.1):lim(d/480,.6,2.1),ease:solto?'freia':'power2.inOut'})};
  c.arrasta(c.g.el,{eixo:'x',inicio(){G.killTweensOf(c.e);G.killTweensOf(c.g);c.g.farol=c.g.facho=1;c.x0=c.e.x},
   move(d){let x=c.x0+d.dx;const a=PAR[0]-150,b=PAR[3]+120;if(x<a)x=a-90*(1-Math.exp((x-a)/130));if(x>b)x=b+90*(1-Math.exp((b-x)/130));c.e.x=x},
   solta(d){if(d.andou<6){G.timeline().to(c.g,{farol:.1,facho:0,duration:.07,repeat:3,yoyo:true}).to(c.g,{farol:1,facho:1,duration:.1});return}const n=c.perto(c.e.x+lim(d.vx,-2400,2400)*.16);c.solto=true;n===c.passo?c.leva(n,true):c.irPasso(n);c.solto=false}});
  c.abre=()=>{c.usou();abreLupa(c,{src:PAGS[0],pags:PAGS,tam:[1000,1414],alt:'Modelo de relatório de qualificação térmica, com dados de exemplo',titulo:'Relatório de qualificação térmica',de:c.pg[2],giro:-1.5})};c.on(c.fan,'click',c.abre);
  c.col.forEach((e,i)=>c.on(e,'click',()=>{c.usou();if(i===3&&c.a[3]>.95&&Math.abs(c.e.x-PAR[3])<8)return c.abre();i===c.passo?c.leva(i):c.irPasso(i)}))},
 entra(c,{passo}){const e=c.e;e.x=passo?PAR[passo]:-160-medida.sx;c.dono=false;const assume=()=>{if(!c.ativa)return;c.g.poe({x:e.x,y:Y,w:150,giro:0,farol:1,facho:1,mira:0,opacidade:passo?0:1});c.dono=true;if(passo)G.to(c.g,{opacidade:1,duration:.4,ease:'power1.out'})};if(calmo.matches)c.depois(.05,assume);else G.to(c.g,{opacidade:0,duration:.18,ease:'power1.out',onComplete(){c.faz(assume)}});c.a=[0,0,0,0];c.ok=0;c.s='';c.rec=passo>1?1:0;c.denovo=false;
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.95,passo:.08}),0).from(c.$('.sub'),{autoAlpha:0,y:22,duration:.65},.2);if(passo<3)tl.from(c.$('.papel'),{autoAlpha:0,x:70,rotationY:-16,transformPerspective:1400,transformOrigin:'0% 50%',duration:.95},.22);
  c.col.forEach((q,i)=>tl.from(q,{x:60,opacity:0,duration:.75},[.3,.38,.45,.52][i]));tl.from(c.$('.pe'),{autoAlpha:0,duration:.6,ease:'power1.out'},.95);
  if(!passo){if(calmo.matches)e.x=PAR[0];else tl.to(e,{x:PAR[0],duration:1.35,ease:'freia'},.2)}
  c.dica('Arraste o carro',520,376,{espera:2});return tl},
 passo(c,n,{ja}){c.leva(n,c.solto,ja)},
 fim(){fechaLupa()},
 quadro(c,t,dt){const{e,a,g}=c,seco=calmo.matches,k=seco?1:1-Math.exp(-dt*8);if(c.dono&&c.ativa){g.x=e.x;g.y=Y;g.w=150;g.giro=0}
  /* a curva se desenha com o tempo a partir da chegada ao Ensaio; se a van seguir viagem antes, ela termina no caminho */
  const la=e.x>PAR[1]-70;if(!la)c.denovo=false;else if(c.denovo){c.rec=0;if(Math.abs(e.x-PAR[1])<24)c.denovo=false}
  c.rec=seco?+la:!la?Math.max(0,c.rec-dt/.35):c.denovo?0:Math.min(1,Math.max(c.rec+dt/GRAVA,lim((e.x-INI)/(FIM-INI),0,1)));
  const p=c.rec,n=e.x<PAR[0]-260?-1:c.perto(e.x),bom=p>=1&&Math.abs(e.x-PAR[2])<150;c.ok=Math.abs(c.ok-(bom?1:0))<.004?+bom:seco?+bom:lim(c.ok+(bom?dt/.42:-dt/.18),0,1);
  for(let i=0;i<4;i++){const q=i===n?1:0;a[i]=Math.abs(a[i]-q)<.004?q:mix(a[i],q,k)}
  const s=e.x.toFixed(1)+a.map(v=>v.toFixed(2))+c.ok.toFixed(3)+p.toFixed(4);if(s===c.s)return;c.s=s;
  /* na última parada a folha da curva vira o relatório: as páginas se abrem em leque */
  {const q=a[3],z=suave(q);c.pp.style.opacity=(1-lim(q*2.2,0,1)).toFixed(3);c.pp.style.transform=`translate(${(-10*z).toFixed(1)}px,${(26*z).toFixed(1)}px) scale(${(1-.4*z).toFixed(3)})`;c.fan.style.visibility=q>.02?'visible':'hidden';c.fan.style.opacity=lim((q-.12)*3,0,1).toFixed(3);
   [[116,12,8.5],[-116,14,-9],[0,0,-1.5]].forEach(([x,y,r],i)=>{c.pg[i].style.transform=`translate(${(x*z).toFixed(1)}px,${(y*z+(1-z)*34).toFixed(1)}px) rotate(${(r*z).toFixed(2)}deg) scale(${(.72+.28*z).toFixed(3)})`});c.ver.style.opacity=lim((q-.8)*5,0,1).toFixed(2)}
  c.feita.setAttribute('d',`M-1200 ${Y}H${f(e.x)}`);c.mi.forEach((m,i)=>{m.setAttribute('opacity',e.x>=PAR[i]-6?1:0);m.parentNode.style.opacity=lim((Math.abs(e.x-PAR[i])-42)/46,0,1)/* some embaixo da van */});
  const u=p*130,i=Math.min(129,u|0),w=u-i,P=PTS[i],Q=PTS[i+1];c.cv.setAttribute('stroke-dashoffset',f(c.L-mix(c.ac[i],c.ac[i+1],w)));c.cv.style.opacity=p>.001?1:0;
  c.pena.setAttribute('transform',`translate(${f(mix(P[0],Q[0],w))} ${f(mix(P[1],Q[1],w))})`);c.pena.style.opacity=lim(Math.min(p*22,(1.0001-p)*18),0,1);
  const o=c.ok,z=o?.82+.18*suave(Math.min(1,o*1.8))+.1*Math.sin(Math.PI*Math.min(1,o*1.5)):.82;c.visto.setAttribute('transform',`translate(520 40) scale(${z.toFixed(3)})`);c.visto.style.opacity=lim(o*4,0,1);c.vt.setAttribute('stroke-dashoffset',(100*(1-suave(lim((o-.3)/.7,0,1)))).toFixed(1));
  c.col.forEach((q,j)=>{const b=n<0?1:mix(.6,1,a[j]);if(q._b!==b){q._b=b;for(const m of q.children)m.style.opacity=b.toFixed(3);q.firstChild.style.transform=`translateY(${(-5*a[j]).toFixed(1)}px)`}})}
});
