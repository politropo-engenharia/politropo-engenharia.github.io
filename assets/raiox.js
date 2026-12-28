// Raio-X interativo: lente sobre a célula em 3D, ligada ao simulador (conta.js)
{const s=document.getElementById('calculadora'),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),{P,abre,feito,atual}=Conta(s,i=>foca(P[i].pt));
// lente: a imagem tem duas metades (em cima por fora, embaixo por dentro) e a lente mostra a de baixo no mesmo quadro
const el=s.querySelector('#rx-c'),c=el.firstChild,x=c.getContext('2d'),W=1280,H=800,foto=new Image,v=document.createElement('video'),parado=matchMedia('(prefers-reduced-motion:reduce)').matches;let alvo=[...P[1].pt],l=[...alvo],mexeu=false;
Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none',src:'img/links/celula.mp4'});
const foca=p=>{mexeu=true;el.classList.add('m');alvo=[lim(p[0],0,1),lim(p[1],0,1)];if(parado)des(0)};
function des(t){if(!mexeu&&!parado)alvo=[.45+.3*Math.sin(t/2600),.48+.13*Math.sin(t/1700)];l=l.map((q,k)=>q+(alvo[k]-q)*(parado?1:.14));
  const f=v.readyState>1&&v.currentTime>0?v:foto,w=f.videoWidth||f.naturalWidth,h=(f.videoHeight||f.naturalHeight)/2;if(!w)return;
  const X=l[0]*W,Y=l[1]*H,r=W*(el.clientWidth<600?.19:.15);x.drawImage(f,0,0,w,h,0,0,W,H);x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();x.drawImage(f,0,h,w,h,0,0,W,H);x.restore();x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(X,Y,r,0,7);x.stroke();
  P.forEach((p,i)=>{const a=p.pt[0]*W,b=p.pt[1]*H,at=atual();x.beginPath();x.arc(a,b,i===at?17:12,0,7);x.fillStyle=i===at?'#4CC3DC':feito.has(i)?'#1E5BB8':'rgba(14,36,51,.85)';x.fill();x.lineWidth=3;x.strokeStyle=i===at?'#fff':'#4CC3DC';x.stroke()})}
const pos=e=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
el.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)foca(pos(e))};
el.onclick=e=>{const p=pos(e),i=P.findIndex(q=>Math.hypot(q.pt[0]-p[0],(q.pt[1]-p[1])*H/W)<.06);foca(p);if(i>=0)abre(i)};
foto.onload=()=>des(0);let vis=false;const q=t=>{if(!vis||document.hidden)return;des(t);requestAnimationFrame(q)},liga=()=>{if(vis&&!parado)requestAnimationFrame(q)};
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!foto.src)foto.src='img/links/celula.webp';const antes=vis;vis=e.isIntersecting;if(parado)return;if(vis&&!antes){v.play().catch(()=>{});liga()}else if(!vis)v.pause()},{rootMargin:'150px'}).observe(el);document.addEventListener('visibilitychange',liga)}
