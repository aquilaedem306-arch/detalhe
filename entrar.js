// Entrada do painel. Os videos e os textos so chegam depois do login; nada disso fica nos arquivos do site.
(() => {
  // Nunca abre dentro de outro site: evita que alguem ponha o painel por baixo de uma pagina falsa.
  if (window.top !== window.self) { document.body.textContent = 'Abra o painel em detalhe.edemaquila.com.br'; return; }
  const API = 'https://sfsnagukezjbbeetngev.supabase.co/functions/v1/painel', $ = i => document.getElementById(i);
  const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const le = (g, k) => { try { return g.getItem(k) } catch { return null } };
  // Quem nao marca "manter conectado" fica so nesta aba: a entrada some quando ela fecha.
  let sessao = le(sessionStorage, 'sessao') || le(localStorage, 'sessao');
  const esquece = () => { for (const g of ['localStorage', 'sessionStorage']) try { window[g].removeItem('sessao') } catch {} };
  const h = new URLSearchParams(location.hash.slice(1));
  if (location.hash) history.replaceState(null, '', location.pathname);

  async function pede(corpo, url = API) {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(sessao ? { 'x-sessao': sessao } : {}) }, body: JSON.stringify(corpo) });
    if (r.status === 401) { esquece(); location.reload(); throw Error('sessao') }
    const d = await r.json(); if (!r.ok) throw Error(d.erro); return d;
  }
  const porta = m => { if (m) $('msg').textContent = m; $('fs').hidden = $('ir').hidden = false };

  $('ir').onclick = async () => {
    const v = b64(crypto.getRandomValues(new Uint8Array(32)));
    sessionStorage.setItem('verificador', v);
    location.href = API + '?entrar=' + b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
  };
  $('sair').onclick = async () => { try { await pede({ acao: 'sair' }) } catch {} esquece(); location.reload() };
  $('fs').onsubmit = async v => {
    v.preventDefault(); const b = $('fs-ok'), ficar = $('fs-m').checked; b.disabled = true; $('msg').textContent = 'Entrando';
    try {
      sessao = null; sessao = (await pede({ acao: 'entrar-senha', email: $('fs-e').value, senha: $('fs-s').value, ficar })).sessao; $('fs-s').value = '';
      esquece(); try { (ficar ? localStorage : sessionStorage).setItem('sessao', sessao) } catch {}
    } catch (x) { b.disabled = false; return porta(x instanceof TypeError ? 'Sem conexão. Tente de novo.' : x.message) }
    $('fs').hidden = $('ir').hidden = true;
    try { await abre() } catch (x) { if (x.message !== 'sessao') porta('Não consegui abrir. Recarregue a página.') }
  };
  $('senha').onclick = () => { $('ns-m').textContent = ''; $('ds').showModal(); pede({ acao: 'eu' }).then(d => $('ns-e').value = d.email).catch(() => {}) };
  $('ns-n').onclick = () => $('ds').close();
  $('ns').onsubmit = async v => {
    v.preventDefault(); const a = $('ns-a'), c = $('ns-b'), m = t => $('ns-m').textContent = t;
    if ([...a.value].length < 10) return m('Use pelo menos 10 letras ou números.');
    if (a.value !== c.value) return m('As duas senhas não estão iguais.');
    $('ns-ok').disabled = true;
    try { await pede({ acao: 'definir-senha', senha: a.value }); a.value = c.value = ''; m('Senha guardada. Os outros computadores foram desconectados.') } catch (x) { m(x.message) }
    $('ns-ok').disabled = false;
  };

  // O painel fala com o banco por aqui. Mudancas feitas no chat aparecem em ate 30 segundos.
  const ouve = [], sit = [];
  let ultimo = '', vez = 0;
  async function puxa() {
    const n = ++vez, { itens, situacao } = await pede({ acao: 'itens' });
    if (n !== vez) return;
    const s = JSON.stringify([itens, situacao]); if (s === ultimo) return; ultimo = s;
    for (const [c, f] of ouve) f({ metadata: { fromCache: false }, docs: itens.filter(i => i.colecao === c).map(i => ({ id: i.id, data: () => i.dados })) });
    sit.forEach(f => f(situacao)); // depois dos cartoes, para valer tambem para os criados no painel
  }
  const grava = async (p, dados) => { const [colecao, id] = p.split('/'); vez++; await pede({ acao: 'salvar', colecao, id, dados }); vez++; ultimo = '' };
  const agora = async c => { vez++; await pede(c); ultimo = ''; await puxa() };
  // O arquivo vai do navegador direto para o Drive do canal; o servidor so abre a porta e confere no fim.
  const subir = async (id, parte, f, tipo, anda) => {
    const { url } = await pede({ acao: 'subir', id, parte, nome: f.name, tipo, tamanho: f.size });
    const arquivo = await new Promise((ok, nao) => {
      const x = new XMLHttpRequest(), ruim = () => nao(Error('O envio foi interrompido. Confira a internet e tente de novo.'));
      x.open('PUT', url); x.setRequestHeader('Content-Type', tipo);
      x.upload.onprogress = e => anda(Math.min(99, Math.floor(100 * e.loaded / f.size)));
      x.onload = () => { try { if (x.status >= 300) throw 0; ok(JSON.parse(x.responseText).id) } catch { ruim() } }; x.onerror = x.onabort = ruim;
      x.send(f);
    });
    await agora({ acao: 'subiu', id, parte, arquivo });
  };
  const banco = {
    subir, comentarios: d => pede(d, API.replace(/painel$/, 'comentarios')), gerar: d => pede(d, '/gerar'), assistir: async video => (await pede({ video }, API.replace(/painel$/, 'assistir'))).url, analises: acao => pede({ acao }, API.replace(/painel$/, 'analises')),
    situacao: f => sit.push(f), programar: d => agora({ acao: 'programar', ...d }), cancelar: d => agora({ acao: 'cancelar', ...d }), mudar: async d => { vez++; const r = await pede({ acao: 'mudar', ...d }); ultimo = ''; await puxa(); return r },
    doc: p => ({ set: d => grava(p, d), delete: () => grava(p, null) }),
    collection: c => ({ onSnapshot: (f, e) => { ouve.push([c, f]); if (ouve.length === 2) { 
      // Uma falha sozinha nao vira aviso: tenta de novo em 5 segundos. Quando a conexao volta, o aviso some.
      let falhas = 0;
      const de = async () => {
        if (document.hidden) return;
        try { if (falhas > 1) ultimo = ''; await puxa(); falhas = 0 } catch { if (++falhas === 2) e(); if (falhas === 1) setTimeout(de, 5000) }
      };
      de(); setInterval(de, 30000); document.addEventListener('visibilitychange', de); addEventListener('online', de) } } }),
  };

  async function abre() {
    $('msg').textContent = 'Abrindo o painel';
    $('dd').textContent = JSON.stringify(await pede({ acao: 'base' }));
    window.claude = { use: async n => n === 'db' ? banco : null };
    const s = document.createElement('script'); s.src = 'painel.js?v=14';
    s.onload = () => { $('porta').remove(); $('app').hidden = false }; s.onerror = () => porta('Não consegui abrir. Recarregue a página.');
    document.body.append(s);
  }
  (async () => {
    const erro = { conta: 'Essa conta não tem acesso ao painel. Entre com outra.', cancelado: 'A entrada foi cancelada.', google: 'O Google não confirmou a conta. Tente de novo.', falha: 'Algo deu errado. Tente de novo.' }[h.get('erro')];
    if (h.get('entrar')) {
      const verificador = le(sessionStorage, 'verificador'); try { sessionStorage.removeItem('verificador') } catch {}
      try { sessao = null; sessao = (await pede({ acao: 'trocar', codigo: h.get('entrar'), verificador })).sessao; try { localStorage.setItem('sessao', sessao) } catch {} }
      catch { return porta('A entrada venceu. Tente de novo.') }
    }
    if (!sessao) return porta(erro);
    try { await abre() } catch (e) { if (e.message !== 'sessao') porta('Não consegui abrir. Recarregue a página.') }
  })();
})();
