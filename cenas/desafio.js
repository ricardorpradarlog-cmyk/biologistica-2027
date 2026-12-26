/* desafio: três instrumentos saem do risco para o controle. Seta, ou clique na linha, abre o "Como tratamos" e acerta o instrumento. */
import {cena,G,lim,mix,calmo} from '../motor.js';
const LIN=[['Tempo','Um atraso adia o laudo, a transfusão ou a alta.','Horário previsto e realizado em cada parada, com chegada marcada pelo GPS'],
 ['Temperatura','Fora da faixa, a amostra ou o insumo pode ser descartado.','Faixa definida por volume. O que sai dela vira ocorrência para a Qualidade'],
 ['Rastreabilidade','Sem registro, ninguém prova onde a falha aconteceu.','Foto, quem liberou, quem recebeu e percurso gravado']];
const LU='#FFF1D2',AM='#F2A64A',VM='#D4283A',R=Math.PI/180;
const pol=(r,a)=>[(89+r*Math.sin(a*R)).toFixed(2),(89-r*Math.cos(a*R)).toFixed(2)],arco=(r,a,b)=>`M${pol(r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${pol(r,b)}`,setor=(r,a,b)=>b-a<.4?'':`M89 89L${pol(r,a)}A${r} ${r} 0 0 1 ${pol(r,b)}Z`;
/* relógio: a faixa âmbar é a hora combinada; o ponteiro passou dela. Sem números */
const A0=32,A1=74,CERTO=53,TARDE=126;
const RELOGIO=`<circle cx="89" cy="89" r="84" fill="rgba(20,4,10,.5)" stroke="${LU}" stroke-opacity=".34" stroke-width="3"/>
 ${Array.from({length:12},(_,i)=>`<path d="M${pol(i%3?70:66,i*30)}L${pol(76,i*30)}" stroke="${LU}" stroke-opacity="${i%3?.42:.8}" stroke-width="${i%3?3:4.5}" stroke-linecap="round"/>`).join('')}
 <path class="atraso" fill="${VM}" fill-opacity=".55"/><path class="faixa" d="${arco(84,A0,A1)}" fill="none" stroke="${AM}" stroke-width="9" stroke-linecap="round"/>
 <g class="po"><path d="M89 104V25" stroke="${LU}" stroke-width="7" stroke-linecap="round"/></g><circle cx="89" cy="89" r="9" fill="${LU}"/><circle class="onda" cx="89" cy="89" r="84" fill="none" stroke="${AM}" stroke-width="3" opacity="0"/>`;
/* termômetro: a faixa certa entre dois traços; o líquido está acima dela */
const TERMO=`<defs><clipPath id="ds-t"><path d="M71 24a18 18 0 0 1 36 0V117a33 33 0 1 1-36 0Z"/></clipPath></defs>
 <path d="M71 24a18 18 0 0 1 36 0V117a33 33 0 1 1-36 0Z" fill="rgba(20,4,10,.5)"/>
 <g clip-path="url(#ds-t)"><circle class="cor" cx="89" cy="145" r="24"/><rect class="cor col" x="78.5" y="0" width="21" height="190" rx="10.5"/></g>
 <path d="M71 24a18 18 0 0 1 36 0V117a33 33 0 1 1-36 0Z" fill="none" stroke="${LU}" stroke-opacity=".5" stroke-width="3.4"/>
 <rect class="zona" x="50" y="70" width="78" height="32" fill="${AM}" fill-opacity=".26"/><path class="zl" d="M46 70H132M46 102H132" stroke="${AM}" stroke-width="4" stroke-linecap="round"/>
 ${[24,39,54,86,118].map(y=>`<path d="M118 ${y}h${y===54||y===118?14:9}" stroke="${LU}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
/* trajeto: para no meio do caminho; no controle, completa até o pino de chegada */
const CAM='M22 150C22 112 66 122 78 98S52 52 88 44 138 62 152 40',pino=(x,y,k,cl)=>`<g class="pi ${cl}" transform="translate(${x} ${y})"><g class="pg"><path d="M0 0C-3-9-14-14-14-25a14 14 0 1 1 28 0C14-14 3-9 0 0Z" class="pf"/>${k?`<path class="vt" d="M-6-25l4.6 5L6.6-30" fill="none" stroke="#2E0711" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`:'<circle cy="-25" r="5" fill="#2E0711"/>'}</g></g>`;
const TRAJ=`<path d="${CAM}" fill="none" stroke="${LU}" stroke-opacity=".34" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/><path class="rota" d="${CAM}" fill="none" stroke="${AM}" stroke-width="5.5" stroke-linecap="round"/>
 ${pino(22,150,0,'p0')}${pino(78,98,0,'p1')}${pino(152,40,1,'p2')}<g class="carga"><circle r="17" class="halo" fill="${VM}" opacity=".3"/><circle r="8" class="mio" fill="${LU}"/></g>`;
cena({id:'desafio',nome:'O risco e o cuidado',passagem:true,passos:3,
 html:`<h2 class="a" style="left:72px;top:72px;width:1500px;font-size:96px">Nem toda carga pode<br>ser coletada de novo.</h2>
 ${LIN.map(([t,r,s],i)=>`<button type="button" class="a lin" data-i="${i}" aria-expanded="false" style="left:72px;top:${336+i*202}px"><i class="fio"></i><svg class="ins" width="178" height="178" viewBox="0 0 178 178" aria-hidden="true">${[RELOGIO,TERMO,TRAJ][i]}</svg><b class="larga t">${t}</b><span class="r">${r}</span>
  <span class="vaga"><em>Como tratamos</em><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 4V26M4 15H26" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></span>
  <span class="palco3"><span class="carta"><em>Como tratamos</em><span>${s}</span><i class="luzc"></i></span></span></button>`).join('')}`,
 css:`.ln-mask+.ln-mask{margin-top:-.34em}
 .lin{width:1776px;height:178px;text-align:left;border-radius:8px}
 .fio{position:absolute;left:220px;top:0;width:880px;height:2px;background:rgba(255,241,210,.3);transform-origin:0 50%}
 .ins{position:absolute;left:0;top:0;overflow:visible}
 .t{position:absolute;left:220px;top:32px;font-size:58px;color:var(--AM);white-space:nowrap}.r{position:absolute;left:220px;top:104px;font-size:30px;line-height:1.36;white-space:nowrap}
 em{font-style:normal}
 .vaga,.palco3{position:absolute;left:1140px;top:0;width:636px;height:178px;border-radius:8px}
 .vaga{display:flex;align-items:center;justify-content:space-between;padding:0 36px 0 32px;border:2px solid rgba(255,241,210,.26);color:var(--LU);font-size:28px;font-weight:600;transition:border-color .2s,color .2s}.vaga svg{color:var(--AM)}
 .palco3{perspective:1300px;perspective-origin:50% 0}
 .carta{position:absolute;inset:0;display:block;border-radius:8px;background:var(--LU);color:var(--NO);transform-origin:50% 0;visibility:hidden;overflow:hidden;backface-visibility:hidden}
 .carta em{position:absolute;left:32px;top:22px;font-size:24px;line-height:1.36;font-weight:650;color:var(--VM)}.carta>span{position:absolute;left:32px;top:62px;width:572px;font-size:28px;line-height:1.36}
 .luzc{position:absolute;inset:0;background:linear-gradient(180deg,rgba(46,7,17,.25),rgba(46,7,17,.8));opacity:0}
 .p0 .pf,.p1 .pf{fill:var(--AM)}.p2 .pf{fill:rgba(255,241,210,.08);stroke:var(--LU);stroke-opacity:.6;stroke-width:2.4;stroke-dasharray:4 4}
 @media(hover:hover) and (pointer:fine){.lin:hover .vaga{border-color:var(--AM);color:var(--AM)}}`,
 monta(c){c.lin=c.$$('.lin');c.r=LIN.map(()=>({c:0,i:0,on:false}));const q=(i,s)=>c.lin[i].querySelector(s);
  c.d={po:q(0,'.po'),atraso:q(0,'.atraso'),faixa:q(0,'.faixa'),onda:q(0,'.onda'),col:q(1,'.col'),cor:[...c.lin[1].querySelectorAll('.cor')],zona:q(1,'.zona'),rota:q(2,'.rota'),carga:q(2,'.carga'),halo:q(2,'.halo'),mio:q(2,'.mio'),p2:q(2,'.p2 .pg'),pf:q(2,'.p2 .pf'),vt:q(2,'.vt')};
  const L=c.d.rota.getTotalLength();c.L=L;c.pts=Array.from({length:101},(_,i)=>{const p=c.d.rota.getPointAtLength(L*i/100);return[p.x,p.y]});c.d.rota.setAttribute('stroke-dasharray',L);
  c.vaga=c.$$('.vaga');c.carta=c.$$('.carta');c.sombra=c.$$('.luzc');
  /* o cartão gira pela borda de cima, o instrumento entra no controle junto */
  c.muda=(i,on,ja)=>{const r=c.r[i];if(r.on===on&&!ja)return;r.on=on;c.lin[i].setAttribute('aria-expanded',on);if(on)c.ordem.push(i);else c.ordem=c.ordem.filter(k=>k!==i);G.killTweensOf(r);if(ja){r.c=r.i=+on;return}
   if(on)G.to(r,{c:1,duration:.8,ease:'sai'}),G.to(r,{i:1,duration:1.25,ease:'passa',delay:.08});else G.to(r,{c:0,duration:.42,ease:'power2.inOut'}),G.to(r,{i:0,duration:.6,ease:'power2.inOut'})};
  c.lin.forEach((e,i)=>c.on(e,'click',()=>{c.usou();c.muda(i,!c.r[i].on);c.passo=c.ordem.length}))},
 entra(c){c.ordem=[];c.r.forEach((r,i)=>{r.on=false;r.c=r.i=0;c.lin[i].setAttribute('aria-expanded','false')});c.marca='';
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.95,passo:.08}),0);
  c.lin.forEach((e,i)=>{const d=[.24,.37,.47][i],q=s=>e.querySelector(s);tl.from(q('.fio'),{scaleX:0,duration:.9,ease:'passa'},d).from(q('.ins'),{autoAlpha:0,scale:.9,transformOrigin:'50% 50%',duration:.7},d).from(q('.t'),{autoAlpha:0,x:30,duration:.65},d+.06).from(q('.r'),{autoAlpha:0,x:30,duration:.65},d+.12).from(q('.vaga'),{autoAlpha:0,x:46,duration:.7},d+.16)});
  c.dica('Clique para abrir',1212,246,{icone:'clica',espera:2.4});return tl},
 passo(c,n,{ja}){let g=0;while(c.ordem.length<n&&g++<9){const i=c.r.findIndex(r=>!r.on);if(i<0)break;c.muda(i,true,ja)}while(c.ordem.length>n&&g++<9)c.muda(c.ordem[c.ordem.length-1],false,ja)},
 quadro(c,t){const d=c.d,seco=calmo.matches;
  /* tremor contido, em rajadas curtas */
  const raj=seco?0:.3+.7*Math.pow(Math.max(0,Math.sin(t*1.35)),3),tr=(f,k)=>raj*k*(Math.sin(t*f)+.6*Math.sin(t*f*1.73+1));
  let s='';for(let i=0;i<3;i++){const r=c.r[i];s+=r.c.toFixed(4)+r.i.toFixed(4);const e=c.carta[i],on=r.c>.004;if(c['v'+i]!==r.c||c.marca===''){c['v'+i]=r.c;e.style.visibility=on?'visible':'hidden';e.style.transform=`rotateX(${(-94*(1-r.c)).toFixed(2)}deg)`;c.sombra[i].style.opacity=(.85*(1-r.c)).toFixed(3);c.vaga[i].style.opacity=lim(1-r.c*1.6,0,1).toFixed(3)}}
  const parado=s===c.marca;c.marca=s;
  {const k=c.r[0].i;if(k<1||!parado){const a=mix(TARDE,360+CERTO,k)+(1-k)*tr(31,1.3);d.po.setAttribute('transform',`rotate(${a.toFixed(2)} 89 89)`);d.atraso.setAttribute('d',k<.25?setor(75,A1,Math.max(A1,a)):'');d.atraso.style.opacity=lim(1-k*5,0,1);d.faixa.style.opacity=mix(.62,1,k);
    const o=lim((k-.86)/.14,0,1);d.onda.setAttribute('r',(84+22*o).toFixed(1));d.onda.setAttribute('opacity',o>0&&o<1?(1-o).toFixed(2):0)}}
  {const k=c.r[1].i;if(k<1||!parado){const q=lim(k*1.12,0,1),y=mix(34,86,q)+(1-k)*tr(23,1.7),m=lim((k-.35)/.4,0,1);d.col.setAttribute('transform',`translate(0 ${y.toFixed(2)})`);const h=(a,b)=>Math.round(mix(a,b,m)),f=`rgb(${h(212,242)},${h(40,166)},${h(58,74)})`;d.cor.forEach(e=>e.setAttribute('fill',f));d.zona.setAttribute('fill-opacity',mix(.2,.42,m).toFixed(3))}}
  {const k=c.r[2].i;if(k<1||!parado){const v=mix(.665,1,k),j=v*100,a=Math.min(99,j|0),p=c.pts[a],q=c.pts[a+1],u=j-a,X=mix(p[0],q[0],u)+(1-k)*tr(27,.9),Y=mix(p[1],q[1],u)+(1-k)*tr(21,.7),fim=lim((k-.9)/.1,0,1);d.rota.setAttribute('stroke-dashoffset',(c.L*(1-v)).toFixed(2));d.carga.setAttribute('transform',`translate(${X.toFixed(2)} ${Y.toFixed(2)})`);
    d.halo.setAttribute('opacity',((1-lim(k*4,0,1))*(.26+.16*(seco?0:Math.sin(t*2.4)))).toFixed(3));d.mio.setAttribute('opacity',1-fim);d.mio.setAttribute('fill',k>.05?'#FFF1D2':'#D4283A');
    const z=fim?1+.22*Math.sin(Math.PI*fim):1;d.p2.setAttribute('transform',`scale(${z.toFixed(3)})`);d.pf.style.cssText=fim>.05?'fill:#F2A64A;stroke:none':'';d.vt.setAttribute('opacity',fim)}}}
});
