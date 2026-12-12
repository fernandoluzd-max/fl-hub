/* Base FL — segundo fator (app autenticador) SÓ para o painel administrativo.
   Carregado apenas nas páginas de /central/ (depois do /base.js). Alunos nunca passam por aqui.
   - Se a conta tem um autenticador confirmado e a sessão ainda é de 1 fator (aal1), pede o código de 6 dígitos
     antes de qualquer chamada ao banco (Base.rpc) e troca a sessão por uma de 2 fatores (aal2).
   - Quem não tem autenticador cadastrado segue como hoje (o servidor decide se exige: coluna exige_mfa).
   - Cadastro do autenticador: /central/mfa/ (usa MFA.cadastra / MFA.confirma). */
(function () {
  if (!window.Base || window.MFA) return;
  var B = window.Base, KS = 'fl_sess';
  function aal(s) {
    try { var p = s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(p + '==='.slice((p.length + 3) % 4))))).aal || 'aal1'; }
    catch (e) { return 'aal1'; }
  }
  // grava a sessão nova no mesmo formato do base.js (deAuth), na mesma chave
  function grava(r, email) {
    var s = { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600), email: (r.user && r.user.email) || email };
    try { localStorage.setItem(KS, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function fatores() {
    return B.api('/auth/v1/user').then(function (u) { return (u && u.factors) || []; });
  }
  function verificados(l) { return l.filter(function (f) { return f.status === 'verified' && f.factor_type === 'totp'; }); }
  // desafio + verificação de um fator; troca a sessão por aal2
  function confirma(fatorId, codigo) {
    var c = String(codigo || '').replace(/\D/g, '');
    if (c.length !== 6) return Promise.reject(new Error('Digite os 6 números do app autenticador.'));
    return B.api('/auth/v1/factors/' + encodeURIComponent(fatorId) + '/challenge', { method: 'POST', body: {} }).then(function (d) {
      return B.api('/auth/v1/factors/' + encodeURIComponent(fatorId) + '/verify', { method: 'POST', body: { challenge_id: d.id, code: c } });
    }).then(function (r) { if (!r || !r.access_token) throw new Error('Código não aceito.'); return grava(r, B.email()); });
  }
  // novo autenticador: apaga cadastros abandonados (não confirmados) e devolve QR + chave
  function cadastra(nome) {
    return fatores().then(function (l) {
      var soltos = l.filter(function (f) { return f.status !== 'verified'; });
      return Promise.all(soltos.map(function (f) { return B.api('/auth/v1/factors/' + encodeURIComponent(f.id), { method: 'DELETE' }).catch(function () {}); }));
    }).then(function () {
      return B.api('/auth/v1/factors', { method: 'POST', body: { factor_type: 'totp', friendly_name: String(nome || 'Autenticador').slice(0, 40) + ' ' + new Date().toISOString().slice(0, 16), issuer: 'Base FL Admin' } });
    });
  }
  // janela do código (sem dependências: o painel não usa a folha do base.js)
  function pedeCodigo(fator) {
    return new Promise(function (ok, nao) {
      var v = document.createElement('div');
      v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
      v.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,9,9,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif';
      v.innerHTML = '<form style="max-width:360px;width:100%;background:#171A18;border:1px solid #262D28;border-radius:18px;padding:22px;color:#F4F0E4">' +
        '<h2 style="margin:0 0 6px;font-size:20px">Código do autenticador</h2>' +
        '<p style="margin:0 0 14px;color:#9D998C;font-size:14px;line-height:1.5">Abra o app autenticador e digite os 6 números de <b>Base FL Admin</b>.</p>' +
        '<input inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="width:100%;box-sizing:border-box;font-size:28px;letter-spacing:8px;text-align:center;padding:12px;border-radius:12px;border:1px solid #262D28;background:#0D0F0E;color:#F4F0E4">' +
        '<p data-erro style="min-height:18px;margin:10px 0 0;color:#E8795C;font-size:13px"></p>' +
        '<button style="width:100%;margin-top:8px;padding:12px;border:0;border-radius:12px;background:#F4F0E4;color:#141615;font-weight:700;font-size:15px">Confirmar</button>' +
        '<button type="button" data-sair style="width:100%;margin-top:8px;padding:10px;border:0;background:transparent;color:#9D998C;font-size:13px">Sair da conta</button></form>';
      document.body.appendChild(v);
      var f = v.querySelector('form'), i = v.querySelector('input'), e = v.querySelector('[data-erro]'), b = v.querySelector('button');
      setTimeout(function () { try { i.focus(); } catch (x) {} }, 50);
      v.querySelector('[data-sair]').onclick = function () { v.remove(); try { B.sair(); } catch (x) {} nao(new Error('Saiu da conta.')); };
      f.onsubmit = function (ev) {
        ev.preventDefault(); b.disabled = true; e.textContent = '';
        confirma(fator.id, i.value).then(function (s) { v.remove(); ok(s); }, function (x) { e.textContent = /invalid|expired/i.test(x.message) ? 'Código errado ou vencido. Confira no app.' : x.message; b.disabled = false; i.select(); });
      };
    });
  }
  var pendente = null;
  // garante sessão de 2 fatores quando a conta tem autenticador; sem autenticador, não faz nada
  function garante() {
    var s = B.sessao(); if (!s || aal(s) === 'aal2') return Promise.resolve();
    if (pendente) return pendente;
    pendente = fatores().then(function (l) { var v = verificados(l); return v.length ? pedeCodigo(v[0]) : null; })
      .then(function () { pendente = null; }, function (e) { pendente = null; throw e; });
    return pendente;
  }
  var rpc = B.rpc;
  B.rpc = function () { var a = arguments; return garante().then(function () { return rpc.apply(B, a); }); };
  window.MFA = { garante: garante, cadastra: cadastra, confirma: confirma, fatores: fatores, verificados: verificados, nivel: function () { var s = B.sessao(); return s ? aal(s) : null; } };
  // ao abrir a página já logado: pede o código antes de carregar os números
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { garante().catch(function () {}); });
  else garante().catch(function () {});
})();
