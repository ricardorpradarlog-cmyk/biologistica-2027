/* inicio.js: ordem das telas e carregamento. Uma tela com defeito não derruba as outras. */
import {comeca} from './motor.js';
export const ORDEM=['capa','numeros','evolucao','operacoes','unidades','desafio','menu','hospitais','cme','laboratorios','hemocentros','reproducao','pesquisa','radar','lacre','temperatura','respostas','licencas','atestados','comecamos','validacao','documentos','diretrizes','contato'];
const barra=document.querySelector('#barra'),img=s=>{const i=new Image();i.src='img/'+s+'.webp';return i.decode().catch(()=>0)};
let feitos=0;const lista=[document.fonts.load('640 60px Mona','Ãç'),document.fonts.load('400 30px Mona','Ãç'),...['van-corpo','van-corpo-p','van-pneu-t','van-pneu-f','van-aro','van-aro-r','noite','logo_branco'].map(img),...ORDEM.map(id=>import(`./cenas/${id}.js`).catch(e=>console.error('cena',id,e))),import('./mapa.js').catch(e=>console.error('mapa',e))];
for(const p of lista)Promise.resolve(p).finally(()=>{barra.setAttribute('stroke-dashoffset',100-100*++feitos/lista.length)});
await Promise.all(lista);
/* celular: painel com letra grande para o aparelho em pé */
if(window.__cel?.toque)await import('./cel.js').catch(e=>{console.error('celular',e);window.__cel.sem=true;dispatchEvent(new Event('resize'))});
comeca(ORDEM);
const c=document.querySelector('#carga');c.classList.add('foi');setTimeout(()=>c.remove(),600);
const v=document.querySelector('#vire'),foi=()=>{v.classList.add('foi');setTimeout(()=>v.remove(),600)};setTimeout(foi,2400);addEventListener('pointerdown',foi,{once:true});
window.motor.pronto=true;
import('./som.js').catch(e=>console.error('som',e));
