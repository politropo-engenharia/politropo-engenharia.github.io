// Assistente de IA: a conversa fica só nesta aba (sessionStorage) e vai ao serviço quando a pessoa envia
(()=>{const b=document.querySelector('.ia-ab'),i=b.querySelector('img'),p=i.getAttribute('src'),m='img/engenheiro-ola.webp',a=new Image,h=new Date().getHours();
b.querySelector('.ia-b').textContent=(h<5||h>17?'Boa noite!':h<12?'Bom dia!':'Boa tarde!')+' Posso ajudar a sua fábrica?';
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){b.addEventListener('pointerenter',async()=>{a.src=m;try{await a.decode()}catch(e){return}if(b.matches(':hover'))i.src=m});b.addEventListener('pointerleave',()=>{i.src=p})}})();
(()=>{const URL_IA='https://script.google.com/macros/s/AKfycbwKE6Lw1DJo-osSdL1k7wqRBT_gWlwGnPTmncS11tnSAiQF7Jl8yyP4pSDJEFI7GaE0/exec',SERV={"on":["Ponto de Eficiência Online","ponto-de-eficiencia-online.html"],"rx":["Raio-X da Fábrica","raio-x-da-fabrica.html"],"m1":["Módulo 1: Eficiência","modulos.html#eficiencia"],"m2":["Módulo 2: Adequação Mecânica","modulos.html#adequacao-mecanica"],"m3":["Módulo 3: Automação, IA e Digitalização","modulos.html#automacao"],"pc":["Pacote Completo","pacote-completo.html"]},d=document.getElementById('ia'),$=s=>d.querySelector(s),log=$('.ia-m'),fm=$('.ia-e'),q=fm.elements.q,bt=fm.querySelector('button');
const OLA='Olá! Sou o engenheiro virtual da Politropo, uma inteligência artificial. Como posso ajudar?',
  SUG=['Minha máquina para com frequência','Tenho muito refugo e retrabalho','Quero automatizar, mas não sei por onde começar','O que é OEE e como calculo?'];
let est={id:'',c:[],r:null};try{est=JSON.parse(sessionStorage.getItem('pt-ia'))||est}catch(e){}
est.id||=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
const guarda=()=>{try{sessionStorage.setItem('pt-ia',JSON.stringify(est))}catch(e){}};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
const por=n=>{log.append(n);log.scrollTop=log.scrollHeight;return n},msg=(t,c='')=>por(el('div','msg '+c,t));
function proposta(r){const s=(r.servicos||[]).filter(k=>SERV[k]);if(!s.length&&r.acao==='nenhuma')return;
  const p=el('div','ia-p');if(s.length){p.append(el('h3','','Solução sugerida: '+s.map(k=>SERV[k][0]).join(' + ')));
    const u=el('ul');(r.itens||[]).slice(0,5).forEach(i=>u.append(el('li','',i)));if(u.children.length)p.append(u);
    s.forEach(k=>{const a=el('a','','Ver '+SERV[k][0]);a.href=SERV[k][1];p.append(a,el('br'))})}
  else p.append(el('h3','',r.acao==='engenheiro'?'Quer a avaliação de um engenheiro?':'Quer um orçamento?'));
  const eng=r.acao==='engenheiro',b=el('button','btn',eng?'Falar com um engenheiro':'Pedir orçamento');b.type='button';b.onclick=()=>contato(eng?'Opinião de um engenheiro':'Orçamento');p.append(b);por(p)}
function contato(tipo){d.querySelector('form.vis')?.remove();const f=el('form','vis'),so=!est.c.length; // so: pedido direto, sem conversa antes
  f.innerHTML='<h3></h3><label>Nome<input name="nome" required autocomplete="name"></label><label>Empresa e cidade<input name="empresa" required autocomplete="organization"></label><label>E-mail<input name="email" type="email" required autocomplete="email"></label><label>WhatsApp (opcional)<input name="fone" type="tel" autocomplete="tel"></label><label>'+(so?'O que você precisa?':'Quer acrescentar algo? (opcional)')+'<textarea name="obs" rows="'+(so?'4" required':'2"')+' maxlength="1000"></textarea></label><label class="ok"><input type="checkbox" required><span>Autorizo a Politropo a receber '+(so?'estes dados':'esta conversa')+' e entrar em contato, conforme a <a href="privacidade.html" style="text-decoration:underline">Política de privacidade</a>.</span></label><button class="btn" type="submit">Enviar pedido <span aria-hidden="true">→</span></button><p role="status"></p>';
  f.querySelector('h3').textContent=tipo;por(f);f.scrollIntoView({block:'start'});f.elements.nome.focus({preventScroll:true});
  f.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),r=est.r||{},st=f.querySelector('[role=status]');
    const t=['Tipo: '+tipo,'Nome: '+v.nome,'Empresa e cidade: '+v.empresa,'E-mail: '+v.email,'WhatsApp: '+(v.fone||'não informou'),(so?'Pedido: ':'Observação: ')+(v.obs||'nenhuma'),...(so?[]:['','Resumo da IA: '+(r.resumo||'sem resumo'),'Solução sugerida: '+((r.servicos||[]).filter(k=>SERV[k]).map(k=>SERV[k][0]).join(' + ')||'nenhuma'),'','Fim da conversa:'])].join('\n');
    const conv=est.c.map((x,i)=>(i%2?'Assistente: ':'Cliente: ')+x).join('\n\n');
    if(await enviar('Assistente do site: '+tipo+' - '+v.empresa,t+'\n'+conv.slice(-(4900-t.length)),v.email,f.querySelector('.btn'),x=>{st.textContent=x})){f.remove();q.focus();msg('Pedido enviado. A Politropo '+(so?'':'recebeu o resumo desta conversa e ')+'responde pelo contato que você informou.')}}}
function sugere(){const s=el('div','ia-s');
  [['Tirar uma dúvida agora','A IA responde na hora',()=>{s.querySelectorAll('.op').forEach(b=>b.remove());msg('Pode perguntar. Escreva no campo abaixo ou escolha uma dúvida comum.');por(s);q.focus()}],
   ['Pedir orçamento','A equipe responde por e-mail',()=>contato('Orçamento')],['Falar com um engenheiro','Conte o caso e receba uma opinião',()=>contato('Opinião de um engenheiro')]]
    .forEach(([t,x,f])=>{const b=el('button','op'),n=el('span','',t);b.type='button';n.append(el('small','',x));b.append(n);b.onclick=f;s.append(b)});
  s.append(el('p','','Dúvidas comuns'));SUG.forEach(t=>{const b=el('button','',t);b.type='button';b.onclick=()=>manda(t);s.append(b)});por(s)}
async function manda(t){t=t.trim();if(!t||bt.disabled)return;d.querySelector('.ia-s')?.remove();
  if(est.c.length>=30){msg('Esta conversa ficou longa. Para continuar, peça a opinião de um engenheiro: ele recebe tudo o que já falamos.');contato('Opinião de um engenheiro');return}
  q.value='';msg(t,'eu');bt.disabled=true;const esp=msg('Analisando…','esp');
  const pede=()=>fetch(URL_IA,{method:'POST',body:JSON.stringify({sessao:est.id,mensagens:[...est.c,t]}),signal:AbortSignal.timeout(75000)}).then(x=>x.json()).catch(()=>({ok:false}));
  let r=await pede();if(!r.ok&&r.motivo==='erro')r=await pede(); // a IA gratuita às vezes recusa por excesso: tenta mais uma vez
  esp.remove();bt.disabled=false;
  if(!r.ok||!r.resposta){q.value=t;msg(r.motivo==='limite'?'O assistente atingiu o limite de uso por agora. Um engenheiro pode responder à sua pergunta.':'Não consegui responder agora. Tente enviar de novo ou peça a opinião de um engenheiro.');proposta({acao:'engenheiro'});return}
  window.medida?.('Perguntou ao engenheiro virtual');est.c.push(t,r.resposta.slice(0,4000));est.r={servicos:r.servicos?.length?r.servicos:est.r?.servicos,resumo:r.resumo||est.r?.resumo};guarda();
  const m=msg(r.resposta);proposta(r);log.scrollTop=m.offsetTop-log.offsetTop-12;if(matchMedia('(min-width:861px)').matches)q.focus()}
function abre(){if(!log.children.length){msg(OLA);est.c.forEach((x,i)=>msg(x,i%2?'':'eu'));if(!est.c.length)sugere()}
  matchMedia('(max-width:860px)').matches?d.showModal():d.show();if(est.c.length||matchMedia('(min-width:861px)').matches)q.focus();else $('h2').focus(); // no celular o teclado cobriria as opções
  log.scrollTop=est.c.length?log.scrollHeight:0}
const ab=document.querySelector('.ia-ab');ab.onclick=abre;$('.ia-x').onclick=()=>d.close();d.addEventListener('close',()=>ab.focus());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open)d.close()});$('.ia-g').onclick=()=>contato('Opinião de um engenheiro');
fm.onsubmit=e=>{e.preventDefault();manda(q.value)};q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();manda(q.value)}};
if(location.hash==='#assistente')abre();document.querySelectorAll('a[href$="#assistente"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();abre()}))})();
