/* publico.js: tipo de cliente. As telas de setor mudam conforme o público; o resto é comum a todos.
   ?cliente=xxx  link enviado ao cliente: só o setor dele, sem opção de trocar.
   ?publico=xxx  escolhido na tela inicial: dá para trocar pela capa.
   sem nada     a apresentação pergunta antes de começar. */
export const ORDEM=['capa','numeros','evolucao','operacoes','unidades','desafio','menu','hospitais','cme','laboratorios','hemocentros','reproducao','medicamentos','pesquisa','radar','lacre','temperatura','respostas','licencas','atestados','comecamos','validacao','documentos','diretrizes','contato'];
const SETORES=['hospitais','cme','laboratorios','hemocentros','reproducao','medicamentos','pesquisa'];
export const PUBLICOS={
  laboratorios:{img:'k_tubos',nome:'Laboratórios de análises clínicas',resumo:'Da coleta à área técnica',telas:['laboratorios']},
  hospitais:{img:'k_hosp',nome:'Hospitais',resumo:'Material esterilizado e análises clínicas',telas:['hospitais','cme','laboratorios']},
  reproducao:{img:'k_embriao2',nome:'Reprodução humana',resumo:'Embriões, óvulos e sêmen',telas:['reproducao']},
  hemocentros:{img:'k_sangue',nome:'Bancos de sangue e hemocentros',resumo:'Sorologia e hemocomponentes',telas:['hemocentros']},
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
const PULSO='<svg class="pulso" viewBox="0 0 160 36" aria-hidden="true"><path d="M2 22H34L41 15L48 22H54L62 3L72 34L80 17L86 22H150M141 14L152 22L141 30"/></svg>';
const texto=v=>`<span class="nome">${v.nome}</span><span class="desc">${v.resumo}</span>`;
/* imagem da tela inicial; hospitais tem um recorte próprio para o celular em pé */
const foto=(k,v)=>k==='hospitais'?'<img class="foto larga-so" src="img/cme2.webp" alt=""><img class="foto cel-so" src="img/k_hosp.webp" alt="">':`<img class="foto" src="img/${v.img}.webp" alt="">`;
const cartao=([k,v])=>k==='completa'
  ?`<button type="button" class="completa" data-k="${k}"><span class="rotulo">${texto(v)}</span>${PULSO}</button>`
  :`<button type="button" class="setor" data-k="${k}">${foto(k,v)}<span class="texto">${PULSO}${texto(v)}</span></button>`;
export function define(antes){const q=new URLSearchParams(location.search),c=q.get('cliente'),p=q.get('publico');
  if(Object.hasOwn(PUBLICOS,c||'')){poe(c,true);return Promise.resolve()}
  if(Object.hasOwn(PUBLICOS,p||'')){poe(p,false);return Promise.resolve()}
  antes?.();
  return new Promise(pronto=>{
    const estilo=document.createElement('style');estilo.textContent=CSS;document.head.append(estilo);
    const e=document.createElement('div');e.id='publico';e.setAttribute('role','dialog');e.setAttribute('aria-labelledby','publico-t');
    e.tabIndex=-1;
    e.innerHTML=`<div class="abertura"><img class="logo" src="img/logo_branco.webp" width="1352" height="502" alt="Biologística, transportando vidas"><div><h2 id="publico-t">Para quem é esta apresentação?</h2><p>Cada tipo de cliente vê o próprio setor, mais o que é comum a todos.</p></div></div>${Object.entries(PUBLICOS).map(cartao).join('')}`;
    e.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;poe(b.dataset.k,false);
      try{history.replaceState(null,'','?publico='+b.dataset.k+location.hash)}catch(x){}
      e.remove();estilo.remove();pronto()});
    document.body.append(e);e.focus({preventScroll:true})})}
const CSS=`#publico{--NO:#2E0711;--faixa:#4A0E1D;--fio:#14020A;--creme:#FFF1D2;--ambar:#F2A64A;--pad:clamp(20px,min(2.3vw,4vh),46px)}
#publico *{box-sizing:border-box;margin:0;padding:0}
#publico h2,#publico p{margin:0}
#publico .setor .cel-so{display:none}
#publico [data-k=laboratorios]{--foco:88% 40%}
#publico [data-k=hospitais]{--foco:30% 92%}
#publico [data-k=reproducao]{--foco:96% 25%}
#publico [data-k=hemocentros]{--foco:74% 30%}
#publico [data-k=medicamentos]{--foco:72% 25%}
#publico{position:fixed;inset:0;z-index:60;overflow:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:minmax(264px,1fr) minmax(264px,1fr) clamp(80px,10vh,112px);gap:3px;background:var(--fio);color:var(--creme);font-family:"Mona",system-ui,sans-serif;-webkit-font-smoothing:antialiased;}
#publico .abertura{background:var(--fio);padding:var(--pad);display:flex;flex-direction:column;justify-content:center;gap:clamp(20px,5vh,72px);min-width:0;}
#publico .abertura .logo{display:block;width:clamp(190px, min(17.5vw, 31vh), 350px);height:auto;margin-left:-4px;}
#publico .abertura h2{font-size:clamp(34px, min(3.3vw, 6vh), 84px);line-height:1.02;font-weight:750;font-stretch:106%;letter-spacing:-.022em;text-wrap:balance;}
#publico .abertura p{margin-top:.7em;font-size:clamp(18px, min(1.35vw, 2.5vh), 30px);line-height:1.4;font-weight:450;color:rgba(255,241,210,.82);max-width:34em;text-wrap:balance;}
#publico button{appearance:none;border:0;border-radius:0;font:inherit;color:inherit;text-align:left;cursor:pointer;position:relative;overflow:hidden;isolation:isolate;min-width:0;min-height:0;}
#publico button::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;border:0 solid var(--ambar);}
#publico button:focus{outline:none}
#publico button:focus-visible::after{border-width:6px;box-shadow:inset 0 0 0 3px var(--NO)}
#publico .setor{background:var(--NO);display:block}
#publico .setor .foto{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;object-position:var(--foco,50% 50%);transform-origin:var(--foco,50% 50%);transition:transform .6s cubic-bezier(.2,.7,.2,1), filter .35s;}
#publico .setor::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to top,rgba(28,3,10,.96) 0,rgba(28,3,10,.86) 20%,rgba(28,3,10,.45) 34%,rgba(28,3,10,0) 50%);}
#publico .texto{position:absolute;z-index:2;left:var(--pad);right:var(--pad);bottom:var(--pad);display:flex;flex-direction:column;align-items:flex-start;}
#publico .nome{font-size:clamp(23px, min(1.8vw, 3.5vh), 48px);line-height:1.08;font-weight:700;font-stretch:103%;letter-spacing:-.012em;text-wrap:balance;text-shadow:0 1px 14px rgba(20,2,8,.7);}
#publico .desc{margin-top:.35em;font-size:clamp(18px, min(1.3vw, 2.45vh), 30px);line-height:1.3;font-weight:450;color:rgba(255,241,210,.9);text-shadow:0 1px 10px rgba(20,2,8,.85);}
#publico .pulso{display:block;width:clamp(110px,9vw,200px);height:auto;overflow:visible;fill:none;stroke:var(--ambar);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;}
#publico .pulso path{opacity:.7;transition:opacity .2s, stroke-width .2s}
#publico .setor .pulso{position:absolute;left:0;bottom:calc(100% + 6px)}
#publico button:hover .pulso path,#publico button:focus-visible .pulso path{opacity:1;stroke-width:4.5}
@media (hover:hover){#publico .setor:hover .foto{transform:scale(1.045)}
#publico:has(.setor:hover) .setor:not(:hover) .foto{filter:brightness(.78) saturate(.9);transition-delay:.08s}
#publico .setor:hover::after{border-width:4px}}
#publico .setor:focus-visible .foto{transform:scale(1.045)}
#publico .completa{grid-column:1 / -1;background:var(--faixa);display:flex;align-items:center;justify-content:center;gap:clamp(20px,2.4vw,48px);padding:0 var(--pad);transition:background-color .25s;}
#publico .completa:hover{background:#5C1326}
#publico .completa .rotulo{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:1.1em;row-gap:2px;flex:none}
#publico .completa .desc{margin-top:0;text-shadow:none}
#publico [data-k=hospitais] .foto{filter:saturate(.68) brightness(.76) contrast(1.08)}
#publico [data-k=hospitais]::before{background-color:rgba(74,14,29,.26)}
#publico [data-k=hemocentros] .foto,#publico [data-k=medicamentos] .foto{filter:brightness(1.12)}
#publico [data-k=hospitais]:hover .foto{filter:saturate(.85) brightness(.9) contrast(1.05)}
@media (min-width:641px){#publico [data-k=hemocentros] .foto,#publico [data-k=laboratorios] .foto{height:90%;-webkit-mask-image:linear-gradient(#000 78%,transparent);mask-image:linear-gradient(#000 78%,transparent)}}
@media (max-width:1000px){#publico{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,minmax(230px,1fr)) 92px;}}
@media (max-width:640px){#publico{display:flex;flex-direction:column;--pad:16px}
#publico > *{flex:1 0 auto}
#publico > .abertura{flex:none;gap:14px;padding:16px}
#publico .abertura .logo{width:150px}
#publico .abertura h2{font-size:27px}
#publico .abertura p{font-size:14px}
#publico .setor{display:flex;flex-direction:row;align-items:center;width:100%;min-height:98px}
#publico .setor::before{display:none}
#publico .setor .foto{position:absolute;left:0;top:0;width:108px;height:100%;object-fit:cover}
#publico [data-k=hemocentros] .foto{object-position:74% 40%}
#publico [data-k=hospitais] .foto{object-position:22% 50%}
#publico [data-k=reproducao] .foto{object-position:80% 50%}
#publico .texto{position:relative;left:auto;right:auto;bottom:auto;padding:8px 14px 8px 122px}
#publico .setor .pulso,#publico .completa .pulso{display:none}
#publico .nome{font-size:18px;text-shadow:none}
#publico .desc{font-size:14px;text-shadow:none}
#publico .completa{min-height:80px;justify-content:flex-start;padding:0 16px}
#publico .completa .rotulo{flex-direction:column;row-gap:2px}}
@media (max-height:520px) and (orientation:landscape){#publico{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto minmax(96px,1fr) minmax(96px,1fr);--pad:12px}
#publico .abertura{grid-column:1 / -1;flex-direction:row;align-items:center;justify-content:flex-start;gap:20px;padding:10px 14px}
#publico .abertura .logo{width:130px}
#publico .abertura h2{font-size:22px}
#publico .abertura p{display:none}
#publico .setor{display:block;min-height:0}
#publico .setor::before{display:block;background:linear-gradient(to top,rgba(28,3,10,.95),rgba(28,3,10,.35) 70%,rgba(28,3,10,.1))}
#publico .setor .foto{position:absolute;left:0;top:0;width:100%;height:100%}
#publico .texto{position:absolute;left:12px;right:12px;bottom:10px;padding:0}
#publico .setor .pulso,#publico .completa .pulso{display:none}
#publico .nome{font-size:16px}
#publico .desc{font-size:12px}
#publico .completa{grid-column:auto;min-height:0;justify-content:center;padding:0 var(--pad)}
#publico .completa .rotulo{flex-direction:column;row-gap:2px}}
@media (max-width:640px) and (max-height:740px){#publico > .abertura{gap:8px;padding:12px 16px}
#publico .abertura .logo{width:118px}
#publico .abertura h2{font-size:22px}
#publico .abertura p{display:none}
#publico .setor{min-height:86px}
#publico .setor .foto{width:92px}
#publico .texto{padding:6px 12px 6px 104px}
#publico .nome{font-size:16px}
#publico .desc{font-size:13px}
#publico .completa{min-height:66px}}
@media (prefers-reduced-motion:reduce){#publico *{transition:none !important}}
@media (max-width:640px){#publico .setor .larga-so{display:none}#publico .setor .cel-so{display:block}}
#publico:focus,#publico:focus-visible{outline:none}
html.deitado #publico{position:absolute}`;
