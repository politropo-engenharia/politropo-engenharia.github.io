(()=>{let L,S;try{L=localStorage;S=sessionStorage}catch(e){return}let nao=L.getItem('pt-nm')==='1',v='',nova=0;
const bt=document.getElementById('nm');if(bt){const diz=()=>{bt.textContent=nao?'Voltar a contar as minhas visitas':'Não contar as minhas visitas';document.getElementById('nm-s').textContent=nao?'As visitas feitas neste navegador não são contadas.':''};diz();
  bt.onclick=()=>{nao=!nao;try{nao?L.setItem('pt-nm','1'):L.removeItem('pt-nm')}catch(e){}diz()}}
if(nao||navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!/^(www\.)?politropo\.com\.br$/.test(location.hostname))return;
try{v=S.getItem('pt-v');if(!v){v=Math.random().toString(36).slice(2,10);S.setItem('pt-v',v);nova=1}}catch(e){return}
let h='';try{h=new URL(document.referrer).hostname.replace(/^(www|l|lm|m)\./,'')}catch(e){}
const o=/instagram/i.test(h+navigator.userAgent)?'Instagram':/(^|\.)google\./.test(h)?'Google':!h?'Direto':/politropo\.com\.br$/.test(h)?'Site':h.slice(0,60);
let s=0,abriu=1,rol=0,ult=Date.now(),f={};const uma=new Set,viu=()=>{ult=Date.now()};
const conta=(n,so1)=>{if(so1&&uma.has(n))return;uma.add(n);n=n.slice(0,80);f[n]=(f[n]||0)+1};window.medida=conta;
['pointerdown','pointermove','keydown','scroll','touchstart'].forEach(t=>addEventListener(t,viu,{passive:true}));
addEventListener('scroll',()=>{const d=document.documentElement;rol=Math.max(rol,Math.min(100,Math.round((scrollY+innerHeight)/d.scrollHeight*100)))},{passive:true});
setInterval(()=>{if(!document.hidden&&Date.now()-ult<60000)s++},1000); // só conta com a página à vista e a pessoa ativa no último minuto
const envia=()=>{if(!nao&&(abriu||s||Object.keys(f).length)){navigator.sendBeacon('https://script.google.com/macros/s/AKfycbzhw7DmI8kHhMn4cve4cWHjmVIGqsJhQ3tH0J5HZYGEyQZoZ99OP0sGGVrNi-Rb6MEDDw/exec',JSON.stringify({visita:{v,nova,p:location.pathname.replace(/^\/|(index)?(\.html)?$/g,'')||'inicio',o,d:matchMedia('(max-width:860px)').matches?'Celular':'Computador',s,r:rol,abriu,f}}));nova=abriu=s=0;f={}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)envia();else viu()});addEventListener('pagehide',envia);
addEventListener('click',e=>{const a=e.target.closest?.('a,summary,button,.rx-b button');if(!a)return;const h=a.getAttribute('href')||'';
  if(a.dataset.mat){conta(e.defaultPrevented?'Abriu o cadastro de materiais':'Baixou: '+a.dataset.mat)}
  else if(a.matches('.ia-ab'))conta('Abriu a conversa com o engenheiro');
  else if(h.startsWith('mailto:'))conta('Clicou no e-mail');else if(h.includes('instagram.com'))conta('Foi ao Instagram');
  else if(/#contratar$/.test(h)||h.includes('monte-seu-servico'))conta('Clicou em solicitar');
  else if(a.dataset.pac)conta('Escolheu serviço: '+(a.querySelector('small')||a.firstChild).textContent.trim());
  else if(a.matches('.faq summary'))conta('Abriu dúvida: '+a.textContent.trim())});
addEventListener('input',e=>{if(e.target.closest?.('.rx-p,.rx-q'))conta('Usou o simulador de perdas',1);else if(e.target.closest?.('.oee'))conta('Usou o medidor de OEE',1);else if(e.target.closest?.('#fv'))conta('Começou o formulário de proposta',1)})})();
