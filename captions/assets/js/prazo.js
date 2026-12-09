/* Relógio regressivo da oferta. Prazo fixo (horário de Brasília). Quando chega a zero, os relógios somem sozinhos. */
(function () {
  var FIM = Date.parse("2027-01-01T00:00:00-03:00");
  var caixas = [].slice.call(document.querySelectorAll("[data-prazo]"));
  if (!caixas.length || isNaN(FIM)) return;
  var id = null;
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function passa() {
    var s = Math.floor((FIM - Date.now()) / 1000);
    if (s <= 0) { caixas.forEach(function (c) { c.hidden = true; }); document.documentElement.classList.remove("com-prazo"); clearInterval(id); return false; }
    var v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    caixas.forEach(function (c) {
      for (var k in v) c.querySelector("[data-p=" + k + "]").textContent = dois(v[k]);
      c.hidden = false;
    });
    document.documentElement.classList.add("com-prazo");
    return true;
  }
  if (passa()) id = setInterval(passa, 1000);
})();
