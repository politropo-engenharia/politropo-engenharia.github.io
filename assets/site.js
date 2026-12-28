// Politropo · comportamento comum a todas as páginas
// materiais grátis: o 1º download pede e-mail e telefone, envia ao e-mail da Politropo e libera todos neste navegador
const gd=document.getElementById('gate');if(gd){let alvo=null,liberado=false;try{liberado=!!localStorage.getItem('pt-lead')}catch(e){}
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-mat]');if(!a||liberado)return;e.preventDefault();alvo=a;gd.showModal()});
  gd.querySelector('.g-x').onclick=()=>gd.close();
  document.getElementById('fg').onsubmit=e=>{e.preventDefault();const f=e.target;
    fetch('https://script.google.com/macros/s/AKfycbzhw7DmI8kHhMn4cve4cWHjmVIGqsJhQ3tH0J5HZYGEyQZoZ99OP0sGGVrNi-Rb6MEDDw/exec',{method:'POST',keepalive:true,body:JSON.stringify({assunto:'Download de material: '+alvo.dataset.mat,email:f.email.value,mensagem:'telefone: '+f.telefone.value+'\nmaterial: '+alvo.dataset.mat+'\npagina: '+location.pathname})}).catch(()=>{});
    liberado=true;try{localStorage.setItem('pt-lead','1')}catch(e){}gd.close();alvo.click()}}
const hd=document.getElementById('topo');addEventListener('scroll',()=>hd.classList.toggle('sc',scrollY>10),{passive:true});
const mb=document.querySelector('.menu'),menu=ab=>{document.body.classList.toggle('ab',ab);mb.setAttribute('aria-expanded',ab);mb.setAttribute('aria-label',ab?'Fechar menu':'Abrir menu')};mb.onclick=()=>menu(!document.body.classList.contains('ab'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('ab')){menu(false);mb.focus()}});
document.querySelectorAll('nav.pri a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('ab');mb.setAttribute('aria-expanded',false)}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv,.cota').forEach(el=>io.observe(el));
// envia um pedido: direto pelo script do Google (FORM), sem cabeçalhos porque ele não aceita a consulta prévia (CORS) ou, sem ele ou se falhar, pelo e-mail do cliente
async function enviar(assunto,texto,email,btn,diz){
  const url='https://script.google.com/macros/s/AKfycbzhw7DmI8kHhMn4cve4cWHjmVIGqsJhQ3tH0J5HZYGEyQZoZ99OP0sGGVrNi-Rb6MEDDw/exec';
  if(url){btn.disabled=true;diz('Enviando…');
    const ok=await fetch(url,{method:'POST',body:JSON.stringify({assunto,email,mensagem:texto}),signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():{}).then(j=>j.success===true,()=>false);
    btn.disabled=false;if(ok){diz('Pedido enviado. A Politropo responde pelo contato que você informou.');return true}}
  // links de e-mail muito longos são cortados: o texto grande vai copiado, para colar
  let corpo=texto,cabe=encodeURIComponent(texto).length<1800,cop=true;
  if(!cabe){cop=await navigator.clipboard.writeText(texto).then(()=>true,()=>false);corpo=cop?'[Cole aqui o documento copiado]':'[Copie o documento da página e cole aqui]'}
  diz((url?'O envio direto falhou. ':'')+'Abrimos o seu e-mail para politropoengineering@gmail.com. '+(cabe?'Confira e envie.':cop?'O documento foi copiado: cole na mensagem e envie.':'Copie o documento desta página, cole na mensagem e envie.')+' O pedido só chega depois que você enviar. Se nada abriu, escreva para esse endereço.');
  location.href='mailto:politropoengineering@gmail.com?subject='+encodeURIComponent(assunto)+'&body='+encodeURIComponent(corpo);return false}
const fv=document.getElementById('fv');if(fv)fv.onsubmit=async e=>{e.preventDefault();
  const ped=window.pedidoMontado?window.pedidoMontado():'';if(ped===null){document.getElementById('av').textContent='Escolha ao menos um item antes de enviar.';return}
  const d=new FormData(fv),t=(ped?ped+'\n\nDados da fábrica:\n':'')+[...d].filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');
  if(await enviar('Proposta: '+d.get('produto')+' - '+d.get('empresa'),t,d.get('email'),fv.querySelector('[type=submit]'),x=>{document.getElementById('av').textContent=x})){try{sessionStorage.removeItem('pt-conta')}catch(e){}
    const o=document.createElement('div');o.className='vis feito';o.tabIndex=-1;o.innerHTML='<h3>Pedido enviado</h3><p>A Politropo recebeu os seus dados.</p><ol><li>Analisamos o seu pedido.</li><li>Respondemos no e-mail <b></b> com a confirmação do serviço, do valor e da data.</li><li>O trabalho só começa depois que você aceitar.</li></ol>';o.querySelector('b').textContent=d.get('email');const ps=fv.closest('.psc');if(ps){ps.replaceChildren(o);document.querySelector('.pas').hidden=true}else fv.replaceWith(o);o.focus();o.scrollIntoView({block:'center'})}};
// leva para a mensagem a conta de perdas feita na página inicial
if(fv){let k='';try{k=sessionStorage.getItem('pt-conta')||''}catch(e){}if(k&&!fv.elements.msg.value){fv.elements.msg.value=k;fv.elements.msg.rows=8}}
// módulo já escolhido no formulário e barra de pedido no celular: aparece depois do topo e some no formulário
document.querySelectorAll('a[data-mod]').forEach(a=>a.addEventListener('click',()=>{fv.elements.produto.value=a.dataset.mod}));
const bm=document.querySelector('.bar-m');if(bm){let topo=true,fim=false;const at=()=>bm.classList.toggle('v',!topo&&!fim);
  new IntersectionObserver(([e])=>{topo=e.isIntersecting;at()}).observe(document.querySelector('.ph'));
  new IntersectionObserver(([e])=>{fim=e.isIntersecting||e.boundingClientRect.top<0;at()}).observe(document.getElementById('contratar'))}
// cookies: nada de medição antes do "Aceitar"; quem rejeita depois de aceitar tem os cookies do Google apagados
const ck=document.querySelector('.ck'),MED='';let v=null;try{v=localStorage.getItem('ck')}catch(e){}
const medir=()=>{if(!MED||window.medindo)return;window.medindo=1;const s=document.createElement('script');s.async=true;
  if(MED.startsWith('G-')){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',MED,{anonymize_ip:true});s.src='https://www.googletagmanager.com/gtag/js?id='+MED}
  else{s.dataset.goatcounter='https://'+MED+'.goatcounter.com/count';s.src='https://gc.zgo.at/count.js'}
  document.head.append(s)};
const limpar=()=>{const h=location.hostname,ds=['',h,'.'+h,'.'+h.split('.').slice(h.startsWith('www.')?1:0).join('.')];
  document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>n.startsWith('_ga')).forEach(n=>ds.forEach(d=>{document.cookie=n+'=;max-age=0;path=/'+(d?';domain='+d:'')}))};
if(MED&&v==='a')medir();if(MED&&!v)ck.classList.add('v'); // sem medição não há cookie nenhum, então não há o que perguntar
if(ck)ck.querySelectorAll('button').forEach(b=>b.onclick=()=>{try{localStorage.setItem('ck',b.dataset.c)}catch(e){}ck.classList.remove('v');if(b.dataset.c==='a')medir();else{limpar();if(window.medindo)location.reload()}});
document.querySelectorAll('.ck-pref').forEach(b=>b.onclick=()=>{ck.classList.add('v');ck.querySelector('button').focus()});
