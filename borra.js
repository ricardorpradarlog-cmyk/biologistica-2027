/* borra.js: desfoque para telas de desenho no Safari, que ignora o filter do canvas. Chame depois de desenhar, com o mesmo raio do blur().
   Três médias móveis seguidas dão o mesmo resultado do desfoque gaussiano. Onde o filter existe, não faz nada. */
export function borra(g,r){if('filter' in g)return;const w=g.canvas.width,h=g.canvas.height,im=g.getImageData(0,0,w,h),d=im.data,n=w*h;let a=new Float32Array(n*4),b=new Float32Array(n*4);
  for(let i=0;i<n*4;i+=4){const k=d[i+3]/255;a[i]=d[i]*k;a[i+1]=d[i+1]*k;a[i+2]=d[i+2]*k;a[i+3]=d[i+3]}
  const k=Math.max(1,Math.round((Math.sqrt(4*r*r+1)-1)/2)),t=1/(2*k+1);
  /* uma passada: média em linha, com a borda repetida */
  const passa=(de,para,m,mm,s,ss)=>{for(let y=0;y<mm;y++)for(let c=0;c<4;c++){const o=y*ss+c,u=o+(m-1)*s;let v=de[o]*(k+1);for(let i=1;i<=k;i++)v+=de[o+Math.min(m-1,i)*s];for(let x=0;x<m;x++){const p=o+x*s;para[p]=v*t;v+=de[Math.min(u,p+(k+1)*s)]-de[Math.max(o,p-k*s)]}}};
  for(let i=0;i<3;i++){passa(a,b,w,h,4,w*4);passa(b,a,h,w,w*4,4)}
  for(let i=0;i<n*4;i+=4){const v=a[i+3],q=v>.01?255/v:0;d[i]=a[i]*q;d[i+1]=a[i+1]*q;d[i+2]=a[i+2]*q;d[i+3]=v}
  g.putImageData(im,0,0)}
