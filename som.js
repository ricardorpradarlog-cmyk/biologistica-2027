/* som.js: música de fundo. Começa no primeiro clique (o navegador não deixa tocar antes), repete durante toda a apresentação e a pessoa liga e desliga no botão ou na tecla S.
   Trilha da apresentação: original, solo de sax com eco de garagem, 48 compassos a 63 batidas por minuto, com emenda sem corte dentro do próprio arquivo (a volta vai de .5 s ao fim do último compasso).
   Sax: amostras Weresax, de Karoryfer Samples, CC0. Para usar outra: troque som/trilha.mp3 e ajuste INI e FIM (começo e fim do laço, em segundos).
   "Trocar música" (pede senha, veja abaixo): a pessoa escolhe um áudio do aparelho (ou solta o arquivo na página) e ele toca em repetição no lugar da trilha.
   - Quem pode editar a apresentação: a música é gravada nela (som/padrao.mp3 e som/padrao.json, por artifact.publish) e vira a padrão para quem abrir o link. "Usar a original" desfaz.
   - Quem só assiste: fica guardada no aparelho da pessoa e não vai para lugar nenhum.
   - No arquivo sem internet: "Salvar no arquivo" baixa um arquivo novo com a música dentro (window.__casca, montado em empacota.py). */
import {G} from './motor.js';
const INI=.5,FIM=INI+48*4*60/63,VOL=.5;
const NIVEL=-21.8;                          // nível médio da trilha, em dB: a música da pessoa é ajustada para ele
const toque=!!window.__cel?.toque,R=document.documentElement;
const LIMITE=toque?300:480,TETO=LIMITE;                   // de um arquivo longo tocam os primeiros 5 minutos (celular) ou 8 (computador), para não encher a memória
const ARQUIVO=!!window.__som;               // arquivo único, sem internet
let ctx,vol,fonte,som,abrindo,vez=0,espera,quer=true,usou=false,escolhendo=false,salvando=false,edita=false;
let minha=null,base=null;                   // minha: música escolhida neste aparelho {nome,fica,corta}. base: nome da que está gravada na apresentação (null: trilha original)
try{quer=localStorage.getItem('bio-musica')!=='0'}catch(e){}

/* ---------- o arquivo da pessoa fica guardado no aparelho (se o navegador deixar) ---------- */
const bd=(modo,f)=>new Promise((ok,nao)=>{setTimeout(nao,4000,Error('sem resposta'));const r=indexedDB.open('bio-musica',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onerror=()=>nao(r.error);
  r.onsuccess=()=>{const b=r.result;try{const t=b.transaction('m',modo),q=f(t.objectStore('m'));t.oncomplete=()=>{b.close();ok(q.result)};t.onerror=t.onabort=()=>{b.close();nao(t.error)}}catch(e){b.close();nao(e)}}});
let dela;const lembra=()=>dela??=bd('readonly',s=>s.get('dela')).catch(()=>null);

/* ---------- o que vem na apresentação: a trilha original e, se houver, a música que o dono gravou ---------- */
const solta=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer},baixa=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+': '+r.status);return r.arrayBuffer()};
let original_,ficha_,casa_;
const trilha=()=>original_??=(async()=>{const b=window.__som;if(b){delete window.__som;return solta(b)}return baixa('som/trilha.mp3')})().catch(e=>{original_=null;throw e});
const ficha=()=>ficha_??=(async()=>{const j=ARQUIVO?window.__somPadrao:await fetch('som/padrao.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null);return j?.nome?j:null})().catch(()=>null);
const casa=()=>casa_??=(async()=>{const j=await ficha();if(!j)return null;if(j.b){const b=solta(j.b);j.b=null;return{nome:j.nome,b}}return{nome:String(j.nome),b:await baixa('som/padrao.mp3')}})().catch(e=>{console.warn('música da apresentação',e);casa_=null;return null});

/* ---------- abrir ---------- */
const decodifica=(q,b)=>new Promise((ok,nao)=>{const n=e=>nao(e||Error('não abre'));q.decodeAudioData(b.slice(0),ok,n)?.catch?.(n)});      // o Safari antigo avisa o erro sem dizer qual
/* no toque o som abre a 24 kHz: metade da memória, sem diferença para música de fundo */
async function abre(b){if(toque)try{return await decodifica(new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,24000),b)}catch(e){}return decodifica(ctx,b)}
const longo=()=>Object.assign(Error('longo'),{longo:true});

/* MP4 e M4A. Os que vêm em pedaços (baixados da internet) o iPhone não abre: aqui os quadros de som saem deles e viram AAC simples, que todo navegador lê. Os inteiros seguem como estão */
function mp4(b){const v=new DataView(b),u=new Uint8Array(b),T=p=>String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]);if(u.length<16||T(4)!=='ftyp')return null;
  const cx=(p,f)=>{const r=[];while(p+8<=f){let s=v.getUint32(p),h=8;if(s===1){s=Number(v.getBigUint64(p+8));h=16}else if(!s)s=f-p;if(s<h)break;r.push({t:T(p+4),p,i:p+h,f:Math.min(f,p+s)});p+=s}return r};
  const acha=(c,...n)=>{for(const t of n)if(!(c=c&&cx(c.i+(c.t==='stsd'?8:c.t==='mp4a'?28:0),c.f).find(x=>x.t===t)))return null;return c};
  const topo=cx(0,u.length),moov=topo.find(c=>c.t==='moov'),peda=topo.filter(c=>c.t==='moof');if(!moov)return null;
  if(!peda.length){const m=acha(moov,'mvhd'),q=u[m.i]===1,s=q?Number(v.getBigUint64(m.i+24))/v.getUint32(m.i+20):v.getUint32(m.i+16)/v.getUint32(m.i+12);if(s>TETO*2)throw longo();return null}
  let id,es;for(const k of cx(moov.i,moov.f))if(k.t==='trak'){const e=acha(k,'mdia','minf','stbl','stsd','mp4a','esds');if(e){es=e;const h=acha(k,'tkhd');id=v.getUint32(h.i+(u[h.i]===1?20:12));break}}if(!es)return null;
  /* receita do decodificador: tipo, frequência e canais */
  let p=es.i+4;const et=()=>{const t=u[p++];let n=0,c;do{c=u[p++];n=n<<7|c&127}while(c&128);return t};et();p+=3;et();p+=13;et();
  let o=0;const bits=n=>{let r=0;while(n--){r=r<<1|u[p+(o>>3)]>>(7-(o&7))&1;o++}return r};let tipo=bits(5),fr=bits(4);const ca=bits(4);if(tipo===5||tipo===29){if(bits(4)===15)bits(24);tipo=bits(5)}
  const HZ=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350][fr];if(!HZ||tipo<1||tipo>4||!ca)return null;
  const Q=[],max=TETO*HZ/1024;let corta=false;
  for(const m of peda){for(const t of cx(m.i,m.f)){if(t.t!=='traf')continue;const h=acha(t,'tfhd'),F=v.getUint32(h.i)&0xffffff;if(v.getUint32(h.i+4)!==id)continue;let q=h.i+8,base=m.p,tam=0;if(F&1){base=Number(v.getBigUint64(q));q+=8}if(F&2)q+=4;if(F&8)q+=4;if(F&16)tam=v.getUint32(q);
    let onde=base;for(const r of cx(t.i,t.f)){if(r.t!=='trun')continue;const f=v.getUint32(r.i)&0xffffff,n=v.getUint32(r.i+4);let z=r.i+8;if(f&1){onde=base+v.getInt32(z);z+=4}if(f&4)z+=4;
      for(let k=0;k<n;k++){let s=tam;if(f&256)z+=4;if(f&512){s=v.getUint32(z);z+=4}if(f&1024)z+=4;if(f&2048)z+=4;if(s&&onde+s<=u.length)Q.push([onde,s]);onde+=s}}}
    if(Q.length>max){Q.length=Math.floor(max);corta=true;break}}
  if(!Q.length)return null;const w=new Uint8Array(Q.reduce((s,q)=>s+q[1]+7,0));let k=0;
  for(const[a,s]of Q){const n=s+7;w.set([255,241,tipo-1<<6|fr<<2|ca>>2,(ca&3)<<6|n>>11,n>>3&255,(n&7)<<5|31,252],k);w.set(u.subarray(a,a+s),k+7);k+=n}
  return{b:w.buffer,corta}}

/* MP3 e WAV longos: abre só o começo */
function curto(b,TETO=LIMITE){const u=new Uint8Array(b),v=new DataView(b);if(/ftyp|OggS|fLaC|caff|FORM/.test(String.fromCharCode(...u.subarray(0,8))))return null;
  if(v.getUint32(0)===0x52494646&&u.length>60){let p=12,seg=0;while(p+8<u.length){const t=v.getUint32(p),s=v.getUint32(p+4,true);if(t===0x666d7420)seg=v.getUint32(p+16,true);
      if(t===0x64617461){const n=seg*TETO;if(!seg||u.length-p-8<=n)return null;const w=b.slice(0,p+8+n),q=new DataView(w);q.setUint32(4,w.byteLength-8,true);q.setUint32(p+4,n,true);return w}p+=8+s+(s&1)}return null}
  let p=0;if(u[0]===73&&u[1]===68&&u[2]===51)p=10+((u[6]&127)<<21|(u[7]&127)<<14|(u[8]&127)<<7|u[9]&127);
  for(let i=p;i<p+9000&&i<u.length-4;i++)if(u[i]===255&&(u[i+1]&230)===226){const k=u[i+2]>>4;if(k<1||k>14)continue;
    const n=i+125*TETO*((u[i+1]&24)===24?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[k];return n<u.length?b.slice(0,n):null}
  return null}

/* deixa a música pronta para repetir: pula o silêncio das pontas, acerta o volume e, se o fim for cortado, passa do fim para o começo sem degrau */
function apronta(a){const H=Math.round(a.sampleRate*.05),D=Array.from({length:a.numberOfChannels},(_,k)=>a.getChannelData(k)),N=Math.min(a.length,Math.round(TETO*a.sampleRate)),e=[],P=N>6e6?3:1,som=v=>v.reduce((p,c)=>p+c,0)/(v.length||1);let pico=0;
  for(let i=0;i+H<=N;i+=H){let q=0;for(const d of D)for(let j=i;j<i+H;j+=P){const x=d[j];q+=x*x;if(x>pico)pico=x;else if(-x>pico)pico=-x}e.push(q*P/H/D.length)}
  let f=e.filter(x=>x>3e-6);if(!f.length)throw Error('sem som');const m1=som(f);f=f.filter(x=>x>m1*.1);const m=som(f),lim=m*3e-4;
  const i0=e.findIndex(x=>x>lim);let i1=e.length-1;while(e[i1]<=lim)i1--;const A=Math.max(0,i0-1)*H,B=Math.min(N,(i1+2)*H),L=(B-A)/a.sampleRate,cortado=L>4&&som(e.slice(Math.max(i0,i1-5),i1+1))>m*.03;let volta=A;
  if(cortado){const X=Math.round(Math.min(2,L*.1)*a.sampleRate);for(const d of D)for(let j=0;j<X;j++){const t=j/X;d[B-X+j]=d[B-X+j]*Math.cos(t*Math.PI/2)+d[A+j]*Math.sin(Math.min(1,t*3)*Math.PI/2)}volta=A+X}
  else{const X=Math.round(.012*a.sampleRate);for(const d of D)for(let j=0;j<X;j++){d[A+j]*=j/X;d[B-1-j]*=j/X}}
  return{buf:a,ini:A/a.sampleRate,a:volta/a.sampleRate,b:B/a.sampleRate,ganho:Math.min(10**((NIVEL-10*Math.log10(m))/20),.9/(pico*VOL),4),corta:a.length>N+a.sampleRate,cortado}}
async function abreDela(b){if(b.byteLength>(toque?60:200)*1048576)throw longo();const q=mp4(b);let a,corta=false;
  if(q){a=await abre(q.b).catch(()=>abre(b));corta=q.corta}else{const c=curto(b);a=await abre(c||b);corta=!!c}
  const s=apronta(a);s.corta||=corta;return s}

/* ---------- tocar ---------- */
/* a página inteira sabe se está tocando de verdade (o botão fica âmbar) */
const marca=on=>R.classList.toggle('tocando',on),toca1=()=>!!fonte&&ctx?.state==='running';
const rampa=(v,d)=>{const t=ctx.currentTime,g=vol.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+d)};
function liga(){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});vol=ctx.createGain();vol.gain.value=0;vol.connect(ctx.destination);ctx.onstatechange=()=>marca(quer&&toca1())}ctx.resume()?.catch?.(()=>0)}
/* no iPhone, quem escolhe a música ou liga no botão ouve mesmo com o aparelho no silencioso */
const semMudo=()=>{try{navigator.audioSession.type='playback'}catch(e){}};
/* só prepara e devolve: quem chama confere se a pessoa não trocou de música enquanto esta abria */
async function monta(n){const d=await lembra();if(d)try{const s=await abreDela(d.b);return{s,minha:{nome:d.nome,fica:true,corta:s.corta},base}}catch(e){console.warn('música guardada',e);if(n===vez)dela=Promise.resolve(null)}
  const c=await casa();if(c)try{return{s:await abreDela(c.b),minha:null,base:c.nome}}catch(e){console.warn('música da apresentação',e)}
  return{s:{buf:await abre(await trilha()),ini:INI,a:INI,b:FIM,ganho:1},minha:null,base:null}}
function comecaFonte(){const g=ctx.createGain();g.gain.value=som.ganho;g.connect(vol);fonte=ctx.createBufferSource();fonte.g=g;fonte.buffer=som.buf;fonte.loop=true;fonte.loopStart=som.a;fonte.loopEnd=som.b;fonte.connect(g);fonte.start(0,som.ini)}
function para(){if(!fonte)return;const f=fonte,t=ctx.currentTime;fonte=null;f.g.gain.setValueAtTime(f.g.gain.value,t);f.g.gain.linearRampToValueAtTime(0,t+.35);f.stop(t+.4);f.onended=()=>f.g.disconnect()}
async function toca(){if(!quer||document.hidden||escolhendo)return;clearTimeout(espera);const n=vez;
  try{liga();if(!som){const r=await(abrindo??=monta(n));if(n!==vez)return;if(!som){som=r.s;minha=r.minha;base=r.base}abrindo=null}
    if(!quer||document.hidden)return;if(!fonte)comecaFonte();rampa(VOL,2.2);marca(toca1());pinta()}catch(e){if(n===vez)abrindo=null;console.warn(e)}}
function cala(d){marca(false);if(!ctx)return;rampa(0,d);clearTimeout(espera);espera=setTimeout(()=>ctx.suspend(),d*1000+80)}
const anota=()=>{try{localStorage.setItem('bio-musica',quer?'1':'0')}catch(e){}};

/* ---------- trocar pela música da pessoa ---------- */
const arq=Object.assign(document.createElement('input'),{type:'file',id:'arqmus',accept:'audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac',tabIndex:-1});arq.setAttribute('aria-hidden','true');arq.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';document.body.append(arq);
function escolhe(){usou=true;escolhendo=true;liga();arq.value='';arq.click();
  const volta=()=>setTimeout(()=>{if(!escolhendo)return;escolhendo=false;toca()},1500);addEventListener('focus',volta,{once:true})}      // fechou sem escolher: segue a que estava
arq.addEventListener('cancel',()=>{escolhendo=false;arq.blur();toca()});arq.addEventListener('change',()=>{escolhendo=false;arq.blur();const f=arq.files[0];if(f)usa(f);else toca()});
async function usa(f){const nome=f.name.replace(/\.[a-z0-9]{2,4}$/i,'').replace(/_+/g,' ').trim()||'Sua música',n=++vez;abrindo=null;usou=true;cartao('Abrindo a música',nome,'',30);
  try{liga();semMudo();const b=await f.arrayBuffer(),s=await abreDela(b);if(n!==vez)return;
    para();som=s;minha={nome,fica:false,corta:s.corta};quer=true;anota();dela=Promise.resolve({nome,b});await toca();
    minha.fica=await bd('readwrite',q=>q.put({nome,b},'dela')).then(()=>true,()=>false);if(n!==vez)return;if(minha.fica){dela=undefined;try{navigator.storage?.persist?.().catch(()=>0)}catch(e){}}pinta();await plataforma;if(n!==vez)return;
    if(edita)return salva();
    setTimeout(()=>{if(n===vez)cartao(tocando(),rotulo(),ARQUIVO?'Para levar no arquivo, toque em Salvar no arquivo':minha.fica?'Guardada neste aparelho':'Vale até fechar a página',ARQUIVO?14:8)},toca1()?0:700)}
  catch(e){if(n!==vez)return;console.warn(e);cartao(e.longo?'Este arquivo é longo demais':'Não consegui abrir este arquivo',e.longo?`Use um de até ${TETO/30} minutos`:'Use um MP3, M4A ou WAV','',8);toca()}}
/* tira a escolhida neste aparelho e volta para a da apresentação; quem pode editar também desfaz a que gravou */
async function original(){if(!minha&&base&&edita)return desfaz();vez++;abrindo=null;minha=null;dela=Promise.resolve(null);para();som=null;quer=true;anota();usou=true;bd('readwrite',q=>q.delete('dela')).catch(()=>0);await toca();pinta();estado()}

/* ---------- gravar a música na apresentação ---------- */
const plataforma=(async()=>{const c=window.claude;if(ARQUIVO||!c?.use)return null;const ate=p=>Promise.race([p,new Promise(r=>setTimeout(r,8000,null))]),[a,u]=await Promise.all([ate(c.use('artifact')),ate(c.use('user'))]);edita=!!a&&!!await u?.canEdit();return a})().catch(()=>null);
let fila=Promise.resolve();
const publica=f=>fila=fila.catch(()=>0).then(async()=>{const a=await plataforma;for(let i=0;;i++)try{return await a.publish(f)}catch(e){if(e?.code!=='upstream_error'||i)throw e;await new Promise(r=>setTimeout(r,900+Math.random()*900))}});
const falhou=e=>{console.warn('gravar',e?.code,e?.message);return/too_large|invalid_content/.test(e?.code)?'Grande demais para salvar na apresentação':e?.code==='conflict'?'A apresentação mudou nesse meio tempo. Troque de novo':'Não deu para salvar para todos. '+(toque?'Tente pelo computador, com o link privado':'Deixe o link privado, troque e compartilhe de novo')};
/* MP3 segue como veio; os outros formatos são convertidos aqui mesmo, no aparelho */
async function emMp3(b,anda){const u=new Uint8Array(b);if(u[0]===73&&u[1]===68&&u[2]===51||u[0]===255&&(u[1]&230)===226){const c=curto(b,480)||b;if(c.byteLength<12e6)return new Blob([c],{type:'audio/mpeg'})}
  const taxa=toque&&som?.buf.duration>150?24000:44100,q=mp4(b),a=await decodifica(new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,taxa),q?.b||curto(b)||b).catch(()=>som.buf),N=Math.min(a.length,TETO*a.sampleRate),pega=k=>a.getChannelData(k).slice(0,N);
  const e=pega(0),d=a.numberOfChannels>1?pega(1):null;return new Promise((ok,nao)=>{const w=new Worker('mp3.js');w.onerror=x=>{w.terminate();nao(Error(x.message||'conversão'))};w.onmessage=m=>{if(m.data.b){w.terminate();ok(m.data.b)}else anda(m.data.p)};
    w.postMessage({e,d,taxa:a.sampleRate,kb:a.sampleRate<32000?96:160},d?[e.buffer,d.buffer]:[e.buffer])})}
async function salva(){const n=vez,d=await lembra();if(!d||!minha||salvando)return;salvando=true;const diz=(i,s=30)=>{if(n===vez)cartao(tocando(),rotulo(),i,s)};
  try{if(ARQUIVO){diz('Montando o arquivo');await salvaArquivo(d);cartao('Arquivo novo baixado',d.nome,'Ele já abre com esta música. Use no lugar do anterior',12);return}
    diz('Salvando na apresentação');const m=await emMp3(d.b,p=>diz(`Salvando na apresentação: ${p}%`));await publica({'som/padrao.mp3':m,'som/padrao.json':JSON.stringify({nome:d.nome})});if(n!==vez)return;
    base=d.nome;ficha_=Promise.resolve({nome:d.nome});casa_=Promise.resolve({nome:d.nome,b:d.b});minha=null;dela=Promise.resolve(null);bd('readwrite',q=>q.delete('dela')).catch(()=>0);salvando=false;diz('Salva: toca para todos que abrirem o link',10)}
  catch(e){salvando=false;diz(falhou(e),12)}finally{salvando=false}}
async function desfaz(){const n=++vez;cartao('Voltando à trilha original','','Salvando na apresentação',30);try{await publica({'som/padrao.json':'{}','som/padrao.mp3':null})}catch(e){if(n===vez)cartao(tocando(),rotulo(),falhou(e),12);return}
  if(n!==vez)return;base=null;ficha_=casa_=Promise.resolve(null);abrindo=null;para();som=null;quer=true;anota();usou=true;await toca();pinta();cartao('Música ligada',rotulo(),'Volta a valer para todos que abrirem o link',8)}
/* arquivo sem internet: monta uma cópia dele com a música dentro e baixa */
async function salvaArquivo(d){const b=await new Promise((ok,nao)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>nao(r.error);r.readAsDataURL(new Blob([d.b]))});
  const h=window.__casca('window.__somPadrao='+JSON.stringify({nome:d.nome,b}).replace(/</g,'\\u003c')),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download='Apresentação Biologística 2027 interativa.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
/* no computador também dá para soltar o arquivo na página */
addEventListener('dragover',e=>{if([...e.dataTransfer?.types||[]].includes('Files'))e.preventDefault()});
addEventListener('drop',e=>{const l=[...e.dataTransfer?.files||[]];if(!l.length)return;e.preventDefault();const f=l.find(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name));if(f)pede(()=>usa(f))});

/* ---------- senha: só quem sabe troca a música. Liberada uma vez, vale até fechar a página ----------
   Aqui fica só o resumo da senha, não ela. A conferência é feita na própria página: evita troca por engano ou curiosidade, não é proteção para dado sigiloso.
   Para mudar a senha: gere outro SAL e o RESUMO com PBKDF2-SHA256, com VOLTAS repetições. */
const SAL='e944ff37c4e53aefeeb2558d9fa592a4',RESUMO='fd418eba4df956bdd621bd5668332c07ecd86ac18e10d280e85c492b9922d92a',VOLTAS=300000;let livre=false,segue=null;
const hexa=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
async function confere(t){const S=crypto.subtle,k=await S.importKey('raw',new TextEncoder().encode(t),'PBKDF2',false,['deriveBits']),b=await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hexa(SAL),iterations:VOLTAS},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===RESUMO}
function pede(f){if(livre)return f();cartao('Trocar música','','Digite a senha para trocar',90);segue=f;ct.querySelector('div').hidden=true;fs.hidden=false;cs.value='';ct.style.visibility='visible';cs.focus({preventScroll:true})}
async function libera(){const t=cs.value.trim(),i=ct.querySelector('i'),f=segue;if(!t||!f||fs.dataset.vendo)return;fs.dataset.vendo=1;let ok=false,erro='Senha incorreta. Tente de novo';try{ok=await confere(t)}catch(e){console.warn(e);erro='Este navegador não conseguiu conferir a senha'}delete fs.dataset.vendo;if(segue!==f)return;
  if(!ok){i.textContent=erro;cs.value='';cs.focus({preventScroll:true});return}livre=true;cs.blur();cartao('Senha correta','','Toque em Trocar música se a escolha não abrir',10);f()}

/* ---------- cartão: aparece quando a pessoa mexe na música e some sozinho ---------- */
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#cmus#cmus{position:absolute;right:72px;bottom:98px;z-index:15;display:flex;align-items:center;gap:1.1em;padding:.7em .8em .7em 1.1em;border-radius:.38em;background:var(--LU);color:var(--NO);font-size:26px;line-height:1.3;visibility:hidden;box-shadow:0 .5em 1.8em rgba(20,4,10,.5);pointer-events:auto}
#palco #cmus#cmus.nacapa{bottom:auto;top:56px;background:var(--NO);color:var(--LU)}#palco #cmus#cmus.nacapa :is(.ori,i){color:var(--LU2)}#palco #cmus#cmus.nacapa .sal{background:var(--LU);color:var(--NO)}#cmus#cmus p{margin:0;min-width:0;color:inherit}#cmus#cmus b,#cmus#cmus span,#cmus#cmus i{display:block;font-style:normal;color:inherit}#cmus#cmus b{font-weight:680}#cmus#cmus span{max-width:17em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cmus#cmus i{font-size:.86em;color:#6b3a42;max-width:25em}#cmus#cmus :empty:not(input){display:none}
#cmus#cmus div{display:flex;gap:.4em;flex:none}#cmus#cmus button{min-height:2.3em;padding:0 .9em;border-radius:.3em;font-size:1em;font-weight:620;white-space:nowrap;color:var(--NO)}#cmus#cmus .esc{background:var(--VM);color:var(--LU)}#cmus#cmus .sal{background:var(--NO);color:var(--LU)}#cmus#cmus [hidden]{display:none}
#cmus#cmus form{display:flex;gap:.4em;flex:none;margin:0}#cmus#cmus input{width:7em;min-height:2.3em;padding:0 .7em;border:2px solid var(--BR);border-radius:.3em;background:#fff;color:var(--NO);font:inherit;letter-spacing:.12em;-webkit-text-security:disc;user-select:text;-webkit-user-select:text}#cmus#cmus .lib{background:var(--VM);color:var(--LU)}#palco #cmus#cmus.nacapa .fec{color:var(--LU)}
@media(hover:hover) and (pointer:fine){#cmus#cmus .ori:hover{color:var(--VM)}}
html.toque #palco #cmus#cmus{font-size:32px;bottom:104px}html.toque #palco #cmus#cmus.nacapa{bottom:auto}
#cel #cmus#cmus{left:12px;right:12px;top:68px;bottom:auto;font-size:16px;display:block;padding:13px 14px 14px}#cel #cmus#cmus p{padding-bottom:11px}#cel #cmus#cmus span{max-width:none}#cel #cmus#cmus :is(div,form){flex-wrap:wrap;gap:8px}#cel #cmus#cmus input{flex:1 1 100%;min-height:46px}#cel #cmus#cmus button{flex:1 1 auto;min-height:46px;padding:0 .75em}`}));
const ct=document.createElement('div');ct.id='cmus';ct.dataset.dedo=ct.dataset.som='';ct.setAttribute('role','group');ct.setAttribute('aria-label','Música de fundo');
ct.innerHTML='<p role="status"><b></b><span></span><i></i></p><div><button type="button" class="esc">Trocar música</button><button type="button" class="sal"></button><button type="button" class="ori"></button></div><form hidden autocomplete="off"><input type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="32" aria-label="Senha para trocar a música"><button type="submit" class="lib">Liberar</button><button type="button" class="fec">Cancelar</button></form>';
const fs=ct.querySelector('form'),cs=fs.querySelector('input');fs.addEventListener('submit',e=>{e.preventDefault();libera()});fs.querySelector('.fec').addEventListener('click',()=>{segue=null;cs.blur();clearTimeout(some);G.to(ct,{autoAlpha:0,duration:.25,overwrite:true})});
let some;const esconde=()=>{if(ct.matches(':hover')&&!toque){some=setTimeout(esconde,1200);return}G.to(ct,{autoAlpha:0,duration:.25,overwrite:true})};
function cartao(t,a='',i='',dura=6){const pe=R.classList.contains('pe'),pai=document.querySelector(pe?'#cel':'#palco');segue=null;fs.hidden=true;ct.querySelector('div').hidden=false;if(ct.parentNode!==pai)pai.append(ct);ct.classList.toggle('nacapa',window.motor?.atual?.id==='capa');
  ct.querySelector('b').textContent=t;ct.querySelector('span').textContent=a;ct.querySelector('i').textContent=i;const s=ct.querySelector('.sal'),o=ct.querySelector('.ori');s.hidden=salvando||!minha||!(ARQUIVO||edita);s.textContent=ARQUIVO?'Salvar no arquivo':'Salvar na apresentação';o.hidden=salvando||!(minha||base&&edita);o.textContent=minha&&base?'Usar a da apresentação':'Usar a original';G.to(ct,{autoAlpha:1,duration:.25,overwrite:true});clearTimeout(some);some=setTimeout(esconde,dura*1000)}
const rotulo=()=>minha?minha.nome+(minha.corta?` (primeiros ${TETO/60} minutos)`:''):base||'Trilha da apresentação',tocando=()=>toca1()?'Tocando em repetição':quer?'Toque na tela para ouvir':'Música desligada';
const estado=()=>quer?cartao('Música ligada',rotulo()):cartao('Música desligada');
ct.querySelector('.esc').addEventListener('click',e=>{e.currentTarget.blur();pede(escolhe)});ct.querySelector('.ori').addEventListener('click',e=>{e.currentTarget.blur();original()});ct.querySelector('.sal').addEventListener('click',e=>{e.currentTarget.blur();salva()});

/* ---------- botões: qualquer elemento com data-musica mostra se ela está ligada ---------- */
export function pinta(){for(const b of document.querySelectorAll('[data-musica]')){b.setAttribute('aria-pressed',quer);const t=b.querySelector('span');if(t)t.textContent=quer?'Música ligada':'Música desligada'}}
export function alterna(){usou=true;quer=!quer;anota();if(quer){semMudo();toca()}else cala(.5);pinta();return quer}
/* se ela está ligada mas ainda não começou, o primeiro clique no botão começa */
export function botao(){if(quer&&!toca1()){usou=true;semMudo();toca()}else alterna();estado()}
/* "Trocar música": abre a escolha; se já houver uma trocada, mostra as saídas */
export function trocar(){minha||base&&edita?cartao(quer?'Música ligada':'Música desligada',rotulo(),'',10):pede(escolhe)}
document.querySelector('#som').addEventListener('click',botao);addEventListener('musica',botao);
for(const t of['pointerup','touchend','keydown'])addEventListener(t,e=>{if(t==='keydown'&&/^(s|Escape|Tab|Shift|Control|Alt|Meta)$/i.test(e.key)||e.target.closest?.('[data-musica],[data-som]'))return;usou=true;escolhendo=false;if(quer&&!toca1())toca()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>document.hidden?cala(.2):usou&&!escolhendo&&toca());
pinta();
/* baixa com calma, depois que a primeira tela já apareceu */
setTimeout(async()=>{const n=vez,[d,j]=await Promise.all([lembra(),ficha()]);if(n!==vez)return;if(j&&!base)base=j.nome;if(d)minha??={nome:d.nome,fica:true};else if(quer&&!navigator.connection?.saveData)(j?casa():trilha()).catch(()=>0)},3500);
window.musica={get ligada(){return quer},get estado(){return ctx?.state||'parada'},get tocando(){return toca1()},get volume(){return vol?.gain.value||0},get dura(){return som?.buf.duration},get laco(){return som&&{ini:som.ini,a:som.a,b:som.b,ganho:som.ganho,cortado:!!som.cortado}},get minha(){return minha},get base(){return base},get edita(){return edita},get som(){return som},trocar,usa:f=>pede(()=>usa(f)),original,salva};
