/* publico.js: tipo de cliente. As telas de setor mudam conforme o público; o resto é comum a todos.
   ?cliente=xxx  link enviado ao cliente: só o setor dele, sem opção de trocar.
   ?publico=xxx  escolhido na tela inicial: dá para trocar pela capa.
   sem nada     a apresentação pergunta antes de começar. */
export const ORDEM=['capa','numeros','evolucao','operacoes','unidades','desafio','menu','hospitais','cme','laboratorios','hemocentros','reproducao','medicamentos','pesquisa','radar','lacre','temperatura','respostas','licencas','atestados','comecamos','validacao','documentos','diretrizes','contato'];
const SETORES=['hospitais','cme','laboratorios','hemocentros','reproducao','medicamentos','pesquisa'];
export const PUBLICOS={
  hemocentros:{img:'k_sangue',nome:'Bancos de sangue e hemocentros',resumo:'Sorologia e hemocomponentes',telas:['hemocentros']},
  hospitais:{img:'k_hosp',nome:'Hospitais',resumo:'Material esterilizado e análises clínicas',telas:['hospitais','cme','laboratorios']},
  laboratorios:{img:'k_tubos',nome:'Laboratórios de análises clínicas',resumo:'Da coleta à área técnica',telas:['laboratorios']},
  reproducao:{img:'k_embriao2',nome:'Reprodução humana',resumo:'Embriões, óvulos e sêmen',telas:['reproducao']},
  medicamentos:{img:'k_medic',nome:'Farmacêuticas e medicamentos',resumo:'Medicamentos, vacinas e pesquisa clínica',telas:['medicamentos','pesquisa']},
  completa:{img:'van-lado',nome:'Apresentação completa',resumo:'Todos os setores',telas:SETORES}};
export const publico={id:'completa',travado:false,...PUBLICOS.completa};
export const mostra=id=>!SETORES.includes(id)||publico.telas.includes(id);
/* posição de cada tela em img/mini.webp (6 por linha): tela nova entra no fim */
const MINIS=[...ORDEM.filter(id=>id!=='medicamentos'),'medicamentos'];
export const mini=id=>MINIS.indexOf(id);
const poe=(id,travado)=>{Object.assign(publico,PUBLICOS[id],{id,travado});document.documentElement.dataset.publico=id};
/* volta à pergunta inicial */
export const trocaPublico=()=>{location.href=location.href.split(/[?#]/)[0]};
export function define(antes){const q=new URLSearchParams(location.search),c=q.get('cliente'),p=q.get('publico');
  if(Object.hasOwn(PUBLICOS,c||'')){poe(c,true);return Promise.resolve()}
  if(Object.hasOwn(PUBLICOS,p||'')){poe(p,false);return Promise.resolve()}
  antes?.();
  return new Promise(pronto=>{
    const estilo=document.createElement('style');estilo.textContent=CSS;document.head.append(estilo);
    const e=document.createElement('div');e.id='publico';e.setAttribute('role','dialog');e.setAttribute('aria-labelledby','publico-t');
    e.innerHTML=`<div><h2 id="publico-t">Para quem é esta apresentação?</h2><p>Cada tipo de cliente vê o próprio setor, mais o que é comum a todos.</p><nav>${Object.entries(PUBLICOS).map(([k,v])=>`<button type="button" data-k="${k}"><img src="img/${v.img}.webp" alt=""><span><b>${v.nome}</b><span>${v.resumo}</span></span></button>`).join('')}</nav></div>`;
    e.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;poe(b.dataset.k,false);
      try{history.replaceState(null,'','?publico='+b.dataset.k+location.hash)}catch(x){}
      e.remove();estilo.remove();pronto()});
    document.body.append(e);e.querySelector('button').focus({preventScroll:true})})}
const CSS=`#publico{position:fixed;inset:0;z-index:60;display:flex;overflow:auto;padding:24px;background:radial-gradient(ellipse at 50% 30%,#4A1120,#24050D 75%);color:#FFF1D2;font-family:Mona,system-ui,sans-serif}
#publico>div{margin:auto;width:min(1100px,100%)}
#publico h2{margin:0 0 8px;font-size:clamp(26px,3.6vw,52px);line-height:1.1}
#publico p{margin:0 0 18px;font-size:clamp(15px,1.4vw,20px);opacity:.75}
#publico nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px}
#publico button{display:flex;flex-direction:column;overflow:hidden;padding:0;text-align:left;border:2px solid rgba(255,241,210,.18);border-radius:10px;background:rgba(255,241,210,.06);color:inherit;font:inherit;cursor:pointer}
#publico button img{display:block;width:100%;height:clamp(96px,19vh,190px);object-fit:cover;object-position:50% 36%;background:#3A0D18}
#publico button[data-k=completa] img{object-fit:contain;padding:10px 0}
#publico button>span{display:block;padding:12px 18px 14px}
#publico button b{display:block;font-size:clamp(17px,1.5vw,23px);color:#F2A64A}
#publico button span span{display:block;margin-top:4px;font-size:clamp(14px,1.1vw,17px);opacity:.8}
#publico button:hover,#publico button:focus-visible{border-color:#F2A64A;outline:none;background:rgba(242,166,74,.12)}
@media(max-width:640px){#publico button{flex-direction:row;min-height:104px}#publico button img{flex:none;width:38%;height:auto;object-position:66% 36%}#publico button[data-k=reproducao] img{object-position:55% 40%}#publico button[data-k=completa] img{padding:0 6px}#publico button>span{align-self:center;padding:10px 14px}}
html.deitado #publico{position:absolute}`;
