// Politropo · comportamento comum a todas as páginas
// materiais grátis: o 1º download pede e-mail, telefone e Instagram (opcional), envia ao e-mail da Politropo e libera todos neste navegador
const gd=document.getElementById('gate');if(gd){let alvo=null,liberado=false;try{liberado=!!localStorage.getItem('pt-lead')}catch(e){}
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-mat]');if(!a||liberado)return;e.preventDefault();alvo=a;gd.showModal()});
  gd.querySelector('.g-x').onclick=()=>gd.close();
  const ig=document.getElementById('g-ig');ig.oninput=()=>ig.setCustomValidity('');
  document.getElementById('fg').onsubmit=e=>{e.preventDefault();const f=e.target;
    // aceita @usuario, usuario ou o link do perfil
    const u=ig.value.trim().replace(/^(https?:[/][/])?(www[.])?instagram[.]com[/]/i,'').replace(/^@/,'').replace(/[/?#].*$/,'');
    if(u&&!/^[a-z0-9._]{1,30}$/i.test(u)){ig.setCustomValidity('Confira o usuário: só letras, números, ponto e sublinhado, sem espaço.');ig.reportValidity();return}
    fetch('https://script.google.com/macros/s/AKfycbzhw7DmI8kHhMn4cve4cWHjmVIGqsJhQ3tH0J5HZYGEyQZoZ99OP0sGGVrNi-Rb6MEDDw/exec',{method:'POST',keepalive:true,body:JSON.stringify({assunto:'Download de material: '+alvo.dataset.mat,email:f.email.value,mensagem:'telefone: '+f.telefone.value+(u?'\ninstagram: @'+u:'')+'\nmaterial: '+alvo.dataset.mat+'\npagina: '+location.pathname})}).catch(()=>{});
    liberado=true;window.medida?.('Liberou os materiais');try{localStorage.setItem('pt-lead','1')}catch(e){}gd.close();alvo.click()};
  addEventListener('click',e=>{const a=e.target.closest('a[data-mat]');if(!a||e.defaultPrevented||document.querySelector('.bx'))return;const t=document.createElement('div');t.className='bx';t.setAttribute('role','status');
    t.innerHTML='<p><b>Download iniciado.</b> Quer ajuda para aplicar na sua fábrica?</p><button type="button" class="bx-s">Falar com o engenheiro</button><button type="button" class="bx-n" aria-label="Fechar aviso">×</button>';
    document.body.append(t);const ab=document.querySelector('.ia-ab'),fim=()=>t.remove();if(!ab)t.querySelector('.bx-s').remove();else t.querySelector('.bx-s').onclick=()=>{fim();ab.click()};t.querySelector('.bx-n').onclick=fim})}
// biblioteca: filtro por assunto e busca, sem diferenciar acento
const fb=document.getElementById('fb');if(fb){const nz=x=>x.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(),its=[...document.querySelectorAll('.mat,.tdl')],q=fb.querySelector('input'),bs=[...fb.querySelectorAll('button')];let g='';
  const f=()=>{const p=nz(q.value).split(' ').filter(Boolean);let n=0;its.forEach(e=>{const t=nz(e.textContent+' '+(e.dataset.k||'')),v=(!g||e.dataset.g===g)&&p.every(k=>t.includes(k));e.hidden=!v;e.classList.add('on');n+=v});
    bs.forEach(b=>b.setAttribute('aria-pressed',b.value===g));document.querySelectorAll('[data-sec]').forEach(s=>s.hidden=![...s.querySelectorAll('.mat,.tdl')].some(e=>!e.hidden));
    document.getElementById('fb-n').textContent=n?n+(n===1?' material':' materiais'):'Nenhum material com esses termos. Tente outra palavra ou pergunte ao engenheiro.'};
  bs.forEach(b=>b.onclick=()=>{g=b.value;f();window.medida?.('Filtrou materiais: '+b.textContent)});q.oninput=()=>{f();window.medida?.('Buscou material',1)};fb.onsubmit=e=>e.preventDefault()}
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
    btn.disabled=false;if(ok){window.medida?.('Enviou pedido: '+assunto.split(' - ')[0]);diz('Pedido enviado. A Politropo responde pelo contato que você informou.');return true}}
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
