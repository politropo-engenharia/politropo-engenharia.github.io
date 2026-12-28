// Simulador de perdas. Os campos de "Mais variáveis" começam neutros: só mudam a conta quando a pessoa mexe
function Conta(s,aoEscolher){
const R=n=>'R$\u00a0'+Math.round(n).toLocaleString('pt-BR'),N=n=>n.toLocaleString('pt-BR'),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),$=q=>s.querySelector(q);
// campo: [nome, inicial, mín., máx. do controle, passo, limite digitado (se não houver, 10 vezes o máx.)]
const G=[['Dias de produção por mês',22,1,31,1,31],['Turnos por dia',1,1,3,1,3],['Faturamento por mês, opcional (R$)',0,0,1000000,5000]],g=G.map(c=>c[1]);
// perda: n nome, d explicação, pt ponto na cena, c campos principais, m mais variáveis, f conta por mês (T = turnos no mês, D = dias)
const P=[{n:'Espera',d:'Pessoas ou peças paradas à espera da próxima etapa são tempo já pago.',pt:[.078,.61],
 c:[['Pessoas esperando',2,1,20,1],['Minutos de espera por turno',30,5,240,5,720],['Custo por hora de cada pessoa (R$)',25,5,150,1]],
 m:[['Encargos, se não estiverem no custo (%)',0,0,120,5,200],['Horas extras por mês para cobrir o atraso',0,0,200,1],['Custo de cada hora extra (R$)',40,5,250,1]],
 f:([a,b,c,d,e,h],T)=>a*b/60*c*(1+d/100)*T+e*h},
{n:'Parada',d:'Máquina sem manutenção para na pior hora e segura a linha inteira.',pt:[.5,.715],
 c:[['Minutos parados por turno, em cada máquina',30,5,480,5,720],['Custo da hora parada (R$)',80,10,2000,10]],
 m:[['Máquinas que param',1,1,20,1],['Trocas de ferramenta por turno',0,0,20,1],['Minutos em cada troca',30,1,180,1,720],['Consertos de urgência por mês (R$)',0,0,30000,100]],
 f:([a,b,c,d,e,h],T)=>(a*c+d*e)/60*b*T+h},
{n:'Refugo',d:'Peça refeita gasta material e tempo duas vezes.',pt:[.29,.612],
 c:[['Peças perdidas por turno',10,1,500,1],['Custo de cada peça (R$)',12,1,500,1]],
 m:[['Valor recuperado com a sucata (%)',0,0,100,1,100],['Peças refeitas por turno',0,0,500,1],['Minutos para refazer cada peça',10,1,120,1,720],['Custo da hora de quem refaz (R$)',25,5,150,1]],
 f:([a,b,c,d,e,h],T)=>(a*b*(1-c/100)+d*e/60*h)*T},
{n:'Energia',d:'Vedação gasta deixa o ar comprimido escapar o dia todo.',pt:[.2875,.26],
 c:[['Gasto mensal com ar comprimido (R$)',2000,100,50000,100],['Parte perdida em vazamentos (%)',20,0,60,1,100]],
 m:[['Potência ligada sem produzir (kW)',0,0,200,1],['Horas por dia ligada sem produzir',2,0,24,.5,24],['Preço do kWh (R$)',.8,.1,2,.01]],
 f:([a,b,c,d,e],T,D)=>a*b/100+c*d*e*D},
{n:'Estoque',d:'Material parado prende dinheiro que poderia render ou pagar contas.',pt:[.54,.46],
 c:[['Valor parado em estoque (R$)',50000,1000,1000000,1000],['Custo do dinheiro por mês (%)',1.5,.1,6,.1,100]],
 m:[['Aluguel de espaço para estoque, por mês (R$)',0,0,50000,100],['Material vencido ou danificado por ano (%)',0,0,50,1,100]],
 f:([a,b,c,d])=>a*b/100+c+a*d/1200}];
P.forEach(p=>{p.t=[...p.c,...p.m];p.v=p.t.map(c=>c[1])});
const feito=new Set,conta=i=>P[i].f(P[i].v,g[0]*g[1],g[0]);let at=1,mais=false;
const linha=(c,id)=>'<div class="rx-l"><label for="'+id+'">'+c[0]+'</label><input type="number" inputmode="decimal" id="'+id+'" min="0" max="'+(c[5]||c[3]*10)+'" step="any"><input type="range" aria-label="'+c[0]+'" min="'+c[2]+'" max="'+c[3]+'" step="'+c[4]+'"></div>';
const liga=(raiz,cs,v,mudou)=>raiz.querySelectorAll('.rx-l').forEach((l,k)=>{const [n,r]=l.querySelectorAll('input');n.value=r.value=v[k];const muda=x=>{v[k]=lim(+x||0,0,cs[k][5]||cs[k][3]*10);mudou()};
  r.oninput=()=>{n.value=r.value;muda(r.value)};n.oninput=()=>{r.value=n.value;muda(n.value)};n.onblur=()=>n.value=v[k]});
const bts=P.map((p,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=p.n+'<small></small>';b.onclick=()=>{abre(i);aoEscolher(i)};$('.rx-b').append(b);return b});
const se=$('.rx-e input');
function soma(){const l=[...feito].sort((a,b)=>conta(b)-conta(a)),t=l.reduce((a,i)=>a+conta(i),0),q=+se.value;
  bts.forEach((b,i)=>{b.setAttribute('aria-pressed',i===at);b.lastChild.textContent=feito.has(i)?R(conta(i)):'Calcular'});$('.rx-r b').textContent=R(conta(at));
  $('.rx-gs').textContent=N(g[0])+(g[0]===1?' dia, ':' dias, ')+N(g[1])+(g[1]===1?' turno':' turnos');
  $('.rx-n').textContent=l.length?'Soma de '+l.length+' de 5 perdas':'Mova os controles para começar a soma';$('.rx-t').firstChild.data=R(t);
  $('.rx-a').textContent=t?R(t*12)+' por ano'+(g[2]?', ou '+N(Math.round(t/g[2]*1000)/10)+'% do faturamento':''):'';
  $('.rx-d').innerHTML=l.length>1&&t?l.map(i=>{const p=Math.round(conta(i)/t*100);return'<li><span>'+P[i].n+'</span><span><u style="width:'+p+'%"></u></span><em>'+p+'%</em></li>'}).join(''):'';
  $('.rx-e').hidden=$('.rx-sh').hidden=!t;$('.rx-e output').textContent=q+'%';$('.rx-e p').textContent=q?R(t*q/100)+' por mês a menos de perda, nesta simulação.':'Mova para testar. A porcentagem é você quem escolhe.';
  try{t?sessionStorage.setItem('pt-conta','Conta feita no site (simulação com os meus números):\n'+l.map(i=>'- '+P[i].n+': '+R(conta(i))+' por mês ('+P[i].t.map((c,k)=>k<P[i].c.length||P[i].v[k]!==c[1]?c[0]+': '+N(P[i].v[k]):'').filter(Boolean).join('; ')+')').join('\n')+'\nProdução: '+$('.rx-gs').textContent+(g[2]?'; faturamento por mês: '+R(g[2]):'')+'\nSoma: '+R(t)+' por mês'):sessionStorage.removeItem('pt-conta')}catch(e){}}
function abre(i){at=i;const p=P[i],f=$('.rx-f');f.innerHTML='<h3>'+p.n+'</h3><p>'+p.d+'</p>'+p.c.map((c,k)=>linha(c,'rx-'+k)).join('')+'<details class="rx-m"'+(mais?' open':'')+'><summary>Mais variáveis ('+p.m.length+')</summary>'+p.m.map((c,k)=>linha(c,'rx-'+(k+p.c.length))).join('')+'</details><div class="rx-r"><span>Esta perda, por mês</span><b></b></div>';
  f.querySelector('details').ontoggle=e=>mais=e.target.open;liga(f,p.t,p.v,()=>{feito.add(i);soma()});soma()}
$('.rx-g0').insertAdjacentHTML('beforeend',G.map((c,k)=>linha(c,'rx-g'+k)).join(''));liga($('.rx-g0'),G,g,()=>soma());se.oninput=soma;
const cp=$('.rx-sh');cp.onclick=async()=>{const l=[...feito],t=l.reduce((a,i)=>a+conta(i),0),x='Simulação das perdas da minha fábrica: '+R(t)+' por mês.\n'+l.map(i=>'- '+P[i].n+': '+R(conta(i))).join('\n')+'\nFaça a sua: https://politropo.com.br/links.html#simulador';
  let ok='Resultado copiado';try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:x});ok='Compartilhar o resultado'}else await navigator.clipboard.writeText(x);window.medida?.('Compartilhou a simulação')}catch(e){ok=e.name==='AbortError'?'Compartilhar o resultado':'Não foi possível copiar'}
  cp.textContent=ok;setTimeout(()=>cp.textContent='Compartilhar o resultado',2500)};
abre(1);return{P,abre,feito,atual:()=>at}}
