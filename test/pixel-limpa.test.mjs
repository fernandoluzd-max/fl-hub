// Testa a limpeza de endereço do pixel.js: tokens de login saem ANTES do PageView; campanha (UTM, fbclid) fica.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
function roda(arquivo, href) {
  const enviados = []; let atual = href;
  const ctx = { URL, Array, console, setTimeout,
    location: { get href() { return atual; }, get pathname() { return new URL(atual).pathname; } },
    history: { state: null, replaceState(_s, _t, rel) { atual = new URL(rel, atual).href; } },
    document: { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }], addEventListener() {} },
  };
  ctx.window = ctx;
  // fbq falso: registra o endereço que a Meta receberia (dl = location.href no momento do evento)
  ctx.fbq = function (acao, ev) { if (acao === 'track') enviados.push({ ev, dl: ctx.location.href }); }; ctx.fbq.callMethod = null;
  vm.runInNewContext(fs.readFileSync(arquivo, 'utf8'), ctx);
  return { enviados, final: atual };
}
for (const arq of ['pixel.js', 'captions/pixel.js', 'captions-teste/pixel.js']) {
  test(`${arq}: token de redefinição no # não chega ao PageView`, () => {
    const r = roda(arq, 'https://basefl.com/?utm_source=ig&utm_campaign=natal#access_token=AAA.BBB.CCC&refresh_token=rrr&type=recovery');
    assert.equal(r.enviados[0].ev, 'PageView'); assert.equal(r.final, 'https://basefl.com/?utm_source=ig&utm_campaign=natal');
    assert.ok(!/AAA|rrr|recovery/.test(r.enviados.map(e => e.dl).join()));
  });
  test(`${arq}: token_hash, passe, código e erro na query/hash saem`, () => {
    for (const h of ['https://basefl.com/conheca/luts/?token_hash=xyz&type=magiclink', 'https://basefl.com/conheca/luts/#passe=abc123', 'https://basefl.com/?code=0f8fad5b-d9cb-469f-a165-70867728950e', 'https://basefl.com/#error=access_denied&error_code=otp_expired&error_description=x']) {
      const r = roda(arq, h); assert.ok(!/xyz|abc123|0f8fad5b|otp_expired/.test(r.final + r.enviados.map(e => e.dl).join()), h);
    }
  });
  test(`${arq}: campanha e âncoras intactas`, () => {
    for (const h of ['https://basefl.com/conheca/legendas/?utm_source=fb&utm_medium=cpc&utm_content=x&fbclid=IwAR1&de=email', 'https://basefl.com/captions/#planos', 'https://basefl.com/?code=NATAL10', 'https://basefl.com/presente/?c=app&t=abc', 'https://basefl.com/oferta/mood/?token=GREENN-1CLIQUE&sale_id=9&utm_source=greenn', 'https://basefl.com/completa/black-friday/1/?t=abc&error=x']) {
      const r = roda(arq, h); assert.equal(r.final, h); assert.equal(r.enviados[0].dl, h);
    }
  });
}
