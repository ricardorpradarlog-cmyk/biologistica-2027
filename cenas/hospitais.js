/* hospitais: a van encosta na porta do hospital. O horário é a promessa. */
import {cena,G,medida,calmo,Van} from '../motor.js';
const PARA=1300,CHAO=646,W=500;
cena({id:'hospitais',nome:'Hospitais',
 html:`<img class="a porta" src="img/rua-hospital.webp" alt="Entrada de um hospital iluminada" style="left:820px;top:170px;width:1100px;height:433px">
  <div class="a via" style="left:0;top:0;width:1920px;height:1080px"><i class="chao"></i></div>
  <h2 class="a" style="left:72px;top:96px;width:1060px;font-size:112px">O horário<br>não pode falhar.</h2>
  <p class="a ap" style="left:76px;top:356px;width:790px;font-size:34px">Transporte entre unidades, laboratório, banco de sangue e CME (Central de Material e Esterilização).</p>
  <p class="a ap" style="left:76px;top:540px;width:720px;font-size:30px;color:var(--LU2)"><b style="color:var(--LU)">O atraso do material segura exame, cirurgia e alta.</b> Frota e equipe dedicadas à rotina do hospital.</p>
  <div class="a clientes" style="left:72px;top:724px;width:1776px;height:198px"><p style="font-size:26px;font-weight:600;color:var(--LU2)">Alguns clientes que atendemos</p>
   <div class="a painel" style="left:0;top:48px;width:1776px;height:150px">
    <img class="a" src="img/h0.webp" alt="Logo Rede D'Or São Luiz" style="left:92px;top:30px;width:146px;height:89px">
    <img class="a" src="img/h1.webp" alt="Logo Athena Saúde" style="left:344px;top:46px;width:220px;height:59px">
    <img class="a" src="img/h2.webp" alt="Logo Santa Marcelina Saúde" style="left:676px;top:26px;width:134px;height:97px">
    <img class="a" src="img/h3.webp" alt="Logo A.C.Camargo Cancer Center" style="left:975px;top:26px;width:115px;height:99px">
    <img class="a" src="img/h4b.webp" alt="Logo Biocor Instituto" style="left:1255px;top:16px;width:131px;height:118px">
    <img class="a" src="img/h5.webp" alt="Logo DF Star, Rede D'Or" style="left:1525px;top:38px;width:172px;height:75px"></div></div>`,
 css:`.porta,.via{pointer-events:none}.ln-mask+.ln-mask{margin-top:-.34em}
  .chao{position:absolute;left:860px;top:${CHAO}px;width:1060px;height:3px;background:linear-gradient(90deg,rgba(255,241,210,0),rgba(255,241,210,.3) 22%,rgba(255,241,210,.3) 82%,rgba(255,241,210,0))}
  .painel{background:var(--LU);border-radius:8px}.painel img{object-fit:contain}`,
 monta(c){c.fiat=new Van(c.$('.via'),{w:W,x:-500,y:CHAO});c.p={x:-500}},
 entra(c,{dir}){c.p.x=calmo.matches?PARA:dir<0?2400:-500;c.fiat.poe({x:c.p.x});
  return G.timeline().add(c.titulo('h2'),0).from(c.$('.porta'),{autoAlpha:0,y:24,duration:.9},.1).add(c.chega('.ap',{y:26,passo:.11}),.16).add(c.chega('.clientes',{y:34,dur:.85}),.34).to(c.p,{x:PARA,duration:calmo.matches?.01:2.4,ease:'freia'},.2)},
 quadro(c,t,dt){c.fiat.x=c.p.x;c.fiat.quadro(dt)}
});
