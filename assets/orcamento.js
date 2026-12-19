// Politropo · chat que monta a solicitação de orçamento. Copiado para assets/ pelo build.mjs, que também testa sugerir().
// O cliente vê etapas, horas e formato, nunca valor: o preço é calculado no painel do administrador (painel do administrador, fora do site).
// Palavra de até 3 letras (CAD, ART) só vale inteira.
// shortcut: entende por palavra-chave e roteiro, não por IA; trocar por um modelo de linguagem quando houver servidor para guardar a chave.
const limpo = t => ' ' + t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
function sugerir(texto, itens) {
  const t = limpo(texto);
  return itens.map(i => ({ c: i.c, pts: i.kw.filter(k => t.includes(k.length < 4 ? limpo(k) : limpo(k).trimEnd())).length }))
    .filter(x => x.pts).sort((a, b) => b.pts - a.pts).slice(0, 4).map(x => x.c);
}

if (typeof document !== 'undefined' && document.getElementById('flu')) {
  const EMAIL = (document.querySelector('a[href^="mailto:"]') || { href: 'mailto:politropoengineering@gmail.com' }).href.slice(7).split('?')[0], $ = i => document.getElementById(i), CAT = JSON.parse($('cat').textContent), porC = Object.fromEntries(CAT.map(i => [i.c, i]));
  const cod = c => c[0] + '·' + c.slice(1), el = (t, txt, cls) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
  const PORTE = { '1': 1, '2 a 5': 1.5, '6 a 20': 2.5, 'Mais de 20': 4 }, FORMATOS = ['Online', 'Presencial', 'Misto'];
  const novo = () => ({ passo: 'problema', log: [], it: [], d: { efeito: [], docs: [], dados: [] } });
  let E = novo();

  // ---------- itens, horas e formato ----------
  const formato = i => i.c[0] === 'P' && !i.pres ? 'Online' : E.d.modo === 'Online' && i.pres ? 'Misto' : E.d.modo || (i.pres ? 'Misto' : 'Online');
  const horas = i => i.esc ? Math.round(i.h * (PORTE[E.d.porte] || 1)) : i.h;
  const peso = c => c === 'S01' ? 0 : c === 'S12' ? 4 : { P: 1, S: 2, D: 3 }[c[0]]; // diagnóstico primeiro, laudo por último
  const por = cs => { const n = cs.filter(c => porC[c] && !E.it.some(x => x.c === c)); n.forEach(c => E.it.push({ c, h: horas(porC[c]), f: formato(porC[c]) })); E.it.sort((a, b) => peso(a.c) - peso(b.c)); return n; };
  const recalcular = () => E.it.forEach(x => { if (!x.mh) x.h = horas(porC[x.c]); if (!x.mf) x.f = formato(porC[x.c]); });
  const total = () => E.it.reduce((a, x) => a + x.h, 0), nomes = cs => cs.map(c => porC[c].n).join(' e ');
  // divide as horas nas três etapas do item; em produto, a entrega do material não gasta hora
  const etapas = x => { const kit = x.c[0] === 'P' && !porC[x.c].pres, a = kit ? 0 : Math.round(x.h / 4) || .5, b = kit ? x.h / 2 : x.h - 2 * a, c = x.h - a - b; return porC[x.c].como.map((n, i) => [n, [a, b, c][i]]); };
  const hh = h => String(h).replace('.', ',') + ' h';

  // ---------- fluxograma ----------
  const no = (cls, tit, txt) => { const li = el('li', '', cls), d = el('div'); d.append(el('h3', tit)); if (txt) d.append(el('p', txt)); li.append(d); return li; };
  const desenhar = () => {
    const f = $('flu'), d = E.d, L = [no('ini', 'Sua necessidade', d.problema || 'Conte no chat o que acontece na sua fábrica. O fluxograma se forma aqui.')];
    if (E.it.length) {
      L.push(no('adm', 'Análise da Politropo', 'Um engenheiro confere o escopo e as horas, define o valor e envia a proposta.'));
      const dec = no('dec', 'Você aprova a proposta?', 'Sim: começamos. Não: ajustamos.');
      dec.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 1L99 50 50 99 1 50z" fill="#fff" stroke="#1F4A6B" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>');
      L.push(dec);
      E.it.forEach(x => {
        const i = porC[x.c], li = no('item', i.n, i.ent.slice(0, 3).join(' · ')), sub = el('div', '', 'sub'), aj = el('div', '', 'aj');
        etapas(x).forEach(([n, h]) => { const s = el('span', n); s.append(el('b', h ? hh(h) : 'Envio')); sub.append(s); });
        const bt = (t, rot, fn, cls) => { const b = el('button', t, cls); b.type = 'button'; b.setAttribute('aria-label', `${rot}: ${i.n}`); b.onclick = () => { fn(); pintar(); }; return b; };
        const passo = x.h >= 16 ? 4 : x.h >= 8 ? 2 : 1, se = el('select'); se.setAttribute('aria-label', 'Formato: ' + i.n);
        FORMATOS.forEach(o => { if (o === 'Online' && i.pres) return; const p = el('option', o); p.selected = o === x.f; se.append(p); });
        se.onchange = () => { x.f = se.value; x.mf = 1; pintar(); };
        aj.append(bt('−', 'Menos horas', () => { x.h = Math.max(1, x.h - passo); x.mh = 1; }), el('b', hh(x.h)), bt('+', 'Mais horas', () => { x.h = Math.min(400, x.h + passo); x.mh = 1; }), se, bt('Tirar', 'Tirar do orçamento', () => { E.it = E.it.filter(y => y !== x); }, 'tira'));
        li.append(sub, aj); L.push(li);
      });
      L.push(no('', 'Verificação do resultado', 'Comparamos o antes com o depois e fechamos as pendências.'));
      L.push(no('fim', 'Entrega', d.docs.length ? d.docs.join(', ') : 'Material, recomendações e próximos passos.'));
    }
    f.replaceChildren(...L);
    $('tot').textContent = E.it.length ? `${total()} horas estimadas, em ${E.it.length} ${E.it.length > 1 ? 'itens' : 'item'}. Você pode ajustar horas e formato.` : 'Ainda sem itens.';
  };
  const salvar = () => { try { sessionStorage.setItem('orc2', JSON.stringify(E)); } catch (e) {} };

  // ---------- roteiro da conversa ----------
  const AREAS = { 'Máquina que quebra': 'S07', 'Conta de luz alta': 'S04', 'Medir a produção': 'P01', 'Segurança NR-12': 'S05', 'Vibração ou trinca': 'S11', 'IA em hardware': 'S13', 'Laudo ou ART': 'S12', 'Não sei por onde começar': 'S01' };
  const PULAR = 'Pular', limite = t => t.slice(0, 1200);
  const resumo = () => E.it.map(x => `• ${porC[x.c].n}: ${hh(x.h)}, ${x.f.toLowerCase()}`).join('\n');
  const PASSOS = {
    problema: { q: () => E.it.length ? `Você escolheu ${nomes(E.it.map(x => x.c))}. Conte o que está acontecendo na sua fábrica para eu ajustar a proposta.` : 'Olá! Vou montar o seu orçamento com você. Conte, com as suas palavras, o que está acontecendo na sua fábrica.', chips: () => Object.keys(AREAS),
      on: t => {
        E.d.problema = limite(t); const area = AREAS[t], s = area ? [area] : sugerir(t, CAT).slice(0, 2), n = por(s.length || E.it.length ? s : ['S01']);
        dizer(n.length ? (s.length ? `Entendi. Para isso, coloquei no fluxograma: ${nomes(n)}.` : 'Ainda não reconheci o tema, então comecei pelo diagnóstico, que serve para achar a causa.') : 'Entendi. O que você escolheu já cobre isso.'); ir('equip');
      } },
    equip: { q: 'Em qual equipamento ou linha isso acontece?', chips: () => [PULAR], on: t => { if (t !== PULAR) { E.d.equip = limite(t); } ir('efeito'); } },
    efeito: { q: 'O que isso causa hoje? Marque quantos quiser.', varios: 'efeito', chips: () => ['Máquina parada', 'Refugo ou retrabalho', 'Custo de energia', 'Risco de acidente', 'Atraso na entrega', 'Exigência de cliente ou fiscalização'], on: () => ir('porte') },
    porte: { q: 'Quantas máquinas ou pontos entram neste trabalho?', chips: () => Object.keys(PORTE), on: t => { const n = parseInt(t), k = PORTE[t] ? t : /mais de|acima/i.test(t) ? 'Mais de 20' : !n ? 0 : n < 2 ? '1' : n < 6 ? '2 a 5' : n < 21 ? '6 a 20' : 'Mais de 20'; if (!k) return dizer('Escolha uma das opções ou escreva um número.'); E.d.porte = k; recalcular(); ir('modo'); } },
    modo: { q: 'Como você prefere o atendimento?', chips: () => FORMATOS, on: t => {
      const l = limpo(t), k = FORMATOS.find(f => l.includes(limpo(f))) || (/virtual|video|remoto/.test(l) ? 'Online' : ''); if (!k) return dizer('Escolha online, presencial ou misto.');
      E.d.modo = k; recalcular(); const p = E.it.filter(x => porC[x.c].pres); if (k === 'Online' && p.length) dizer(`${nomes(p.map(x => x.c))}: parte do trabalho precisa de visita, então deixei como misto.`); ir('ajuste'); } },
    ajuste: { q: () => E.it.length ? `Montei assim:\n${resumo()}\n\nTotal estimado: ${total()} horas. Quer mudar algo? Você pode escrever “adicionar laudo”, “tirar o diagnóstico” ou “20 horas para análise de falhas”.` : 'O fluxograma está vazio. Escreva o que você precisa para eu incluir.', chips: () => E.it.length ? ['Está bom assim', ...extras().map(c => '+ ' + porC[c].n)] : Object.keys(AREAS).slice(0, 4),
      on: t => { if (/^(esta bom|esta otimo|ok|sim|pode seguir|nao|perfeito|certo|tudo certo)\b/.test(limpo(t).trim()) && E.it.length) return ir('docs'); ajustar(t); } },
    docs: { q: 'Você precisa de algum documento na entrega?', varios: 'docs', chips: () => ['ART', 'Laudo técnico', 'Relatório técnico', 'Memória de cálculo', 'Desenhos de fabricação', 'Treinamento da equipe'], on: () => {
      if (E.d.docs.some(x => x === 'ART' || x === 'Laudo técnico') && !E.it.some(x => ['S12', 'S05'].includes(x.c))) { por(['S12']); dizer('Incluí Laudos, relatórios técnicos e ART, porque o documento exige vistoria e responsável técnico.'); } E.d.dados = []; ir(perguntas().length ? 'dados' : 'anexos'); } },
    dados: { q: () => (E.d.dados.length ? '' : 'Agora, alguns dados para o engenheiro já começar a análise. Se não souber, toque em “Não sei”.\n\n') + perguntas()[E.d.dados.length], chips: () => ['Não sei'],
      on: t => { E.d.dados.push([perguntas()[E.d.dados.length], limite(t)]); E.d.dados.length < perguntas().length ? perguntar() : ir('anexos'); } },
    anexos: { q: 'Tem fotos, vídeos, contas de luz ou desenhos que ajudem? Cole aqui um link do Google Drive, OneDrive ou similar, com acesso liberado.', chips: () => ['Envio por e-mail depois', 'Não tenho'], on: t => { E.d.anexos = limite(t); ir('prazo'); } },
    prazo: { q: 'Para quando você precisa?', chips: () => ['Urgente, a produção está parada', 'Até 30 dias', 'De 1 a 3 meses', 'Sem prazo definido'], on: t => { E.d.prazo = limite(t); ir('nome'); } },
    nome: { q: 'Quase pronto. Qual é o seu nome?', on: t => { E.d.nome = limite(t); ir('empresa'); } },
    empresa: { q: () => `Prazer, ${E.d.nome.split(' ')[0]}. Qual é a empresa?`, on: t => { E.d.empresa = limite(t); ir('cidade'); } },
    cidade: { q: 'Em que cidade fica a fábrica?', on: t => { E.d.cidade = limite(t); ir('email'); } },
    email: { q: 'Para qual e-mail enviamos a proposta?', on: t => { if (!/^\S+@\S+\.\S+$/.test(t)) return dizer('Esse e-mail parece incompleto. Pode conferir?'); E.d.email = t; ir('fone'); } },
    fone: { q: 'E um telefone com DDD, caso o engenheiro tenha dúvida?', chips: () => [PULAR], on: t => { if (t !== PULAR) { if (t.replace(/\D/g, '').length < 10) return dizer('Faltou o DDD ou algum número. Pode conferir?'); E.d.fone = t; } ir('ok'); } },
    ok: { q: () => `Confira o fluxograma: ${total()} horas, em ${E.it.length} ${E.it.length > 1 ? 'itens' : 'item'}. O pedido vai para análise da Politropo, que define o valor e responde para ${E.d.email}.\n\nAo aprovar, você autoriza o contato sobre este pedido, conforme a Política de privacidade.`, chips: () => ['Aprovar e enviar', 'Mudar algo', 'Copiar o pedido'],
      on: async t => {
        if (/copiar/i.test(t)) return dizer(await navigator.clipboard.writeText(texto()).then(() => true, () => false) ? 'Pedido copiado.' : 'O navegador não deixou copiar.');
        if (/mudar|alterar/i.test(t)) return ir('ajuste');
        if (!/aprov|enviar|ok|sim/i.test(t)) return ajustar(t);
        if (!E.it.length) return ir('ajuste');
        let ultimo = ''; const ok = await enviar('Solicitação de orçamento - ' + E.d.empresa, texto(), E.d.email, $('fo').querySelector('button'), x => { ultimo = x; });
        dizer(ultimo); if (ok) ir('fim');
      } },
    fim: { q: () => `Seu pedido está em análise.${/e-mail depois/.test(E.d.anexos || '') ? ` Mande os arquivos para ${EMAIL}, com o nome da empresa no assunto.` : ''} Se quiser montar outro, toque em Recomeçar.`, on: () => dizer('Este pedido já foi enviado. Para montar outro, toque em Recomeçar.') },
  };
  // perguntas de dados dos itens escolhidos, sem repetir, no máximo 4 para não cansar
  const perguntas = () => [...new Set(E.it.flatMap(x => porC[x.c].q))].slice(0, 4);
  const extras = () => { const t = [E.d.problema, E.d.equip, ...E.d.efeito].join(' '); return sugerir(t, CAT).filter(c => !E.it.some(x => x.c === c)).slice(0, 2); };

  // pedido de mudança em texto livre: tirar, mudar horas ou adicionar
  function ajustar(t) {
    const l = limpo(t), achados = sugerir(t, CAT), tem = E.it.filter(x => achados.includes(x.c) || limpo(porC[x.c].n).split(' ').some(w => w.length > 5 && l.includes(' ' + w)));
    const h = l.match(/ (\d{1,3}) ?h(oras?)? /);
    if (/ (tir|remov|exclu|sem )/.test(l)) {
      if (!tem.length) dizer('Não achei esse item no fluxograma. Você também pode tocar em “Tirar” no próprio item.');
      else { E.it = E.it.filter(x => !tem.includes(x)); dizer(`Tirei: ${nomes(tem.map(x => x.c))}.`); }
    } else if (h) {
      const a = tem.length ? tem : E.it.length === 1 ? E.it : [];
      if (a.length !== 1) dizer('De qual item? Escreva, por exemplo, “20 horas para análise de falhas”, ou use os botões − e + no fluxograma.');
      else { a[0].h = Math.min(400, Math.max(1, +h[1])); a[0].mh = 1; dizer(`${porC[a[0].c].n}: ${hh(a[0].h)}.`); }
    } else {
      const exato = CAT.find(i => t === '+ ' + i.n), n = por(exato ? [exato.c] : achados.slice(0, 2));
      dizer(n.length ? `Adicionei: ${nomes(n)}.` : achados.length ? 'Isso já está no fluxograma.' : 'Não entendi o pedido. Diga o que adicionar ou tirar, por exemplo “adicionar laudo”.');
    }
    perguntar();
  }

  // ---------- conversa ----------
  const dizer = (t, eu) => { E.log.push([t, eu ? 1 : 0]); pintar(); };
  const valor = x => typeof x === 'function' ? x() : x;
  const perguntar = () => dizer(valor(PASSOS[E.passo].q));
  const ir = p => { E.passo = p; perguntar(); };
  let ocupado = false;
  const responder = async t => {
    t = t.trim(); if (!t || ocupado) return; ocupado = true; dizer(t, 1);
    try {
      if (t.length < 90 && /quanto (custa|fica|sai|vou pagar)|pre[cç]o|qual (é )?o valor/i.test(t)) { dizer('O valor não aparece aqui: a Politropo analisa o escopo e as horas e envia a proposta para o seu e-mail.'); perguntar(); }
      else await PASSOS[E.passo].on(t);
    } finally { ocupado = false; pintar(); }
  };
  const pintar = () => {
    const log = $('log'), p = PASSOS[E.passo], ch = $('chips');
    while (log.children.length > E.log.length) log.lastChild.remove();
    E.log.slice(log.children.length).forEach(([t, eu]) => log.append(el('p', t, eu ? 'eu' : '')));
    const b = (t, fn) => { const x = el('button', t); x.type = 'button'; x.onclick = fn; return x; };
    if (p.varios) {
      const sel = E.d[p.varios];
      ch.replaceChildren(...p.chips().map(t => { const x = b(t, () => { const i = sel.indexOf(t); i < 0 ? sel.push(t) : sel.splice(i, 1); pintar(); }); x.setAttribute('aria-pressed', sel.includes(t)); return x; }), Object.assign(b(sel.length ? 'Continuar' : 'Nenhum', () => responder(sel.join(', ') || 'Nenhum')), { className: 'ok' }));
    } else ch.replaceChildren(...(p.chips ? p.chips() : []).map((t, i) => { const x = b(t, () => responder(t)); if (E.passo === 'ok' && !i) x.className = 'ok'; return x; }));
    desenhar(); salvar(); log.scrollTop = log.scrollHeight;
  };
  // texto livre numa pergunta de marcar vira mais uma opção marcada
  $('fo').onsubmit = e => { e.preventDefault(); const m = $('msg'), t = m.value.trim(), v = PASSOS[E.passo].varios; if (!t || ocupado) return; if (v && !/^(nenhum|nao|não)$/i.test(t)) E.d[v].push(limite(t)); m.value = ''; responder(t); };
  $('novo').onclick = () => { E = novo(); $('log').replaceChildren(); perguntar(); $('msg').focus(); };

  // ---------- pedido enviado ao administrador (o painel lê as linhas "código nome | horas | formato") ----------
  const texto = () => {
    const d = E.d, uma = t => t.replace(/\s+/g, ' '), par = (r, v) => v && v.length ? `${r}: ${uma(Array.isArray(v) ? v.join(', ') : v)}\n` : '';
    return `SOLICITAÇÃO DE ORÇAMENTO · POLITROPO ENGENHARIA\n${new Date().toLocaleDateString('pt-BR')}\n\nCLIENTE\n` + par('Nome', d.nome) + par('Empresa', d.empresa) + par('Cidade', d.cidade) + par('E-mail', d.email) + par('Telefone', d.fone) +
      '\nNECESSIDADE\n' + par('Problema', d.problema) + par('Equipamento', d.equip) + par('Efeito', d.efeito) + par('Quantidade', d.porte) + par('Atendimento', d.modo) + par('Documentos', d.docs) + par('Prazo', d.prazo) +
      (d.dados.length || d.anexos ? '\nDADOS PARA INICIAR A ANÁLISE\n' + d.dados.map(([p, r]) => `- ${p} ${uma(r)}\n`).join('') + par('Arquivos', d.anexos) : '') +
      '\nSOLUÇÃO MONTADA\n' + E.it.map(x => `${cod(x.c)} ${porC[x.c].n} | ${x.h} h | ${x.f}\n   ${etapas(x).map(([n, h]) => h ? `${n} (${hh(h)})` : n).join(' > ')}`).join('\n') + `\nTotal estimado: ${total()} h\n\nPedido sem valor, aguardando análise da Politropo.\n`;
  };

  try { const g = JSON.parse(sessionStorage.getItem('orc2')); if (g && PASSOS[g.passo] && g.d && g.it.every(x => porC[x.c])) { g.d.dados = g.d.dados || []; E = g; } } catch (e) {}
  const alvo = location.hash.slice(1).toUpperCase(), chegou = E.passo !== 'fim' && porC[alvo] ? por([alvo]) : [];
  if (!E.log.length) perguntar(); else if (chegou.length) dizer(`Adicionei: ${nomes(chegou)}.`); else pintar();
}
