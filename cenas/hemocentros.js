/* hemocentros: a capa é a bolsa que balança (arraste e solte: pêndulo com massa, o líquido procura o nível e a luz de trás bate junto com o bioritmo da linha).
   Depois vêm as etapas em 3D (modelos/sangue.js): doação, sorologia, fracionamento e o acondicionamento de cada componente.
   O transporte das amostras e a entrega são percursos da Fiorino (modelos/rota.js).
   Faixas de temperatura, testes e documento de envio: Portaria GM/MS 11.685/2026. Cargas das caixas: qualificações térmicas da Biologística. */
import {cena,G,medida,lim,calmo} from '../motor.js';
import {Foto} from '../foto.js';
import {etapas,CSS} from '../modelos/etapas.js';
import {Rota,CSS_ROTA} from '../modelos/rota.js';
const PX=1287,PY=76,PROF=.62;                       // ponto de giro na foto (px) e profundidade da bolsa
const NX=.6701,NY=240,MEIA=186.5;                   // superfície do sangue: centro (0 a 1), altura e meia largura (px)
/* três faixas empilhadas [altura, alcance, peso]: a linha do sangue inclina reta e a solda da bolsa não entorta */
const FAIXAS=[[203.5,31.5,.449],[270.8,66.1,1.011],[167,22,-.131]];
const W0=2.7,ATR=.62,MAX=.15,SOBRA=.055;            // pêndulo: velocidade própria (rad/s), atrito, ângulo livre e folga elástica
const WL=8,AL=.2,EMP=1.15;                          // líquido: velocidade própria, amortecimento e quanto a arrancada empurra
const toque=(x,a,b)=>Math.exp(-(((x-a)/b)**2)),elastico=x=>{const m=Math.abs(x);return m<=MAX?x:Math.sign(x)*(MAX+SOBRA*(1-Math.exp(-(m-MAX)/SOBRA)))};
const TESTES=['HIV 1 e 2','Hepatite B','Hepatite C','Sífilis','Doença de Chagas','HTLV I e II','Malária'];
const ENVIO=['Serviço que envia e contato','Serviço de destino e contato','Componentes e número de cada bolsa','Condições de conservação','Data e hora da retirada','Responsável pelo transporte'];
const LOGOS=`<div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/l1b.webp" alt="Logo Fundação Hemominas" style="left:84px;top:18px;width:162px;height:114px">
    <img class="a" src="img/l2.webp" alt="Logo Grupo Pulsa" style="left:370px;top:36px;width:169px;height:77px">
    <img class="a" src="img/l3.webp" alt="Logo Hemope" style="left:647px;top:41px;width:193px;height:68px">
    <img class="a" src="img/l4.webp" alt="Logo Hemoba" style="left:943px;top:38px;width:179px;height:73px">
    <img class="a" src="img/l5.webp" alt="Logo Grupo GSH, especialista em hemoterapia" style="left:1230px;top:40px;width:185px;height:70px">
    <img class="a" src="img/l6.webp" alt="Logo EMSERH, Empresa Maranhense de Serviços Hospitalares" style="left:1508px;top:44px;width:207px;height:63px"></div></div>`;
/* os dois papéis: a triagem do doador (sorologia) e o documento que segue com as bolsas (entrega) */
function papel(c,q,on,ja){const e=c.$('.'+q),l=e.querySelectorAll('li');G.killTweensOf([e,...l]);
 if(!on){G.to(e,{autoAlpha:0,x:60,duration:ja?0:.3,overwrite:true});return}
 if(ja||calmo.matches){G.set(e,{autoAlpha:1,x:0});G.set(l,{autoAlpha:1,x:0});return}
 G.timeline().fromTo(e,{autoAlpha:0,x:90},{autoAlpha:1,x:0,duration:.7,ease:'sai'},.5).fromTo(l,{autoAlpha:0,x:24},{autoAlpha:1,x:0,duration:.35,stagger:.22,ease:'sai'},.95)}
function capa(c,on,ja){const d=ja||calmo.matches?0:.45;G.to(c.p3,{autoAlpha:on?0:1,duration:d,overwrite:true});G.to(c.$$('.so0'),{autoAlpha:on?1:0,duration:d,overwrite:true});c.hit.style.pointerEvents=on?'':'none'}
/* a bolsa da capa */
function pendulo(c,t,dt){const b=c.b,u=c.f.u,parado=calmo.matches,n=Math.max(1,Math.ceil(dt*180)),h=dt/n;let vAnt=b.v;
  if(b.mao){const a=b.alvo,v=(a-b.a)/dt;b.a=a;b.v+=(v-b.v)*Math.min(1,dt*30)}
  else{const vento=parado?0:.055*Math.sin(t*.83)+.04*Math.sin(t*1.71+2),at=parado?13:ATR,w2=parado?42:W0*W0;for(let i=0;i<n;i++){b.v+=(-w2*Math.sin(b.a)-at*b.v+vento)*h;b.a+=b.v*h}}
  /* o nível: fica na horizontal e só escapa quando a bolsa arranca ou freia */
  const ac=lim((b.v-vAnt)/dt,-34,34);for(let i=0;i<n;i++){b.ev+=(-WL*WL*b.e-2*AL*WL*b.ev+EMP*ac)*h;b.e+=b.ev*h}
  const quer=parado?0:lim(Math.abs(b.ev)*.011+Math.abs(b.v)*.004,0,.0075);b.on+=(quer-b.on)*(1-Math.exp(-dt*(quer>b.on?9:1.15)));
  /* a luz de trás: dois toques no mesmo compasso da linha do rodapé */
  b.ja+=dt;b.luz*=Math.exp(-dt*.3);const k=(t%2.3)/2.3,bate=parado?0:toque(k,.62,.045)+.6*toque(k,.74,.05),agora=parado?0:toque(b.ja,.12,.09)+.6*toque(b.ja,.42,.1);
  u.luz[2]=.1+(b.mao?.25:0)+bate*(.2+.95*b.luz)+agora*1.1*b.luz;
  u.balA=b.a;const T=lim(Math.tan(b.a+lim(b.e,-.12,.12)),-.225,.225)*MEIA/1080;for(let i=0;i<3;i++)u.liq[i].tilt=T*FAIXAS[i][2];u.liq[3].onda=b.on;c.hit.style.transform=`rotate(${b.a.toFixed(4)}rad)`}

const E=etapas({
  importa:()=>import('../modelos/sangue.js'),alt:'O caminho do sangue doado em 3D: coleta, amostras para sorologia, separação em componentes, a embalagem de cada um e a entrega. Arraste para girar.',
  semGeral:true,titulo:'A doação<br>não se repete.',frase:'Sangue, hemocomponentes e hemoderivados, cada um na sua faixa de temperatura.',
  passos:[{nome:'Visão geral',m:[]},
   {nome:'Doação',h:'Uma doação:<br>bolsa e tubos.',p:'Na coleta saem a bolsa de sangue total e as amostras do mesmo doador, com a mesma identificação.',m:[['Sangue total','a 22 °C se for gerar plaquetas, ou de 1 a 10 °C; até 18 horas até o processamento','d1'],['Amostras','tubos que seguem para os exames','d2']]},
   {nome:'Sorologia',h:'Antes de tudo,<br>os exames.',p:'As amostras vão ao laboratório. O sangue só chega ao paciente com resultado não reagente.',sob:{w:290,y:768},m:[['Amostras','identificadas com o número da bolsa','s1'],['UN 3373','embalagem tripla em caixa térmica, na temperatura do exame','s2']]},
   {nome:'Transporte',h:'Da coleta<br>ao laboratório.',p:'As amostras seguem identificadas, em embalagem tripla dentro da caixa térmica. O resultado libera a bolsa.',m:[]},
   {nome:'Separação',h:'Uma doação,<br>vários destinos.',p:'A centrífuga separa o sangue. O plasma também dá origem ao crioprecipitado e aos hemoderivados.',sob:{w:300,y:802},m:[['Hemácias','concentrado de hemácias (CH): repõe os glóbulos vermelhos','f1'],['Plaquetas','concentrado de plaquetas: ajuda a estancar sangramentos','f2'],['Plasma','fresco congelado e crioprecipitado: fatores de coagulação','f3']]},
   {nome:'Hemácias',h:'Hemácias:<br>1 a 10 °C.',p:'Gelo no fundo, separador, bolsas, outro separador e mais gelo por cima. A caixa é fechada e lacrada.',m:[['Gelo reciclável','placas de 1000 ml, no fundo e por cima das bolsas','h1'],['Separadores','placas vazadas entre o gelo e as bolsas','h2'],['Bolsas','de 1 a 10 por caixa','h3'],['Registrador','temperatura lida a cada 10 minutos na qualificação','h5'],['Caixa térmica','28,3 litros, identificada na tampa','h4']]},
   {nome:'Plaquetas',h:'Plaquetas:<br>20 a 24 °C.',p:'Não vão no frio. A caixa isola do calor de fora, e as bolsas são agitadas antes do uso.',m:[['Caixa térmica','segura a temperatura ambiente controlada','p3'],['Bolsas','em saco transparente lacrado','p1'],['Sem gelo','as plaquetas seguem sem elemento refrigerante','p2']]},
   {nome:'Plasma',h:'Plasma e crio:<br>congelados.',p:'Caixa de 45 litros com gelo seco embaixo e em cima das bolsas, separado por mantas.',m:[['Gelo seco','20 kg: 10 embaixo e 10 em cima','c1'],['Bolsas congeladas','a -20 °C ou menos','c2'],['Caixa de 45 litros','identificada com classe 9, UN 1845; até 24 horas','c3']]},
   {nome:'Entrega',h:'Até o hemonúcleo<br>e o hospital.',p:'Cada envio segue com documento, conferência visual na saída e na chegada e equipe orientada.',m:[]}],
  larg:{etapa:340,geral:340},lim:()=>890,escurece:[2,4,5,7],espera:'',reserva:'',
  muda(c,n,ja){capa(c,!n,ja);papel(c,'triagem',n===2,ja);papel(c,'envio',n===8,ja);c.rota.mostra(n===3?'lab':n===8?'entrega':null,ja)},
  repete(c,n){if(n===3||n===8)c.rota.repete()},
  zera(c){capa(c,true,true);papel(c,'triagem',false,true);papel(c,'envio',false,true);c.rota.mostra(null,true)}
});

cena({id:'hemocentros',nome:'Bancos de sangue e hemocentros',passos:8,
 fundo:`<div class="veu"></div><div class="base"></div><button class="bolsa" type="button" aria-label="Balançar a bolsa de sangue"></button>`,
 html:`<div class="a marcas"><svg aria-hidden="true"></svg></div>
  <div class="a fala" style="left:72px;top:150px;width:1060px" aria-live="polite"><h2 style="font-size:112px"></h2><p style="margin-left:4px"></p></div>
  <div class="a so0" style="left:0;top:0;width:0;height:0"><p class="a cond" style="left:76px;top:578px;width:780px;font-size:30px;color:var(--LU2)"><b>Condição definida por volume.</b> O que sai da faixa vira ocorrência para a Qualidade.</p></div>
  <div class="a rota3" aria-hidden="true"></div>
  <div class="a papel triagem" style="left:1400px;top:150px;width:448px"><h3>Triagem do doador</h3><small>Exames obrigatórios a cada doação. Exemplo.</small><ul>${TESTES.map(t=>`<li><span>${t}</span><b>não reagente</b></li>`).join('')}</ul><small>Portaria GM/MS 11.685/2026</small></div>
  <div class="a papel envio" style="left:1400px;top:140px;width:448px"><h3>Documento de envio</h3><small>O que acompanha cada remessa.</small><ul>${ENVIO.map(t=>`<li><span>${t}</span></li>`).join('')}</ul><small>Portaria GM/MS 11.685/2026</small></div>
  <div class="a so0 logos" style="left:0;top:0;width:0;height:0">${LOGOS}</div>
  <nav class="a etapas" style="left:72px;top:54px;width:1080px;height:52px" aria-label="Etapas do sangue doado"></nav>`,
 css:CSS+CSS_ROTA+`.palco3d{--foco3d:1160px}.veu,.base{position:absolute;pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
  .veu{left:0;top:0;width:1200px;height:1080px;background:linear-gradient(90deg,rgba(46,7,17,.82),rgba(46,7,17,0))}
  .base{left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg,rgba(46,7,17,0),rgba(46,7,17,.92) 60%)}
  .bolsa{position:absolute;left:1062px;top:60px;width:450px;height:706px;transform-origin:${PX-1062}px ${PY-60}px}
  .fala p{font-size:34px;width:790px;margin-top:22px}.fala.etapa h2{font-size:78px!important}.fala.etapa p{font-size:28px;width:700px;margin-top:20px;color:var(--LU2);text-wrap:pretty}
  .logos,.logos .clientes{pointer-events:none!important}.painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}
  .papel{visibility:hidden;padding:26px 28px 22px;border-radius:6px;background:linear-gradient(158deg,#FFFEFB,#F9F3E7);color:var(--NO);box-shadow:0 34px 70px rgba(10,0,3,.55);pointer-events:none!important}
  .papel h3{font-size:36px;line-height:1.15}.papel small{display:block;font-size:19px;color:var(--CZ);margin-top:6px}.papel ul{list-style:none;margin:16px 0 12px;padding:0}
  .papel li{display:flex;justify-content:space-between;align-items:center;gap:14px;min-height:62px;border-top:1.5px solid rgba(46,7,17,.18);font-size:25px;line-height:1.25}.papel li b{font-size:21px;color:#1d7a46;white-space:nowrap}
  .envio{padding:20px 28px 10px}.envio ul{margin:10px 0 8px}.envio li{min-height:47px;font-size:22px}
  .etapas button{padding:0 4px;font-size:22px}`,
 ...E,
 monta(c){
  c.rota=Rota(c.$('.rota3'));
  c.f=new Foto(c,{img:'img/sangue.webp',alt:'Bolsa de sangue iluminada sobre as nuvens',forca:30,foco:.35,agua:[.86,.0014,60,.6],bal:[PX/1920,PY/1080,.34,.70],liq:[...FAIXAS,[NY,52,0]].map(([y,s])=>({x:NX,y:y/1080,w:MEIA/1920,s:s/1080,tilt:0,onda:0})),luz:[NX,.425,0,.40],luzC:[1,.72,.42]});
  /* a: ângulo da bolsa; v: velocidade; e: quanto o nível foge da horizontal; on: marola; luz: força da batida; ja: tempo desde o gesto */
  c.b={};c.hit=c.$('.bolsa');c.oy=70;
  const pino=()=>{const p=c.f.naTela(PX,PY,PROF),k=medida.cobre;return{x:960+(p.x-960)*k,y:c.oy+(p.y-c.oy)*k}},ang=d=>{const p=pino();return Math.atan2(p.x-d.x,Math.max(60,d.y-p.y))};
  c.arrasta(c.hit,{eixo:'xy',inicio(d){const b=c.b;b.mao=true;b.pega=ang(d)-b.a;b.alvo=b.a},move(d){c.b.alvo=elastico(ang(d)-c.b.pega)},
   solta(d){const b=c.b,p=pino(),x=d.x-p.x,y=Math.max(60,d.y-p.y),r=Math.max(170,Math.hypot(x,y));b.mao=false;b.foi=d.andou>=6;if(!b.foi)return;
    const fim=Math.sqrt(Math.max(0,(MAX+SOBRA)**2-b.a*b.a))*W0;b.v=lim(((d.vy||0)*x-(d.vx||0)*y)/(r*r),-fim,fim);b.luz=Math.max(b.luz,lim(.35+Math.hypot(b.a,b.v/W0)*4.6,0,1));b.ja=0}});
  /* toque curto ou teclado: um empurrão para o lado oposto ao do toque */
  c.on(c.hit,'click',e=>{const b=c.b;if(b.foi){b.foi=false;return}const lado=e.detail&&e.clientX?Math.sign(e.clientX-medida.ox-pino().x*medida.s)||1:(b.a>0?-1:1);b.v=lim(b.v+lado*.42,-.5,.5);b.luz=1;b.ja=0;c.usou()});
 E.monta(c)},
 /* em tela larga a foto cresce a partir do alto, e a bolsa não perde a alça; em tela alta cresce do centro, para cobrir tudo */
 mede(c){c.oy=medida.sy>1?540:70;c.fundo.style.transformOrigin=`50% ${c.oy}px`;E.mede(c)},
 entra(c,o){const{dir}=o;Object.assign(c.b,{a:-.05*dir,v:.5*dir,e:0,ev:0,on:0,luz:.75,ja:9,mao:false,foi:false,alvo:0});if(calmo.matches)Object.assign(c.b,{a:0,v:0});
  const tl=E.entra(c,o),cheia=medida.cobre>1.1;if(!o.passo)c.dica('Arraste a bolsa',cheia?566:1592,cheia?648:392,{espera:2.2});
  return tl.add(c.chega('.cond',{y:26}),.24).add(c.chega('.clientes',{y:34,dur:.85}),.34)},
 quadro(c,t,dt){if(!c.n)pendulo(c,t,dt);c.rota.quadro(dt);E.quadro(c,t,dt)},
 fim(c){c.rota?.limpa?.();E.fim(c)},
 /* só desfaz de vez quando a tela sai da memória */
 solta(c){c.rota?.mata();c.rota=null}
});
