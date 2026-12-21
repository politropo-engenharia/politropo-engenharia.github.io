// Politropo · comportamento comum a todas as páginas
// materiais grátis: o 1º download pede e-mail e telefone, envia ao e-mail da Politropo e libera todos neste navegador
const gd=document.getElementById('gate');if(gd){let alvo=null,liberado=false;try{liberado=!!localStorage.getItem('pt-lead')}catch(e){}
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-mat]');if(!a||liberado)return;e.preventDefault();alvo=a;gd.showModal()});
  gd.querySelector('.g-x').onclick=()=>gd.close();
  document.getElementById('fg').onsubmit=e=>{e.preventDefault();const f=e.target;
    fetch('https://formsubmit.co/ajax/politropoengineering@gmail.com',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'Download de material: '+alvo.dataset.mat,_template:'table',email:f.email.value,telefone:f.telefone.value,material:alvo.dataset.mat,pagina:location.pathname})}).catch(()=>{});
    liberado=true;try{localStorage.setItem('pt-lead',f.email.value)}catch(e){}gd.close();alvo.click()}}
const hd=document.getElementById('topo');addEventListener('scroll',()=>hd.classList.toggle('sc',scrollY>10),{passive:true});
const mb=document.querySelector('.menu'),menu=ab=>{document.body.classList.toggle('ab',ab);mb.setAttribute('aria-expanded',ab);mb.setAttribute('aria-label',ab?'Fechar menu':'Abrir menu')};mb.onclick=()=>menu(!document.body.classList.contains('ab'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('ab')){menu(false);mb.focus()}});
document.querySelectorAll('nav.pri a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('ab');mb.setAttribute('aria-expanded',false)}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv,.cota').forEach(el=>io.observe(el));
// abas de produtos na página inicial
const abre=t=>{document.querySelectorAll('.abas button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('.prods[id^=tab-]').forEach(p=>p.classList.toggle('v',p.id==='tab-'+t))};
document.querySelectorAll('.abas button').forEach(b=>b.onclick=()=>abre(b.dataset.t));
// envia um pedido: direto pelo serviço de formulários (FORM) ou, sem ele ou se falhar, pelo e-mail do cliente
async function enviar(assunto,texto,email,btn,diz){
  const url='https://formsubmit.co/ajax/politropoengineering@gmail.com';
  if(url){btn.disabled=true;diz('Enviando…');
    const ok=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:assunto,_template:'table',...(email&&{email}),message:texto}),signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():{}).then(j=>j.success===true||j.success==='true'||j.ok===true,()=>false); // FormSubmit responde 200 também quando ainda falta ativar
    btn.disabled=false;if(ok){diz('Pedido enviado. A Politropo responde pelo contato que você informou.');return true}}
  // links de e-mail muito longos são cortados: o texto grande vai copiado, para colar
  let corpo=texto,cabe=encodeURIComponent(texto).length<1800,cop=true;
  if(!cabe){cop=await navigator.clipboard.writeText(texto).then(()=>true,()=>false);corpo=cop?'[Cole aqui o documento copiado]':'[Copie o documento da página e cole aqui]'}
  diz((url?'O envio direto falhou. ':'')+'Abrimos o seu e-mail para politropoengineering@gmail.com. '+(cabe?'Confira e envie.':cop?'O documento foi copiado: cole na mensagem e envie.':'Copie o documento desta página, cole na mensagem e envie.')+' O pedido só chega depois que você enviar. Se nada abriu, escreva para esse endereço.');
  location.href='mailto:politropoengineering@gmail.com?subject='+encodeURIComponent(assunto)+'&body='+encodeURIComponent(corpo);return false}
const fv=document.getElementById('fv');if(fv)fv.onsubmit=async e=>{e.preventDefault();
  const d=new FormData(fv),t=[...d].filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');
  if(await enviar('Agendar visita - '+d.get('empresa'),t,d.get('email'),fv.querySelector('[type=submit]'),x=>{document.getElementById('av').textContent=x}))fv.reset()};
// cookies: nada de medição antes do "Aceitar"; quem rejeita depois de aceitar tem os cookies do Google apagados
const ck=document.querySelector('.ck'),MED='';let v=null;try{v=localStorage.getItem('ck')}catch(e){}
const medir=()=>{if(!MED||window.medindo)return;window.medindo=1;const s=document.createElement('script');s.async=true;
  if(MED.startsWith('G-')){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',MED,{anonymize_ip:true});s.src='https://www.googletagmanager.com/gtag/js?id='+MED}
  else{s.dataset.goatcounter='https://'+MED+'.goatcounter.com/count';s.src='https://gc.zgo.at/count.js'}
  document.head.append(s)};
const limpar=()=>{const h=location.hostname,ds=['',h,'.'+h,'.'+h.split('.').slice(h.startsWith('www.')?1:0).join('.')];
  document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>n.startsWith('_ga')).forEach(n=>ds.forEach(d=>{document.cookie=n+'=;max-age=0;path=/'+(d?';domain='+d:'')}))};
if(v==='a')medir();if(!v)ck.classList.add('v');
ck.querySelectorAll('button').forEach(b=>b.onclick=()=>{try{localStorage.setItem('ck',b.dataset.c)}catch(e){}ck.classList.remove('v');if(b.dataset.c==='a')medir();else{limpar();if(window.medindo)location.reload()}});
document.querySelectorAll('.ck-pref').forEach(b=>b.onclick=()=>{ck.classList.add('v');ck.querySelector('button').focus()});
