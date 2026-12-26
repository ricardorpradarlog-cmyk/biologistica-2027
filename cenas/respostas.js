/* respostas: a conversa com a B.I.A acontece ao vivo. A pergunta é digitada, enviada e respondida; tudo fica no histórico. */
import {cena,G,medida,lim,calmo,dedo,toque,paraPalco} from '../motor.js';
import {abreLupa,fechaLupa} from '../lupa.js';
/* pergunta, horário, imagem (largura, altura, descrição), resposta, largura do texto */
const Q=[['Onde está meu material?','18:31',660,454,'Página de acompanhamento: motorista e mapa com os pontos de coleta e entrega','Siga por aqui: motorista e mapa, com o horário de coleta e de entrega.',550],
 ['A que horas foi coletada?','15:12',610,464,'Registro da coleta: chegada às 14h57 pelo GPS e dois volumes','O motorista chegou às 14:57, pelo GPS, e coletou 2 volumes.',500],
 ['A temperatura ficou na faixa?','15:14',490,482,'Termômetro marcando 3,1 °C','Sim, o volume está a 3,1 °C.<br>A faixa é de 2 a 8 °C.',380],
 ['Foi entregue?','15:50',520,478,'Caixas térmicas entregues','Sim. Esta é a foto da carga, com data e hora da entrega.',410],
 ['Por que não foi coletada?','16:52',760,273,'Registro de parada não realizada: sem material para coletar','O motorista chegou às 16:38, mas não havia material para coletar. O motivo ficou registrado, com foto.',650],
 ['Como eu comprovo?','19:05',700,435,'Comprovante de coleta e entrega','Pelo comprovante em PDF: horários, temperaturas e quem liberou e recebeu.',590]];
const NAO='Esta é uma simulação. Toque em uma das seis perguntas.';
/* desenhos do fundo da conversa, os mesmos do slide */
const D=['M-14-18h28M-9-18v30a9 9 0 0 0 18 0v-30M-9 0h18','M-18-9 0-18 18-9V11L0 20-18 11ZM-18-9 0 0 18-9M0 0V20','M-20 0h10l5-14 8 26 5-12h12','M-20 8V-10H4V8M4-4h9l7 7v5h-4M-10 8h16M-18 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0','M0-18C10-4 14 2 14 7a14 14 0 0 1-28 0C-14 2-10-4 0-18','M0 20C-18 0-14-18 0-18C14-18 18 0 0 20M-5-5a5 5 0 1 0 10 0a5 5 0 1 0-10 0','M0-18a18 18 0 1 0 .1 0M0-10V0L8 6','M0 16C-26 0-16-18 0-6C16-18 26 0 0 16','M-6-18h12v12h12v12h-12v12h-12v-12h-12v-12h12Z','M-4 6V-14a4 4 0 0 1 8 0V6a9 9 0 1 1-8 0'];
const fundo=()=>{let s='',n=5;for(let r=-3;r<12;r++)for(let k=0;k<17;k++){n=(n*16807)%2147483647;s+=`<path transform="translate(${30+(r&1?38:0)+k*80} ${38+r*74}) rotate(${n%53-26})" d="${D[((k-r)%10+10)%10]}"/>`}return`<svg class="des" aria-hidden="true"><g>${s}</g></svg>`};
const VISTO='<svg class="vt" viewBox="0 0 30 18" aria-hidden="true"><path d="M2 9 7 15 18 2M12 13 14 15 26 2"/></svg>';
const html=(t,c,h='')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
const limpo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
/* reconhece a pergunta por palavras-chave; -1 = não reconheceu */
export function reconhece(txt){const t=limpo(txt),tem=r=>r.test(t);if(/^[1-6]$/.test(t))return t-1;
 const col=tem(/colet|busc|retir|peg(ou|ar|aram)/),nao=tem(/\bnao\b|\bnem\b|falh|ausent|sem material|perd/),pq=tem(/por ?que|\bpq\b|motivo|razao/);
 if(col&&(nao||pq))return 4;if(tem(/comprov|prov(a|o|ar)\b|pdf|document|recibo|laudo|assinatura|audit|atest/))return 5;if(tem(/temperatur|\btemp\b|faixa|graus|\bfri[ao]\b|quente|refriger|gelad|termo/))return 2;
 if(col)return 1;if(tem(/entreg|receb|chegou|chegaram|destino/))return 3;if(pq)return 4;if(tem(/\bonde\b|cade|localiz|posicao|mapa|rastr|acompanh|caminho|trajeto|motorista|link/))return 0;if(tem(/que horas|horario|\bhora|quando/))return 1;if(tem(/material|amostra|caixa|carga|volume/))return 0;return-1}

cena({id:'respostas',nome:'Seis perguntas, seis respostas',passos:5,
 html:`<h2 class="a" style="left:72px;top:84px;width:860px;font-size:84px">Seis perguntas.<br>Seis respostas.</h2>
 <div class="a lista"><i class="faixa"></i>${Q.map((q,i)=>`<i class="fio" style="top:${101+103*i}px"></i><button class="per" type="button" style="top:${103*i}px"><b class="larga">${i+1}</b><span class="larga">${q[0]}</span></button>`).join('')}</div>
 <div class="chat">${fundo()}
  <div class="conv" role="log" aria-label="Conversa com a B.I.A"></div>
  <div class="topo"><svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="34" fill="#BE1E2D"/><path d="M8 38H22L27 32 33 14 38 54 43 34 47 38H60"/></svg><p class="nm">B.I.A | Biologística</p><p class="st">online</p><p class="si">Simulação, em implementação</p></div>
  <form class="env"><input type="text" placeholder="Mensagem" aria-label="Mensagem para a B.I.A" maxlength="90" autocomplete="off" spellcheck="false" enterkeyhint="send"><button type="submit" aria-label="Enviar"><svg viewBox="0 0 68 68" aria-hidden="true"><path class="mic" d="M34 18a6 6 0 0 1 6 6v9a6 6 0 0 1-12 0v-9a6 6 0 0 1 6-6M22 33a12 12 0 0 0 24 0M34 45v6"/><path class="avi" d="M23 21 49 34 23 47 26.500 34ZM26.500 34H38"/></svg></button></form></div>`,
 css:`.lista{left:0;top:310px;width:960px;height:620px}.lista i{position:absolute;display:block}.faixa{left:calc(-1*var(--sx));right:0;top:0;height:103px;background:var(--VM);z-index:1}.fio{left:72px;width:816px;height:2px;background:rgba(255,241,210,.2)}
  .per{position:absolute;left:0;width:960px;height:100px;text-align:left;z-index:2}.per b,.per span{position:absolute;top:50%;transform:translateY(-50%);line-height:1.1}.per b{left:72px;font-size:40px;color:var(--AM)}.per span{left:142px;font-size:38px;transition:color .2s}.per.on b{color:var(--LU)}.per:focus-visible{outline-offset:-6px}
  @media(hover:hover) and (pointer:fine){.per:not(.on):hover span{color:var(--AM)}}
  .chat{position:absolute;left:960px;top:calc(-1*var(--sy));right:calc(-1*var(--sx));height:calc(932px + var(--sy));background:#0B141A;color:#E9EDEF;overflow:hidden}
  .chat p{user-select:text;-webkit-user-select:text}
  .des{position:absolute;left:0;top:var(--sy);width:1400px;height:932px;overflow:visible;pointer-events:none}.des g{fill:none;stroke:#1B2831;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .topo{position:absolute;left:0;top:0;right:0;height:calc(104px + var(--sy));background:#202C33}.topo svg{position:absolute;left:32px;bottom:18px;width:68px;height:68px}.topo path{fill:none;stroke:#fff;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.topo p{position:absolute;line-height:1.2;white-space:nowrap}
  .nm{left:120px;bottom:50px;font-size:30px;font-weight:600}.st{left:120px;bottom:17px;font-size:24px;color:#A9B5BC}.st.dig{color:#2FD3A5}.si{left:508px;bottom:39px;width:420px;font-size:24px;font-weight:500;text-align:right;color:#A9B5BC}
  .conv{position:absolute;left:0;top:calc(104px + var(--sy));width:960px;height:734px;padding:18px 32px 12px;display:flex;flex-direction:column;align-items:flex-start;gap:16px;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;touch-action:pan-y}.conv::-webkit-scrollbar{display:none}.conv>*{flex:none}
  .minha{align-self:flex-end;display:flex;align-items:flex-end;gap:18px;padding:14px 18px 14px 20px;border-radius:16px 4px 16px 16px;background:#005C4B;transform-origin:100% 100%}.minha p{max-width:600px;font-size:28px;line-height:1.35;overflow-wrap:anywhere}
  .hr{flex:none;display:flex;align-items:center;gap:8px;font-size:24px;line-height:1.1;color:#A9B5BC;white-space:nowrap}.vt{width:30px;height:18px}.vt path{fill:none;stroke:#8FA0A8;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .dela{padding:10px 10px 14px;border-radius:4px 16px 16px 16px;background:#202C33;transform-origin:0 0}.dela.so{padding:14px 18px 14px 20px}.dela .ln{display:flex;align-items:flex-end;justify-content:space-between;gap:18px}.dela p{font-size:28px;line-height:1.35}
  .im{position:relative;display:block;margin-bottom:12px;border-radius:10px;overflow:hidden;cursor:zoom-in}.im img{display:block;width:100%;height:100%;object-fit:cover}.im i{position:absolute;right:12px;top:12px;width:52px;height:52px;border-radius:50%;background:rgba(11,20,26,.66);transition:background-color .2s}.im svg{display:block;width:28px;height:28px;margin:12px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round}.im:focus-visible{outline-offset:-4px;border-radius:10px}
  @media(hover:hover) and (pointer:fine){.im:hover i{background:var(--VM)}}
  .tres{display:flex;gap:9px;padding:24px 24px;border-radius:4px 16px 16px 16px;background:#202C33;transform-origin:0 0}.tres i{width:13px;height:13px;border-radius:50%;background:#A9B5BC}
  .etq{align-self:center;padding:7px 18px;border-radius:10px;background:#1D2B33;color:#A9B5BC;font-size:24px;line-height:1.25}
  .env{position:absolute;left:24px;bottom:14px;width:912px;height:68px}.env input{position:absolute;left:0;top:0;width:824px;height:68px;padding:0 36px;border:0;border-radius:34px;background:#202C33;color:#E9EDEF;font:inherit;font-size:26px;user-select:text;-webkit-user-select:text}.env input::placeholder{color:#A9B5BC;opacity:1}.env input:focus-visible{outline:2px solid #00A884;outline-offset:0;border-radius:34px}
  :root.deitado & .env{pointer-events:none}
  .env button{position:absolute;right:0;top:0;width:68px;height:68px;border-radius:50%;background:#00A884}.env button svg{display:block;width:68px;height:68px}.env button path{fill:none;stroke:#0B141A;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.avi{opacity:0}
  @media(hover:hover) and (pointer:fine){.env button:hover{background:#12C29B}}`,
 monta(c){c.conv=c.$('.conv');c.inp=c.$('input');c.st=c.$('.st');c.pers=c.$$('.per');c.faixa=c.$('.faixa');c.mic=c.$('.mic');c.avi=c.$('.avi');c.tl2=null;
  c.pers.forEach((b,i)=>c.on(b,'click',()=>{c.clicou=true;if(i===c.passo)pergunta(c,i);else c.irPasso(i);c.clicou=false}));
  c.on('.env','submit',e=>{e.preventDefault();const t=c.inp.value.trim();if(c.auto||!t){if(!t)c.inp.focus();return}manda(c,t)});
  c.on(c.inp,'input',()=>botao(c));
  /* quem toca no campo assume a digitação */
  c.on(c.inp,'pointerdown',()=>{c.usou();if(c.auto){acaba(c);c.inp.value='';botao(c)}});c.on(c.inp,'focus',()=>{if(c.auto){acaba(c);c.inp.value='';botao(c)}});
  c.on(c.conv,'click',e=>{const b=e.target.closest('.im');if(!b)return;const i=+b.dataset.i,m=b.firstChild;abreLupa(c,{src:i===5?'img/q6-doc.webp':m.src,tam:i===5?[2000,2600]:null,alt:Q[i][4],titulo:Q[i][0],de:m})});
  c.on(c.conv,'wheel',()=>{G.killTweensOf(c.conv)},{passive:true});c.on(c.conv,'pointerdown',()=>{G.killTweensOf(c.conv)});if(toque)rolaDedo(c)},
 entra(c,{passo}){acaba(c,true);c.conv.replaceChildren();c.conv.scrollTop=0;c.inp.value='';c.inp.blur();c.st.textContent='online';c.st.classList.remove('dig');botao(c,true);ativa(c,passo,true);
  const tl=G.timeline();tl.add(c.titulo('h2',{dur:.95,passo:.1}),0).from('.lista .per',{autoAlpha:0,x:-46,duration:.7,stagger:.05},.14).from('.fio',{scaleX:0,transformOrigin:'0 50%',duration:.8,stagger:.05},.2).from(c.faixa,{scaleX:0,transformOrigin:'0 50%',duration:.7,ease:'passa'},.1).from('.chat',{x:150,autoAlpha:0,duration:.8},.06);
  if(passo||calmo.matches){for(let i=0;i<=passo;i++)pronta(c,i);desce(c,true)}else tl.add(()=>c.faz(()=>pergunta(c,0,true)),.5);return tl},
 passo(c,n,{dir,ja}){if(ja){if(c.conv.childElementCount===0||!acha(c,n)){for(let i=0;i<=n;i++)if(!acha(c,i))pronta(c,i)}ativa(c,n,true);desce(c,true);return}
  const e=dir<0&&!c.clicou&&acha(c,n);if(e){acaba(c);ativa(c,n);const r=e.nextElementSibling||e;G.to(c.conv,{scrollTop:Math.max(0,Math.min(e.offsetTop-14,Math.max(e.offsetTop-76,r.offsetTop+r.offsetHeight+12-c.conv.clientHeight))),duration:.6,ease:'passa',overwrite:true})}else pergunta(c,n)},
 roda(c,e){return dedo.dentro&&dedo.x>960&&dedo.y<836&&c.conv.scrollHeight>c.conv.clientHeight+4},
 fim(c){acaba(c,true);fechaLupa()}
});
/* a pergunta n que já está no histórico (a última vez em que foi feita) */
const acha=(c,n)=>c.$$(`.minha[data-i="${n}"]`).pop();
function ativa(c,i,ja){c.pers.forEach((b,j)=>{b.classList.toggle('on',j===i);j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});ja?G.set(c.faixa,{y:103*i}):G.to(c.faixa,{y:103*i,duration:.45,ease:'passa',overwrite:'auto'})}
/* microfone quando o campo está vazio, avião quando há texto */
function botao(c,ja){const t=!!c.inp.value;if(t===c.temTexto&&!ja)return;c.temTexto=t;G.to(c.mic,{opacity:t?0:1,duration:ja?0:.15});G.to(c.avi,{opacity:t?1:0,duration:ja?0:.15})}
function desce(c,ja){const y=c.conv.scrollHeight-c.conv.clientHeight;if(ja||calmo.matches){G.killTweensOf(c.conv);c.conv.scrollTop=y}else G.to(c.conv,{scrollTop:y,duration:.5,ease:'sai',overwrite:true})}
/* encerra o que estiver no meio: se a pergunta já foi enviada, a resposta aparece inteira; se só estava sendo digitada, some */
function acaba(c,cala){const t=c.tl2;if(!t)return;c.tl2=null;if(cala||c.auto){t.kill();if(c.auto)c.inp.value='';c.auto=false}else t.progress(1);c.$('.tres')?.remove();c.st.textContent='online';c.st.classList.remove('dig');botao(c)}
/* rolagem com o dedo feita aqui: assim funciona também quando a página está deitada no celular em pé */
function rolaDedo(c){const v=c.conv;let q=null;v.style.touchAction='none';
 c.on(v,'pointerdown',e=>{if(!e.isPrimary)return;const p=paraPalco(e);q={id:e.pointerId,x:p.x,y:p.y,s:v.scrollTop,u:p.y,t:performance.now(),v:0,on:false}});
 c.on(v,'pointermove',e=>{if(!q||e.pointerId!==q.id)return;const p=paraPalco(e),d=p.y-q.y,n=performance.now();if(!q.on){if(Math.abs(d)<16||Math.abs(p.x-q.x)>Math.abs(d))return;q.on=true;v.setPointerCapture(e.pointerId)}q.v=q.v*.5+(p.y-q.u)/Math.max(4,n-q.t)*.5;q.u=p.y;q.t=n;v.scrollTop=q.s-d});
 const fim=e=>{if(!q||e.pointerId!==q.id)return;const p=q;q=null;if(p.on&&performance.now()-p.t<80&&Math.abs(p.v)>.15)G.to(v,{scrollTop:v.scrollTop-p.v*320,duration:.9,ease:'power3.out',overwrite:true})};c.on(v,'pointerup',fim);c.on(v,'pointercancel',fim)}
function junta(c,e){c.conv.append(e);while(c.conv.childElementCount>26)c.conv.firstChild.remove();return e}
function minha(c,txt,hora,i){const e=html('div','minha',`<p></p><div class="hr"><span>${hora}</span>${VISTO}</div>`);e.firstChild.textContent=txt;if(i>=0)e.dataset.i=i;c.hora=hora;return junta(c,e)}
function dela(c,i){const q=Q[i];if(!q){const e=html('div','dela so',`<div class="ln"><p style="max-width:640px">${NAO}</p><div class="hr">${c.hora||Q[0][1]}</div></div>`);return junta(c,e)}
 return junta(c,html('div','dela',`<button class="im" type="button" data-i="${i}" aria-label="Ampliar: ${q[4]}" style="width:${q[2]}px;height:${q[3]}px"><img src="img/q${i+1}.webp" alt="${q[4]}"><i><svg viewBox="0 0 28 28"><circle cx="12" cy="12" r="8.500"/><path d="m18.500 18.500 6 6M12 8.500v7M8.500 12h7"/></svg></i></button><div class="ln" style="width:${q[2]}px"><p style="max-width:${q[6]}px">${q[5]}</p><div class="hr">${q[1]}</div></div>`))}
/* separa um exemplo do outro no histórico */
function marca(c,i){if(c.conv.childElementCount)junta(c,html('div','etq',`Pergunta ${i+1}`))}
function pronta(c,i){marca(c,i);minha(c,Q[i][0],Q[i][1],i).querySelector('.vt path').style.stroke='#53BDEB';dela(c,i)}
/* digita sozinha no campo e manda */
function pergunta(c,i,rapido){acaba(c);ativa(c,i);const t=Q[i][0];if(calmo.matches){pronta(c,i);desce(c,true);return}
 c.auto=true;c.inp.value='';const o={n:0},tl=c.tl2=G.timeline();tl.to(o,{n:t.length,duration:rapido?.55:.24+t.length*.021,ease:'none',onUpdate(){c.inp.value=t.slice(0,Math.round(o.n));botao(c)}},rapido?0:.12).to(c.$('.env button'),{scale:.88,duration:.08,yoyo:true,repeat:1,ease:'power2.out'},'+=.1').add(()=>c.faz(()=>{c.auto=false;c.inp.value='';botao(c);envia(c,tl,t,i,rapido)}),'<.06')}
/* mensagem escrita pela pessoa */
function manda(c,t){acaba(c);const i=reconhece(t);c.inp.value='';botao(c);if(i>=0){ativa(c,i);c.passo=i}if(calmo.matches){if(i>=0)marca(c,i);const e=minha(c,t,Q[i]?.[1]||c.hora||Q[0][1],i);e.querySelector('.vt path').style.stroke='#53BDEB';dela(c,i);desce(c,true);return}
 const tl=c.tl2=G.timeline();envia(c,tl,t,i)}
/* bolha verde sobe, vistos ficam azuis, "digitando…" e a resposta */
function envia(c,tl,t,i,rapido){if(i>=0)marca(c,i);const b=minha(c,t,Q[i]?.[1]||c.hora||Q[0][1],i),v=b.querySelector('.vt path');G.from(b,{y:70,x:-30,scale:.9,opacity:0,duration:.42,ease:'sai'});desce(c);
 const a=tl.time(),k=rapido?.72:1;let tres;tl.to(v,{stroke:'#53BDEB',duration:.18},a+.42*k)
  .add(()=>c.faz(()=>{c.st.textContent='digitando…';c.st.classList.add('dig');tres=junta(c,html('div','tres','<i></i><i></i><i></i>'));G.from(tres,{y:16,scale:.9,opacity:0,duration:.28});G.to(tres.children,{y:-9,duration:.26,stagger:{each:.12,repeat:-1,yoyo:true,repeatDelay:.1},ease:'sine.inOut'});desce(c)}),a+.62*k)
  .add(()=>c.faz(()=>{if(tres){G.killTweensOf([tres,...tres.children]);tres.remove()}c.st.textContent='online';c.st.classList.remove('dig');const r=dela(c,i);G.from(r,{y:26,scale:.94,opacity:0,duration:.5,ease:'sai'});desce(c);if(c.tl2===tl)c.tl2=null}),a+(i>=0?1.62:1.3)*k)}
