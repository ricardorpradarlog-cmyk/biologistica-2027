/* mp3.js: transforma em MP3, fora da tela principal, a música que o dono grava na apresentação (som.js). Assim ela toca em qualquer aparelho e o link pode ser aberto fora da empresa.
   Entra {e,d,taxa,kb}: canal esquerdo, canal direito (ou nada), amostras por segundo e qualidade. Sai {p} com o andamento e, no fim, {b} com o arquivo. */
importScripts('lib/lame.min.js');
const inteiro=x=>{const y=new Int16Array(x.length);for(let i=0;i<x.length;i++){const v=x[i]<-1?-1:x[i]>1?1:x[i];y[i]=v*32767}return y};
onmessage=m=>{const{e,d,taxa,kb}=m.data,c=new lamejs.Mp3Encoder(d?2:1,taxa,kb),s=[],P=1152*24;
  for(let i=0,k=0;i<e.length;i+=P,k++){const a=inteiro(e.subarray(i,i+P)),r=d?c.encodeBuffer(a,inteiro(d.subarray(i,i+P))):c.encodeBuffer(a);if(r.length)s.push(new Uint8Array(r));if(k%6===5)postMessage({p:Math.round(i/e.length*100)})}
  const f=c.flush();if(f.length)s.push(new Uint8Array(f));postMessage({b:new Blob(s,{type:'audio/mpeg'})})};
