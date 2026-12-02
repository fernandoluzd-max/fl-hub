/* PROTÓTIPO · animações "como funciona" (HTML/SVG puros). Cada função devolve o HTML da demonstração de uma ferramenta.
   São ilustrações do processo, não gravações de tela. Aqui nada é imagem: tudo é vetor e fica nítido em qualquer tela. */
(function () {
  "use strict";
  var n = 0;
  var CURSOR = '<svg class="cursor %C%" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 2 4 7-3 1-4-7-5 4z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  function cur(c) { return CURSOR.replace("%C%", c); }

  // paisagem (usada em LUTs e Mood): céu, sol, colinas e lago
  function paisagem(quente) {
    var u = "p" + (++n);
    return '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (quente ? "#3a2a66" : "#6fa8d6") + '"/><stop offset=".7" stop-color="' + (quente ? "#f08a5d" : "#cfe4ef") + '"/><stop offset="1" stop-color="' + (quente ? "#ffd08a" : "#e9efe0") + '"/></linearGradient></defs>' +
      '<rect width="160" height="90" fill="url(#' + u + 'c)"/><circle cx="112" cy="40" r="10" fill="' + (quente ? "#fff0c4" : "#fff6d8") + '" opacity=".95"/>' +
      '<path d="M0 60 Q28 36 58 54 T118 50 T160 56 V90 H0Z" fill="' + (quente ? "#6b3b58" : "#4d8a6c") + '"/><path d="M0 72 Q40 56 82 70 T160 64 V90 H0Z" fill="' + (quente ? "#3a2144" : "#2f6a50") + '"/></svg>';
  }
  // cena com uma pessoa (Assets e Títulos): fundo suave + silhueta
  function pessoa() {
    return '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pe' + (++n) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3a4f"/><stop offset="1" stop-color="#0d1f2b"/></linearGradient></defs>' +
      '<rect width="160" height="90" fill="url(#pe' + n + ')"/><circle cx="80" cy="34" r="13" fill="#d9b48f"/><path d="M80 22c-9 0-14 6-14 12 5-4 10-7 14-7s9 3 14 7c0-6-5-12-14-12z" fill="#2a1d14"/><path d="M48 90c2-20 14-30 32-30s30 10 32 30z" fill="#e8c46f"/></svg>';
  }
  function passos(lista) { return '<div class="dm-passos">' + lista.map(function (t, i) { return '<span class="p' + (i + 1) + '"><b>' + (i + 1) + "</b>" + t + "</span>"; }).join("") + "</div>"; }
  function envolve(id, cls, miolo, lista) { return '<div class="dm ' + cls + '" data-dm="' + id + '" role="img" aria-label="Animação que mostra como funciona: ' + lista.join(", ") + '"><div class="dm-tela">' + miolo + '</div><p class="dm-nota">Ilustração</p>' + passos(lista) + "</div>"; }

  var D = window.DEMOS = {};

  D.efeitos = function () {
    var m = '<div class="painel ef-painel"><span class="pt">Sons</span><div class="ef-busca"><svg class="ef-lupa" width="12" height="12" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" fill="none" stroke="#f7f0de" stroke-width="2.4"/><path d="M15 15l5 5" stroke="#f7f0de" stroke-width="2.4" stroke-linecap="round"/></svg><span class="ef-q">whoosh</span></div>' +
      '<div class="linha ef-lin l1"><i></i><em></em></div><div class="linha ef-lin l2"><i></i><em></em></div><div class="linha ef-lin l3"><i></i><em></em></div></div>' +
      '<div class="painel ef-tl"><span class="pt">Linha do tempo</span><div class="ef-pista ef-vid"><i class="a"></i><i class="b"></i></div><div class="ef-pista ef-aud"></div></div>' +
      '<div class="ef-corte"></div><div class="ef-anel"></div><div class="ef-anel b"></div><div class="ef-chip"><i></i></div>' + cur("ef-cur") + '<div class="ef-nota">Som no corte</div>';
    return envolve("efeitos", "", m, ["Procure pelo nome", "Arraste para o corte", "O som toca no corte"]);
  };

  D.luts = function () {
    var m = '<div class="lt-quadro"><div class="camada grade">' + paisagem(false) + '</div><div class="camada plano">' + paisagem(false) + '</div><span class="lt-tag a">Antes</span><span class="lt-tag d">Depois</span></div>' +
      '<div class="painel lt-painel"><span class="pt">Ajuste</span><span class="lt-crumb">Ajuste › LUT</span>' +
      '<div class="lt-item i1"><i></i><em></em></div><div class="lt-item i2"><i></i><em></em></div><div class="lt-item i3"><i></i><em></em></div></div>' + cur("lt-cur");
    return envolve("luts", "", m, ["Abra Ajuste › LUT", "Escolha o filtro", "A cor muda na hora"]);
  };

  D.mood = function () {
    var cores = ["#322815", "#473921", "#604d2e", "#b9aa86", "#f7f2e1"], eds = ["CapCut", "Premiere", "DaVinci", "Final Cut"];
    var m = '<div class="md-win"><div class="md-bar"><i></i><i></i><i></i><span>Mood</span><em class="s1">Escolhendo a cor</em><em class="s2">Lendo as cores</em><em class="s3">LUT pronta</em></div>' +
      '<div class="md-tag r">Referência</div><div class="md-ref"><img src="../assets/mood/ref-dourado.webp" alt="" width="300" height="300" loading="lazy"></div>' +
      '<div class="md-pal">' + cores.map(function (c, i) { return '<i style="background:' + c + ";--k:" + i + '"></i>'; }).join("") + '</div>' +
      '<div class="md-ponte"></div>' +
      '<div class="md-tag v">Seu vídeo</div><div class="md-vid"><img class="a" src="../assets/mood/antes.webp" alt="" width="540" height="676" loading="lazy"><img class="b" src="../assets/mood/dourado.webp" alt="" width="540" height="676" loading="lazy"><i class="fio"></i><div class="scan"></div></div>' +
      '<div class="md-eds">' + eds.map(function (e, i) { return '<span style="--k:' + i + '">' + e + "</span>"; }).join("") + '</div>' +
      '<div class="md-pe pe1">Cores da referência separadas</div><div class="md-pe pe2">Comparando com o seu vídeo · pele protegida</div>' +
      '<div class="md-pe pe3"><span class="int">Intensidade <b><u></u></b></span><span class="arq">mood-dourado.cube ✓</span></div></div>';
    return envolve("mood", "", m, ["Escolha a cor", "Mostre o seu vídeo", "Aplique no seu editor"]);
  };

  D.kit = function () {
    var cena1 = '<div class="kt-cena c1"><span class="kt-t">1 · Briefing</span><div class="kt-link">cliente recebe um link</div><div class="kt-cel"><div class="kt-campo"><i></i></div><div class="kt-campo"><i></i></div><div class="kt-campo"><i></i></div><div class="kt-env">ENVIAR</div></div><div class="kt-ok">Respondido</div></div>';
    var cena2 = '<div class="kt-cena c2"><span class="kt-t">2 · Orçamento</span><div class="kt-card"><div class="kt-it"><em></em><b>R$ 400</b></div><div class="kt-it"><em></em><b>R$ 600</b></div><div class="kt-it"><em></em><b>R$ 280</b></div><div class="kt-tot"><span>Total</span><b>R$ 1.280</b></div></div></div>';
    var cena3 = '<div class="kt-cena c3"><span class="kt-t">3 · Contrato</span><div class="kt-doc"><i></i><i></i><i></i><i></i><svg viewBox="0 0 60 24" aria-hidden="true"><path d="M2 18C8 4 12 4 14 14S20 22 26 10 32 6 34 14s6 6 10-4 8-4 14 0"/></svg></div><div class="kt-pronto">Pronto</div></div>';
    var cena4 = '<div class="kt-cena c4"><span class="kt-t">4 · Prazos</span><div class="kt-col k1"><h6>A fazer</h6><div class="kt-dem d1"><em></em><u></u></div><div class="kt-dem d2"><em></em><u></u></div></div><div class="kt-col k2"><h6>Em edição</h6></div><div class="kt-col k3"><h6>Entregue</h6></div></div>';
    return envolve("kit", "dm4", '<div class="painel kt-tela">' + cena1 + cena2 + cena3 + cena4 + "</div>", ["Briefing por link", "Orçamento calculado", "Contrato pronto", "Painel de prazos"]);
  };

  D.assets = function () {
    var ic = [
      '<svg viewBox="0 0 40 40"><path d="M6 30L30 10M18 10h12v12"/></svg>',
      '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M20 5l4.5 10 11 1-8.3 7.4 2.5 10.7L20 28l-9.7 6.1 2.5-10.7L4.5 16l11-1z"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M5 28c8-6 22-6 30 0M5 20h30"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M10 8l18 12-8 2 5 9-4 2-5-9-6 6z"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M8 12h24v14H18l-6 6v-6H8z"/></svg>'];
    var m = '<div class="as-quadro"><div class="camada">' + pessoa() + '</div><svg class="as-anel" viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="30"/></svg><svg class="as-seta" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 52L48 12M26 12h22v22"/></svg></div>' +
      '<div class="painel as-painel"><span class="pt">Animações</span><div class="as-grade">' + ic.map(function (s, i) { return '<div class="as-t t' + (i + 1) + '">' + s + "</div>"; }).join("") + '</div></div>' + cur("as-cur") + '<div class="as-lbl">Fundo transparente</div>';
    return envolve("assets", "", m, ["Escolha a animação", "Coloque sobre o vídeo", "Ela anima sozinha"]);
  };

  D.titulos = function () {
    var m = '<div class="tt-quadro"><div class="camada">' + pessoa() + '</div><div class="tt-tit"><span>O</span> <span class="d" style="animation-delay:.12s">SEGREDO</span> <span style="animation-delay:.24s">DO</span> <span style="animation-delay:.36s">CORTE</span></div></div>' +
      '<div class="painel tt-painel"><span class="pt">Estilos</span><div class="tt-chip c1">Bold</div><div class="tt-chip c2">Destaque</div><div class="tt-chip c3">Serifado</div><div class="tt-campo"><span class="tt-q">O segredo do corte</span></div></div>' + cur("tt-cur");
    return envolve("titulos", "", m, ["Escolha o estilo", "Troque o texto", "O título entra animado"]);
  };
})();
