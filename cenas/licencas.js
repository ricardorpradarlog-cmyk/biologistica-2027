/* licencas: habilitada para transportar saúde. Caixa UN 3373 em 3D, em sete etapas: arraste para girar, clique numa peça para abrir. Na sétima, a caixa cai, quica e aguenta o empilhamento.
   Depois vem o embarque aéreo (modelos/aereo.js): despacho no TECA, carregamento do avião e decolagem. Um plano passa ao outro sozinho; as setas também avançam. */
import {cena,G,calmo} from '../motor.js';
import {etapas,CSS} from '../modelos/etapas.js';
const AR=7,MAT=['Material biológico','Vacinas e termolábeis','Bolsas de sangue e hemocomponentes','Embriões, óvulos e sêmen','Medicamentos e hemoderivados','Correlatos'];   // primeira etapa do embarque; materiais na ordem em que sobem
const LISTA=[['Embalagens homologadas','Para categoria A: UN 2814 e UN 2900',394,110],['ANVISA','Autorização de funcionamento para medicamentos e produtos para saúde. Autorização Especial para controlados.',503,174],['ANTT','Registro na Agência Nacional de Transportes Terrestres',677,138],['Vigilância Sanitária','Alvará sanitário de Santa Luzia/MG, válido até 14/07/2027',815,146]];
/* declaração de conteúdo: os campos do modelo da Biologística, preenchidos como exemplo, sem dados de ninguém */
const CX='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M6.500 6.500 17.500 17.500M17.500 6.500 6.500 17.500"/></svg>',CK=(l,k)=>`<span class="cks">${l.map((n,i)=>`<i class="${i===k?'on':''}">${CX}${n}</i>`).join('')}</span>`,DADOS='Nome, endereço e CNPJ ou CPF';
const FOLHA=`<p class="ca"><span class="lg">Logo do remetente</span><span>Exemplo</span></p>${[['Local e data',''],['Remetente',DADOS],['Destinatário',DADOS]].map(([a,b])=>`<p class="ln3 mq"><b>${a}</b><span>${b}</span></p>`).join('')}
   ${[['Descrição do conteúdo','<span>Substância biológica, categoria B, UN 3373</span>'],['Quantidade e tipo de embalagem','<span>1 volume, Instrução de Embalagem 650</span>'],['Tipo de substância e quantidade',CK(['Sangue','Soro','Plasma','Urina','Outros'],0)],['Forma de conservação',CK(['Ambiente','Gelo reciclável','Gelo seco'],1)]].map(([a,b])=>`<div class="sc mq"><b>${a}</b>${b}</div>`).join('')}
   <p class="fa mq">Material para análise, UN 3373<b>MATERIAL PERECÍVEL</b></p><p class="rt"><svg class="as" viewBox="0 0 250 96" aria-hidden="true"><path d="M12 62C24 26 44 6 50 20C54 34 32 74 24 68C18 62 46 42 62 52C72 58 66 72 74 64C82 56 84 44 90 54C95 62 96 70 104 58C111 46 116 42 117 56C118 72 128 68 136 52C146 30 158 14 166 20C172 28 144 72 152 74C160 76 168 48 176 48C184 48 180 68 190 64C202 56 204 46 212 54C220 64 232 66 240 40"/></svg><b>Responsável técnico</b></p>`;
/* a folha sai da bolsa que está na tampa, cresce até dar para ler e um marca-texto passa campo por campo */
function folha(c,on,ja){if(c.lendo===on)return;c.lendo=on;const e=c.$('.folha'),l=c.$$('.folha .mq'),v=c.$$('.folha .on path'),s=c.$('.folha .as path');G.killTweensOf([e,s,...l,...v]);
 const a=c.m?.ancora('bolsa'),fora=a?{x:a.x-1585,y:a.y-510,scale:.24,rotation:-5,rotationX:58}:{x:-300,y:0,scale:.3};
 if(!on){if(ja)G.set(e,{autoAlpha:0});else G.to(e,{...fora,autoAlpha:0,duration:.42,ease:'power2.in'});return}
 if(ja||calmo.matches){G.set(e,{autoAlpha:1,x:0,y:0,scale:1,rotation:1.4,rotationX:0});G.set([...v,s],{drawSVG:'100%'});G.set(l,{'--m':0});return}
 G.timeline().set([...v,s],{drawSVG:'0%'}).fromTo(e,{...fora,transformPerspective:1600,autoAlpha:0},{x:0,y:0,scale:1,rotation:1.4,rotationX:0,duration:.95,ease:'sai'},0).to(e,{autoAlpha:1,duration:.18,ease:'none'},0).fromTo(l,{'--m':0},{'--m':1,duration:.34,stagger:.34,ease:'power1.inOut'},.95).to(l,{'--m':0,duration:.5,stagger:.34,ease:'none'},1.5).to(v,{drawSVG:'100%',duration:.35,stagger:.34,ease:'power2.out'},3.05).to(s,{drawSVG:'100%',duration:1.1,ease:'power1.inOut'},3.75)}

/* o filme só é baixado quando a pessoa chega perto dele */
function filme(c){const fora=c.fora;return c.fp??=import('../modelos/aereo.js').then(async m=>{const f=await m.monta(fora,{teto:window.__cel?.toque?2.6:1.6,aoFim:n=>c.faz(()=>{if(c.ativa&&c.passo===AR+n&&n<2&&!calmo.matches)c.irPasso(AR+n+1)}),aoPegar:(i,k)=>c.mats?.[i]?.classList.add(k===1?'vai':'foi')});if(c.fora!==fora){f.descarta();return null}return c.f=f}).catch(e=>{console.warn('embarque aéreo',e);return null})}
function noAr(c,on,ja){if(c.ar===on)return;c.ar=on;c.fala.classList.toggle('ar',on);c.p3.style.pointerEvents=on?'none':'';const d=ja?0:.35;G.to(c.lados,{autoAlpha:on?0:1,duration:d,overwrite:true});G.to(c.van,{opacidade:on?0:1,duration:d});if(!on)G.to(c.por,{autoAlpha:0,duration:d,overwrite:true})}

cena({id:'licencas',nome:'Embalagens e licenças',passos:9,
 html:`<div class="a marcas"><svg aria-hidden="true"></svg></div>
  <div class="a fala" style="left:72px;top:126px;width:980px" aria-live="polite"><h2 style="font-size:78px"></h2><p style="margin-left:3px;color:var(--LU2)"></p></div>
  ${LISTA.map(([a,b,y,h])=>`<div class="a lado item" style="left:72px;top:${y-6}px;width:640px;height:${h}px"><i></i><h3 class="a" style="left:0;top:16px;width:640px;font-size:34px;color:var(--AM)">${a}</h3><p class="a" style="left:2px;top:60px;width:640px;font-size:27px">${b}</p></div>`).join('')}
  <div class="a folha" role="img" aria-label="Modelo de declaração de conteúdo da Biologística, preenchido como exemplo: remetente, destinatário, descrição do conteúdo, embalagem, tipo de substância, forma de conservação e responsável técnico">${FOLHA}</div>
  <button class="a bt soltar" type="button" style="right:72px;top:850px;min-height:64px">Soltar de novo</button>
  <ul class="a porao" aria-label="Materiais que a Biologística transporta">${MAT.map(m=>`<li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.500 10.500 16 17 8.500"/></svg>${m}</li>`).join('')}</ul>
  <nav class="a etapas" style="left:72px;top:54px;width:1776px;height:52px" aria-label="Etapas do modelo"></nav>`,
 css:CSS+`.palco3d{--foco3d:1171px}.fala p{font-size:30px;width:640px;margin-top:20px}.fala.etapa p{font-size:28px;width:720px;margin-top:20px;text-wrap:pretty}.fala.etapa.longa p{font-size:26px;width:850px}.fala.etapa.ar p{font-size:28px;width:560px;margin-top:22px}
  .porao{visibility:hidden;left:72px;top:478px;width:600px;margin:0;padding:0;list-style:none;font-size:27px;letter-spacing:-.008em;pointer-events:none}.porao li{display:flex;align-items:center;gap:16px;height:54px;color:var(--AP);transition:color .3s}.porao svg{flex:none;width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.porao path{stroke-width:2.6;opacity:0;transition:opacity .3s}.porao .vai{color:var(--AM);font-weight:650}.porao .foi{color:var(--LU);font-weight:400}.porao .foi path{opacity:1;stroke:var(--AM)}
  .etapas button{padding:0 10px}
  .soltar,.folha{visibility:hidden}.folha{left:1320px;top:140px;width:528px;height:764px;padding:22px 26px;border-radius:4px;background:linear-gradient(158deg,#FFFEFB,#F9F3E7);color:var(--NO);font-size:22px;line-height:1.28;box-shadow:0 34px 70px rgba(10,0,3,.55);pointer-events:none!important}
  .folha .mq{background:linear-gradient(rgba(242,166,74,.42),rgba(242,166,74,.42)) no-repeat 0 0/calc(var(--m,0)*100%) 100%}
  .ca{display:flex;align-items:center;justify-content:space-between;color:var(--CZ);margin-bottom:12px!important}.lg{padding:11px 20px;border:2px dashed rgba(46,7,17,.32);border-radius:6px}
  .ln3{display:flex;height:46px;align-items:center;border:1.5px solid rgba(46,7,17,.5);margin-top:-1.5px!important;white-space:nowrap;font-size:21px}.ln3 b{width:148px;height:100%;padding:9px 0 0 9px;border-right:1.5px solid rgba(46,7,17,.5);font-weight:600;flex:none}.ln3 span{padding-left:10px;color:var(--CZ);font-size:20px;letter-spacing:-.01em}
  .sc{margin-top:9px;padding:4px 8px 6px;border-radius:3px}.sc>b{display:block;font-size:24px;font-weight:660}.sc>span{color:var(--CZ);white-space:nowrap}
  .cks{display:flex;flex-wrap:wrap;gap:5px 9px;margin-top:4px;font-size:20px;letter-spacing:-.01em}.cks i{display:flex;align-items:center;gap:6px;font-style:normal}.cks svg{width:20px;height:20px;fill:none;stroke:var(--NO);stroke-width:2;stroke-linecap:round}.cks path{stroke:var(--VM);stroke-width:4;visibility:hidden}.cks .on{color:var(--NO);font-weight:600}.cks .on path{visibility:inherit}
  .fa{margin-top:12px!important;padding:8px 0;border:solid var(--NO);border-width:3px 0;text-align:center}.fa b{display:block;font-size:25px;font-weight:700}
  .rt{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:23px}.rt b{font-weight:640}.as{display:block;width:176px;height:58px;margin:0 auto -6px;fill:none;stroke:#23303f;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
  .item i{position:absolute;left:0;top:0;width:640px;height:2px;background:rgba(255,241,210,.22)}.etapas button{margin:0 -10px}`,
 ...etapas({
  importa:()=>import('../modelos/caixa.js'),alt:'Caixa UN 3373 em 3D, de dentro para fora: tubo com tampa, embalagem secundária com manta absorvente, isopor com insumo refrigerante e caixa de papelão. Arraste para girar.',
  titulo:'Habilitada<br>para transportar saúde.',frase:'Embalagem em três camadas, equipe treinada e autorização para cada etapa.',
  passos:[{nome:'Fechada',m:[['Losango UN 3373','substância biológica, categoria B','losango'],['Papelão ondulado','caixa de 17 litros','papelao']]},
   {nome:'Isopor',h:'Isopor<br>em volta.',p:'A caixa de isopor, com tampa, isola o material do calor de fora.',m:[['Isopor com tampa','isola do calor de fora','isopor'],['Papelão ondulado','protege do lado de fora','papelao']]},
   {nome:'Insumo refrigerante',h:'Frio na<br>medida.',p:'Refrigerado: 48 horas. Congelado: 24 a 36 horas, conforme a qualidade do gelo seco e o acondicionamento.',sob:{w:390,y:916,linha:1},m:[['Gelo reciclável','10 placas','reciclavel'],['Gelo seco','13 kg','seco']]},
   {nome:'Embalagem secundária',h:'Vazou?<br>Não passa daqui.',p:'O bag contém o vazamento e a manta absorve. No congelado, pode levar rack.',sob:{w:470,y:826},m:[['Refrigerado','specimen bag com manta absorvente, até dois por caixa','reciclavel'],['Congelado','specimen bag com manta e, em alguns casos, rack para criotubos','seco']]},
   {nome:'Tubos',h:'500 refrigerados,<br>250 congelados.',p:'Tubos por caixa de 17 litros. No congelado, em rack quando for o caso.',sob:{w:470,y:826},m:[['Tubos com tampa','até 5 ml, até 500 por caixa','reciclavel'],['Criotubos','até 250 por caixa; rack de 50 posições quando for o caso','seco']]},
   {nome:'Declaração',h:'Declaração<br>de conteúdo.',p:'Documento exigido pelas companhias aéreas para o envio do material. Nosso modelo já vem pronto para o remetente preencher.',m:[]},
   {nome:'Pronto para envio',h:'Pronto para<br>envio.',p:'Passou nos ensaios de queda, pressão interna e empilhamento por 24 horas. Laudo 092/24/B, da Concepta, válido até 19/07/2027.',m:[['Empilhamento','24 horas, conforme','pilha'],['Queda','conforme','queda'],['Pressão interna','conforme',''],['Laudo 092/24/B','Concepta, válido até 19/07/2027','']]},
   {nome:'Despacho',h:'Despachado<br>no TECA.',p:'Nosso colaborador leva a caixa e a declaração ao TECA (Terminal de Cargas) da companhia aérea e faz o despacho.',m:[]},
   {nome:'Carregamento',h:'Do carrinho<br>para o avião.',p:'Cada material segue na embalagem certa até o porão da aeronave.',m:[]},
   {nome:'Decolagem',h:'Decolou.',p:'O material segue viagem e você acompanha cada etapa pelo Radar.',m:[]}],ultima:6,
  geral:{p:3,m:[['Embalagem secundária','contém um vazamento','zip'],['Tubo com tampa','guarda a amostra','tubo'],['Isopor e insumo refrigerante','seguram a temperatura','isopor'],['Caixa UN 3373','protege e identifica','losango']]},
  larg:{etapa:340,geral:412},lim:n=>n===6?828:914,escurece:[2,3,4],
  espera:'<img src="modelos/caixa.webp" alt="" style="left:0;top:0;width:1920px;height:1080px">',
  reserva:'<img src="img/cx3d.webp" alt="Caixa UN 3373 aberta em partes, de dentro para fora: tubo com tampa, embalagem secundária com manta absorvente, isopor com insumo refrigerante e caixa de papelão" style="left:0;top:0;width:1920px;height:1080px;clip-path:inset(0 0 130px 0);-webkit-mask-image:linear-gradient(90deg,transparent 800px,#000 900px);mask-image:linear-gradient(90deg,transparent 800px,#000 900px)">',
  monta(c){c.lados=c.$$('.lado');c.por=c.$('.porao');c.mats=[...c.por.children];c.sol=c.$('.soltar');c.on(c.sol,'click',()=>{c.usou();G.to(c.sol,{autoAlpha:0,duration:.15,overwrite:true});c.solVis=false;c.m?.repete()})},
  texto(c,n){c.fala.classList.toggle('longa',n===2||(n>4&&n<AR))},dicaSome:true,
  toque(c,s,escolhe){c.n===5?0:c.n===6?c.m.repete():escolhe(s===c.n&&!c.geral?s+1:s)},
  repete(c,n){if(n===6)c.m?.repete()},
  muda(c,n,ja){c.solVis=false;G.to(c.sol,{autoAlpha:0,duration:.12,overwrite:true});if(ja||n!==5||c.geral)folha(c,ja&&n===5&&!c.geral,ja);
   if(n>4&&!c.geral)filme(c);noAr(c,n>=AR&&!c.geral,ja);if(n>=AR){if(n===AR+1)c.mats.forEach(e=>{e.classList.remove('vai');e.classList.toggle('foi',calmo.matches)});G.to(c.por,{autoAlpha:n===AR+1?1:0,duration:ja?0:.4,delay:n===AR+1&&!ja?.35:0,overwrite:true});filme(c).then(f=>{if(f&&c.viva&&c.n===n)c.faz(()=>f.ir(n-AR,ja&&!calmo.matches?true:ja))})}else c.f?.fora(ja)},
  zera(c){c.f?.fora(true);c.ar=null;noAr(c,false,true);G.set(c.por,{autoAlpha:0});c.solVis=false;G.set(c.sol,{autoAlpha:0});c.lendo=null;folha(c,false,true)},
  mede(c){c.f?.mede()},
  fim(c){c.f?.fora(true);c.fala.classList.remove('ar')},
  quadro(c,t,dt){if(c.ar&&c.ativa&&!window.motor.transicao&&c.van.opacidade>0)c.van.opacidade=Math.max(0,c.van.opacidade-dt*4);c.f?.quadro(t,dt,!!window.motor.pula);if(c.n===5&&!c.geral&&!c.lendo&&c.m.lendo)c.faz(()=>folha(c,true));const v=c.n===6&&c.m.empilhou;if(v!==c.solVis){c.solVis=v;c.faz(()=>{G.to(c.sol,{autoAlpha:v?1:0,duration:v?.4:.15,overwrite:true})})}},
  entra(c){if(c.passo<5)c.dica('Arraste para girar',1028,300,{espera:2.2})}
 }),
 solta(c){c.f?.descarta();c.f=null}
});
