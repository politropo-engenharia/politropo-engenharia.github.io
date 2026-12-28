// Raio-X interativo: conta de perdas com os números do visitante e lente sobre a célula em 3D
{const D=22,R=n=>'R$\u00a0'+Math.round(n).toLocaleString('pt-BR'),lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// [nome, explicação, ponto na cena, [[campo, inicial, mín., máx., passo]], conta por mês]
const P=[['Espera','Pessoas ou peças paradas à espera da próxima etapa são tempo já pago.',[.078,.61],[['Pessoas esperando',2,1,20,1],['Minutos de espera por dia',30,5,240,5],['Custo por hora de cada pessoa (R$)',25,5,150,1]],(a,b,c)=>a*b/60*c*D],
['Parada','Máquina sem manutenção para na pior hora e segura a linha inteira.',[.5,.715],[['Minutos parados por dia',30,5,480,5],['Custo da hora parada (R$)',80,10,2000,10]],(a,b)=>a/60*b*D],
['Refugo','Peça refeita gasta material e tempo duas vezes.',[.29,.612],[['Peças perdidas por dia',10,1,500,1],['Custo de cada peça (R$)',12,1,500,1]],(a,b)=>a*b*D],
['Energia','Vedação gasta deixa o ar comprimido escapar o dia todo.',[.2875,.26],[['Gasto mensal com ar comprimido (R$)',2000,100,50000,100],['Parte perdida em vazamentos (%)',20,0,60,1]],(a,b)=>a*b/100],
['Estoque','Material parado prende dinheiro que poderia render ou pagar contas.',[.54,.46],[['Valor parado em estoque (R$)',50000,1000,1000000,1000],['Custo do dinheiro por mês (%)',1.5,.1,6,.1]],(a,b)=>a*b/100]];
const s=document.getElementById('calculadora'),$=q=>s.querySelector(q),val=P.map(p=>p[3].map(c=>c[1])),feito=new Set;let at=1;
const conta=i=>P[i][4](...val[i]);
const bts=P.map((p,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=p[0]+'<small></small>';b.onclick=()=>abre(i,1);$('.rx-b').append(b);return b});
function soma(){const l=[...feito].sort(),t=l.reduce((a,i)=>a+conta(i),0);bts.forEach((b,i)=>{b.setAttribute('aria-pressed',i===at);b.lastChild.textContent=feito.has(i)?R(conta(i))+'/mês':'Calcular'});
  $('#rx-n').textContent=l.length?'Soma de '+l.length+' de 5 perdas':'Mova os controles para começar a soma';$('#rx-t').firstChild.data=R(t);$('#rx-a').textContent=l.length?R(t*12)+' por ano':'';
  try{l.length?sessionStorage.setItem('pt-conta','Conta feita no site (estimativa):\n'+l.map(i=>'- '+P[i][0]+': '+R(conta(i))+' por mês ('+P[i][3].map((c,k)=>c[0]+': '+val[i][k].toLocaleString('pt-BR')).join('; ')+')').join('\n')+'\nSoma: '+R(t)+' por mês'):sessionStorage.removeItem('pt-conta')}catch(e){}}
function abre(i,lente){at=i;const f=$('.rx-f');f.innerHTML='<h3></h3><p></p>'+P[i][3].map((c,k)=>'<div class="rx-l"><label for="rx-'+k+'">'+c[0]+'</label><input type="number" inputmode="decimal" id="rx-'+k+'" min="0" max="'+c[3]*10+'" step="any"><input type="range" aria-label="'+c[0]+'" min="'+c[2]+'" max="'+c[3]+'" step="'+c[4]+'"></div>').join('')+'<div class="rx-r"><span>Esta perda, por mês</span><b></b></div>';
  f.querySelector('h3').textContent=P[i][0];f.querySelector('p').textContent=P[i][1];const r=f.querySelector('.rx-r b'),most=()=>r.textContent=R(conta(i));
  f.querySelectorAll('.rx-l').forEach((l,k)=>{const [n,g]=l.querySelectorAll('input');n.value=g.value=val[i][k];const muda=v=>{val[i][k]=lim(+v||0,0,P[i][3][k][3]*10);feito.add(i);most();soma()};
    g.oninput=()=>{n.value=g.value;muda(g.value)};n.oninput=()=>{g.value=n.value;muda(n.value)};n.onblur=()=>n.value=val[i][k]});
  most();soma();if(lente)foca(P[i][2])}
// lente: a imagem tem duas metades (em cima por fora, embaixo por dentro) e a lente mostra a de baixo no mesmo quadro
const el=$('#rx-c'),c=el.firstChild,x=c.getContext('2d'),W=1280,H=800,foto=new Image,v=document.createElement('video'),parado=matchMedia('(prefers-reduced-motion:reduce)').matches;let alvo=[...P[1][2]],l=[...alvo],mexeu=false;
Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none',src:'img/links/celula.mp4'});
const foca=p=>{mexeu=true;el.classList.add('m');alvo=[lim(p[0],0,1),lim(p[1],0,1)];if(parado)des(0)};
function des(t){if(!mexeu&&!parado)alvo=[.45+.3*Math.sin(t/2600),.48+.13*Math.sin(t/1700)];l=l.map((q,k)=>q+(alvo[k]-q)*(parado?1:.14));
  const f=v.readyState>1&&v.currentTime>0?v:foto,w=f.videoWidth||f.naturalWidth,h=(f.videoHeight||f.naturalHeight)/2;if(!w)return;
  const X=l[0]*W,Y=l[1]*H,r=W*(el.clientWidth<600?.19:.15);x.drawImage(f,0,0,w,h,0,0,W,H);x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();x.drawImage(f,0,h,w,h,0,0,W,H);x.restore();x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(X,Y,r,0,7);x.stroke();
  P.forEach((p,i)=>{const a=p[2][0]*W,b=p[2][1]*H;x.beginPath();x.arc(a,b,i===at?17:12,0,7);x.fillStyle=i===at?'#4CC3DC':feito.has(i)?'#1E5BB8':'rgba(14,36,51,.85)';x.fill();x.lineWidth=3;x.strokeStyle=i===at?'#fff':'#4CC3DC';x.stroke()})}
const pos=e=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
el.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)foca(pos(e))};
el.onclick=e=>{const p=pos(e),i=P.findIndex(q=>Math.hypot(q[2][0]-p[0],(q[2][1]-p[1])*H/W)<.06);foca(p);if(i>=0)abre(i,1)};
foto.onload=()=>des(0);let vis=false;const q=t=>{if(!vis||document.hidden)return;des(t);requestAnimationFrame(q)},liga=()=>{if(vis&&!parado)requestAnimationFrame(q)};
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!foto.src)foto.src='img/links/celula.webp';const antes=vis;vis=e.isIntersecting;if(parado)return;if(vis&&!antes){v.play().catch(()=>{});liga()}else if(!vis)v.pause()},{rootMargin:'150px'}).observe(el);document.addEventListener('visibilitychange',liga);
abre(1)}
