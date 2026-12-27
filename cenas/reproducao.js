/* reproducao: o frio viaja junto. Cilindro dry shipper em 3D, em oito etapas: arraste para girar, clique numa peça para abrir. Em pé, deite o cilindro e veja a autonomia cair. Na última, o datalogger mostra a temperatura antes, durante e depois do transporte. */
import {cena,G,calmo,lim} from '../motor.js';
import {etapas,CSS} from '../modelos/etapas.js';
const EMPE='Em pé, o cilindro entrega a autonomia toda. Deite e veja o que acontece.',DEITADO='Deitado, ele entrega menos de 40% da autonomia, segundo o manual do fabricante.';
/* curva de exemplo do datalogger. Só usa o que a operação informa: 24 horas de preparo, −160 °C ou mais frio, média entre −190 °C e −196 °C nos transportes */
const GL=930,X1=300,X2=650,Y0=96,Y1=366,TA=-142,TB=-195,GY=v=>Y0+(TA-v)/(TA-TB)*(Y1-Y0),
 sua=(a,b,x)=>{const k=lim((x-a)/(b-a),0,1);return k*k*(3-2*k)},GT=x=>-195.8+217.8*Math.exp(-x/50)+2.6*sua(230,470,x)+.8*Math.sin(x*.034)*sua(240,420,x)+.4*Math.sin(x*.087)*sua(160,300,x)+1.1*sua(X2,860,x),
 GD=(()=>{let d='';for(let x=0;x<=GL;x+=3)d+=`${x?'L':'M'}${x} ${Math.max(20,GY(GT(x))).toFixed(1)}`;return d})(),FASES=[[0,'Antes','24 horas de preparo'],[X1,'Durante','no transporte'],[X2,'Depois','na entrega']];
cena({id:'reproducao',nome:'Reprodução humana',passos:7,
 html:`<div class="a marcas"><svg aria-hidden="true"></svg></div>
  <div class="a fala" style="left:72px;top:84px;width:826px" aria-live="polite"><h2 style="font-size:112px"></h2><p style="font-size:34px;margin-top:34px;color:var(--LU2)"></p></div>
  <div class="a teste" style="left:72px;top:472px;width:576px;height:170px"><button class="bt deitar" type="button">Deitar o cilindro</button>
   <div class="a auto" style="left:0;top:100px;width:576px"><b><span>Autonomia do frio</span><span class="pct">100%</span></b><i><u></u></i></div></div>
  <div class="a graf" style="left:72px;top:462px;width:${GL}px;height:440px"><svg viewBox="0 0 ${GL} 440" role="img" aria-label="Exemplo ilustrativo: antes do transporte a temperatura cai até passar de −160 °C, durante fica entre −190 °C e −196 °C e depois, na entrega, segue abaixo de −160 °C"><defs><clipPath id="g-area"><rect x="-4" y="${Y0-2}" width="${GL+8}" height="${Y1-Y0+4}"/></clipPath><clipPath id="g-foi"><rect class="gfoi" x="-4" y="0" width="0" height="440"/></clipPath></defs>
    <rect class="gz" x="0" y="${GY(-160)}" width="${GL}" height="${Y1-GY(-160)}"/><path class="gl" d="M0 ${GY(-160)}H${GL}"/><text class="gt" x="${GL}" y="${GY(-160)-14}" text-anchor="end">−160 °C</text><path class="gb" d="M0 ${Y1}H${GL}"/>
    ${FASES.slice(1).map(f=>`<path class="gv" d="M${f[0]} 18V${Y1}"/>`).join('')}
    ${FASES.map(([x,a,b])=>`<g class="gf"><text class="gn" x="${x+(x?20:0)}" y="34">${a}</text><text class="gs" x="${x+(x?20:0)}" y="68">${b}</text></g>`).join('')}
    <text class="gt" x="${X1}" y="${Y1+36}" text-anchor="middle">Material entra</text><text class="gt" x="${X2}" y="${Y1+36}" text-anchor="middle">Material entregue</text><text class="gt gx" x="${GL}" y="${Y1+72}" text-anchor="end">Exemplo ilustrativo</text>
    <g clip-path="url(#g-area)"><path class="gc0" d="${GD}"/><g clip-path="url(#g-foi)"><path class="gh" d="${GD}"/><path class="gc" d="${GD}"/></g></g><circle class="go" r="22"/><circle class="gp" r="9"/></svg><b class="gval"></b></div>
  <p class="a corte" style="left:1512px;top:884px;width:336px">Corte ilustrativo</p>
  <nav class="a etapas" style="left:766px;top:64px;width:1082px;height:52px" aria-label="Etapas do modelo"></nav>
  <div class="a lado" style="left:72px;top:703px;width:608px;height:218px"><p style="font-size:24px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:42px;width:608px;height:176px">
    <img class="a" src="img/r0.webp" alt="Logo CrioBrasil Concierge" style="left:35px;top:18px;width:159px;height:51px">
    <img class="a" src="img/r1.webp" alt="Logo Pro-Seed Banco de Sêmen" style="left:250px;top:10px;width:109px;height:67px">
    <img class="a" src="img/r2.webp" alt="Logo Huntington, Eugin Group" style="left:414px;top:18px;width:159px;height:51px">
    <img class="a" src="img/r3.webp" alt="Logo Ovum" style="left:35px;top:112px;width:159px;height:41px">
    <img class="a" src="img/r4.webp" alt="Logo Gerar in Vitro Reprodução Assistida" style="left:259px;top:84px;width:90px;height:86px">
    <img class="a" src="img/r5.webp" alt="Logo Sonhar+ Banco de Óvulos" style="left:421px;top:104px;width:145px;height:57px"></div></div>`,
 css:CSS+`.etapas button{padding:0 8px}.norma{display:block;margin-top:20px;font-size:28px;font-weight:600;color:var(--AM)}.painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}
  .teste,.corte,.graf{visibility:hidden}.graf{cursor:ew-resize}.graf svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.graf text{fill:var(--LU2);font-size:24px}.graf .gn{font-size:34px;font-weight:650;fill:var(--LU);font-stretch:112%}.graf .gt{fill:var(--AP)}
  .gz{fill:#FFF1D2;opacity:.06}.gl{stroke:var(--LU);stroke-width:2;stroke-dasharray:9 8;opacity:.75}.gb,.gv{stroke:var(--LU);stroke-width:1.5;opacity:.28}.gc0,.gc,.gh{fill:none;stroke-linejoin:round;stroke-linecap:round}.gc0{stroke:var(--LU);stroke-width:2;opacity:.2}.gc{stroke:var(--AM);stroke-width:5}.gh{stroke:var(--AM);stroke-width:16;opacity:.2}.gp{fill:var(--LU)}.go{fill:var(--AM);opacity:.3}
  .gval{position:absolute;left:0;top:0;width:164px;height:50px;border-radius:8px;background:var(--LU);color:var(--NO);font-size:30px;line-height:50px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap}.auto b{display:flex;justify-content:space-between;font-size:26px;line-height:1.3;font-weight:600}
  .auto i{display:block;height:13px;margin-top:12px;border-radius:7px;background:rgba(255,241,210,.16);overflow:hidden}.auto u{display:block;height:13px;border-radius:7px;background:var(--AM);transform-origin:0 50%}`,
 ...etapas({
  importa:()=>import('../modelos/cilindro.js'),alt:'Cilindro de nitrogênio dry shipper em 3D, com a logo da Biologística, o datalogger em cima da tampa e as amostras no vapor. Nitrogênio a −196 °C, média entre −190 °C e −196 °C durante os transportes. 24 horas de preparo para chegar à autonomia máxima. Sempre em pé, sem raio X. Arraste para girar.',
  titulo:'O frio<br>viaja junto.',frase:'Embriões, células germinativas e <span style="white-space:nowrap">células-tronco</span> em vapor de nitrogênio.',
  passos:[{nome:'Fechado'},
   {nome:'Case',h:'Travado e<br>identificado.',p:'O case cogumelo protege o cilindro e avisa por fora: material humano, sem raio X.',m:[['Travas','seguram a tampa na viagem','trava'],['Placa de aviso','vai do lado de fora','placa']]},
   {nome:'Datalogger',h:'Vigiado<br>grau a grau.',p:'O datalogger vai entre o cilindro e o case e grava a temperatura da viagem inteira.<span class="norma">Transporte conforme a RDC 771/2022 da ANVISA.</span>',m:[['Datalogger','grava a temperatura','logger'],['Fio do sensor','leva até dentro do cilindro','fio']]},
   {nome:'Cilindro',h:'Vácuo entre<br>duas paredes.',p:'O vácuo segura o calor do lado de fora.',m:[['Tampa','fecha a boca do cilindro','tampa'],['Casco','parede dupla com vácuo','casco']]},
   {nome:'Por dentro',h:'Frio sem<br>líquido solto.',p:'O nitrogênio fica preso no absorvente. As amostras viajam no vapor.',m:[['Rolha isolante','presa na tampa','rolha'],['Vácuo','entre as duas paredes','vacuo'],['Absorvente','guarda o nitrogênio','absorvente']]},
   {nome:'Amostras',h:'Nitrogênio<br>a −196 °C.',p:'As amostras viajam no vapor, com média entre −190 °C e −196 °C nos transportes e 24 horas de preparo.',m:[['Amostras','em palhetas, dentro da caneca','palhetas'],['Vapor de nitrogênio','mantém o frio','boca']]},
   {nome:'Sempre em pé',h:'Sempre<br>em pé.',p:EMPE},
   {nome:'Temperatura',h:'Gravada do<br>início ao fim.',p:'O datalogger registra a temperatura antes, durante e depois do transporte.'}],
  geral:{p:5,m:[['Datalogger','Temperatura gravada antes, durante e depois','logger'],['Nitrogênio a −196 °C','Média entre −190 °C e −196 °C nos transportes','boca'],['24 horas de preparo','Para chegar à autonomia máxima','absorvente'],['Sempre em pé, sem raio X','Case travado e aviso por fora','casco']]},
  dicaSome:true,escurece:[2,7],larg:{etapa:336,geral:465},lim:(n,geral)=>geral||n===4||n===5?866:914,
  espera:'<img src="modelos/cilindro.webp" alt="" style="left:0;top:0;width:1920px;height:1080px">',
  reserva:'<img src="img/cil3d.webp" alt="Cilindro de nitrogênio aberto em corte, com as amostras saindo do vapor" style="left:0;top:0;width:1920px;height:1080px;clip-path:inset(0 0 92px 0);-webkit-mask-image:linear-gradient(90deg,transparent 850px,#000 900px);mask-image:linear-gradient(90deg,transparent 850px,#000 900px)">',
  monta(c){const bot=c.$('.deitar'),pct=c.$('.pct'),bar=c.$('.auto u');c.deitado=0;
   /* deitar o cilindro: o frio escorre e a autonomia cai */
   c.deita=(v,ja)=>{c.deitado=v;bot.textContent=v?'Pôr em pé':'Deitar o cilindro';pct.textContent=v?'menos de 40%':'100%';c.m?.deitar(v);if(c.n===6&&!ja)c.p.textContent=v?DEITADO:EMPE;
    G.to(bar,{scaleX:v?.38:1,backgroundColor:v?'#BE1E2D':'#F2A64A',duration:ja||calmo.matches?0:v?1.6:.8,ease:v?'power2.out':'sai',overwrite:true})};
   c.on(bot,'click',()=>{c.usou();c.deita(c.deitado?0:1)});
   /* gráfico do datalogger: a leitura do visor em 3D é a mesma do ponto que anda na curva */
   c.gr={k:0};c.gq={};for(const q of['gfoi','gp','go','gval'])c.gq[q]=c.$('.'+q);c.gfs=c.$$('.gf');
   c.traca=()=>{const x=c.gr.k*GL,v=GT(x),y=Math.max(Y0,GY(v)),q=c.gq;q.gfoi.setAttribute('width',(x+4).toFixed(1));for(const o of[q.gp,q.go]){o.setAttribute('cx',x.toFixed(1));o.setAttribute('cy',y.toFixed(1))}
    const s=(v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' °C';if(q.s!==s){q.s=s;q.gval.textContent=s}q.gval.style.transform=`translate(${lim(x-82,0,GL-164).toFixed(1)}px,${(y-78).toFixed(1)}px)`;const f=x<X1?0:x<X2?1:2;if(q.f!==f){q.f=f;c.gfs.forEach((e,i)=>{e.style.opacity=i===f?1:.55})}c.m?.leitura(v)};
   c.anima=()=>{c.tg?.kill();if(calmo.matches){c.gr.k=1;c.traca();return}c.tg=G.timeline({repeat:-1,repeatDelay:3}).fromTo(c.gr,{k:0},{k:1,duration:10,ease:'none',onUpdate:c.traca},.5)};
   c.arrasta('.graf',{eixo:'x',inicio(d){c.tg?.kill();c.usou();c.gr.k=lim((d.x-72)/GL,0,1);c.traca()},move(d){c.gr.k=lim((d.x-72)/GL,0,1);c.traca()},solta(){c.tg=G.timeline().to(c.gr,{k:1,duration:Math.max(.3,(1-c.gr.k)*10),ease:'none',onUpdate:c.traca,onComplete:()=>{c.tg=G.timeline({repeat:-1,repeatDelay:3}).fromTo(c.gr,{k:0},{k:1,duration:10,ease:'none',onUpdate:c.traca},3)}},1.2)}})},
  quadro(c,t){if(c.n===2&&!c.geral)c.m?.leitura(-193+.24*Math.sin(t*1.1)+.12*Math.sin(t*2.7))},
  muda(c,n,ja){if(c.deitado)c.deita(0,true);const t=[c.$('.teste')];G.to(t,{autoAlpha:n===6?1:0,y:n===6?0:14,duration:ja?0:n===6?.5:.18,delay:n===6&&!ja?.32:0,overwrite:true});
   const g=n===7;c.tg?.kill();if(!g)c.m?.leitura(-193);else{c.gr.k=0;c.traca();c.anima()}G.to(c.$('.graf'),{autoAlpha:g?1:0,y:g?0:18,duration:ja?0:g?.6:.18,delay:g&&!ja?.45:0,overwrite:true});G.to(c.$('.lado'),{autoAlpha:g?0:1,duration:ja?0:.3,overwrite:true});
   const corte=n===4||n===5||c.geral;G.to(c.$('.corte'),{autoAlpha:corte?1:0,duration:ja?0:.3,delay:corte&&!ja?1.2:0,overwrite:true})},
  zera(c){c.deita(0,true);c.tg?.kill();c.gr.k=0;c.traca();G.set([c.$('.teste'),c.$('.corte'),c.$('.graf')],{autoAlpha:0});G.set(c.$('.lado'),{autoAlpha:1,y:0})},
  entra(c){c.dica('Arraste para girar',1512,330,{espera:2.2})}
 })
});
