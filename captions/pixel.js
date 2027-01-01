/* Base FL — Pixel da Meta, só nas páginas de venda (início, /conheca/ e /oferta/).
   NÃO entra nas ferramentas, na área do aluno nem nas páginas que o cliente do aluno abre (briefing, proposta, contrato, portfólio).
   Marca: PageView (abriu a página), ViewContent (viu um produto) e InitiateCheckout (clicou para ir ao pagamento).
   A compra em si (Purchase) acontece no checkout da Greenn: é lá que o mesmo pixel precisa estar cadastrado. */
(function () {
  // [12/12 segurança] Antes de qualquer rastreador: tira do endereço tudo que for de login (token, código, passe, erros de autenticação).
  // O Pixel da Meta envia o endereço completo (inclusive o que vem depois do #). UTMs, fbclid e demais parâmetros de campanha ficam intactos.
  (function () {
    function limpa() {
    var SENS = /^(access_token|refresh_token|provider_token|provider_refresh_token|token_hash|passe|error_code|error_description)$/i;   // SÓ nomes do login do Supabase: ?token= é o 1 clique da Greenn nas ofertas e NÃO pode sair
    var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    try {
      var u = new URL(location.href), mudou = false, h = u.hash.replace(/^#/, '');
      Array.from(u.searchParams.keys()).forEach(function (k) {
        if (SENS.test(k) || (k.toLowerCase() === 'code' && UUID.test(u.searchParams.get(k) || ''))) { u.searchParams.delete(k); mudou = true; }
      });
      if (h && /(^|&)(access_token|refresh_token|provider_token|token_hash|passe|error_description|error_code)=/i.test(h)) { u.hash = ''; mudou = true; }
      if (mudou) history.replaceState(history.state, '', u.pathname + (u.search || '') + (u.hash || ''));
    } catch (e) {}
    }
    limpa();
    // se o token entrar no endereço DEPOIS de a página abrir (troca de #, voltar/avançar), limpa de novo ANTES do Pixel:
    // estes ouvintes são registrados antes do fbevents.js, então rodam primeiro no mesmo evento.
    try { window.addEventListener('hashchange', limpa, true); window.addEventListener('popstate', limpa, true); } catch (e) {}
    // mudança de endereço feita por código (pushState/replaceState): limpa logo depois, antes de o Pixel (que envolve estas funções depois) ler o endereço
    try { ['pushState', 'replaceState'].forEach(function (m) { var o = history[m]; if (typeof o !== 'function') return; history[m] = function () { var r = o.apply(this, arguments); limpa(); return r; }; }); } catch (e) {}
  })();
  var ID = '1933184040544551';
  if (window.FLPixel) return;
  if (/^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) return;   // prévia no computador não manda nada para a Meta
  var PRODUTOS = {
    'legendas': ['Títulos Dinâmicos', '195639'], 'efeitos-sonoros': ['Efeitos Sonoros', '195814'], 'luts': ['LUTs', '195812'], 'mood': ['Mood', '195947'], 'assets': ['Base FL Assets', '198176'],
    'kit-freelancer': ['Kit Freelancer', '195949'], 'gerador-de-briefing': ['Gerador de Briefing', '195949'], 'quanto-cobrar': ['Quanto Cobrar?', '195949'],
    'gerador-de-contrato': ['Gerador de Contrato', '195949'], 'financas-e-demandas': ['Base Demandas', '195949'], 'caseup': ['CaseUp', '195639'], 'captions': ['Base Captions', '203539']
  };
  var m = /^\/(conheca|oferta|alunos)\/([a-z0-9-]+)\/|^\/(captions)\//.exec(location.pathname), p = m && PRODUTOS[m[2] || m[3]];
  var dados = p ? { content_name: p[0], content_ids: [p[1]], content_type: 'product', content_category: 'Base FL' } : null;
  try {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', ID); fbq('track', 'PageView');
    if (dados) fbq('track', 'ViewContent', dados);
  } catch (e) {}
  var ultimo = 0;
  function checkout(a) {       // uma vez por clique (alguns botões são links e também chamam esta função)
    var agora = Date.now(); if (agora - ultimo < 1500) return; ultimo = agora;
    try { if (dados) { var v = a && a.getAttribute && parseFloat(a.getAttribute('data-valor')), d = {}, k; for (k in dados) d[k] = dados[k]; if (v > 0) { d.value = v; d.currency = 'BRL'; } fbq('track', 'InitiateCheckout', d); } else fbq('track', 'InitiateCheckout'); } catch (e) {}
  }
  // rede de segurança: qualquer link que aponte direto para o checkout
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href*="payfast.greenn.com.br"]'); if (a) checkout(a); }, true);
  window.FLPixel = { id: ID, checkout: checkout };
})();
