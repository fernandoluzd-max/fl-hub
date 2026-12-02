/* PROTÓTIPO · etapa 4: página de ofertas personalizada. Roda ANTES do black.js do template:
   define window.BF_PRODUTOS e window.BF_OFERTA a partir do perfil simulado, e o template faz o resto (cartões, preço, contagem, animações). */
(function () {
  "use strict";
  var P = window.PRESENTE, R = P.sessao();
  var params = new URLSearchParams(location.search);

  function pronto(r) {
    if (!r || r.estado !== "oferta") { location.replace("index.html"); return; }
    window.__perfil = r; monta(r);
    var s = document.createElement("script"); s.src = "black.js?v=presente1"; s.defer = true; document.body.appendChild(s);
  }
  // o black.js do template só é carregado depois que o perfil existe
  document.addEventListener("DOMContentLoaded", function () { pronto(R); });

  /* ---------- catálogo de produtos (mesmos textos do template do natalalunos) ---------- */
  // Um BLOCO por ferramenta que falta: o que é, o que a pessoa recebe/faz (3 pontos objetivos) e onde usa.
  var CAT = {
    titulos: { id: "titulos", tipo: "Pack de títulos", nome: "Títulos Dinâmicos", icone: "../assets/oferta/img/titulos.webp", serve: "Títulos, ganchos e destaques prontos.", beneficio: "+70 estilos para prender a atenção logo no começo.", usa: "CapCut do computador (Windows ou Mac)",
      pontos: ["+70 estilos de título, gancho e destaque", "Você escolhe o estilo e troca o texto", "Instala pelo app Base FL e aparece no CapCut, pronto para usar"],
      midia: { video: "../assets/oferta/video/titulo-bold-template.mp4", poster: "../assets/oferta/video/titulo-bold-template.jpg" } },
    efeitos: { id: "efeitos", tipo: "Pack de áudio", nome: "Efeitos Sonoros", icone: "../assets/oferta/img/efeitos.webp", serve: "O som de cada corte, pronto para usar.", beneficio: "261 efeitos em 14 categorias.", usa: "CapCut do computador",
      pontos: ["261 efeitos sonoros, em 14 categorias", "Ficam dentro do CapCut: você acha pelo nome", "Arrasta para a timeline, sem procurar arquivo"],
      midia: { img: "../assets/oferta/img/efeitos-obj.webp" } },
    luts: { id: "luts", tipo: "Pack de cor", nome: "LUTs", icone: "../assets/oferta/img/luts.webp", serve: "Cor pronta para aplicar no seu vídeo.", beneficio: "23 filtros: 20 criativos e 3 para Log.", usa: "CapCut do computador",
      pontos: ["23 filtros de cor: 20 criativos e 3 para quem grava em Log", "Você aplica em Ajuste › LUT e a cor muda na hora", "As 3 de Log devolvem a cor ao vídeo que sai acinzentado da câmera"],
      midia: { img: "../assets/oferta/img/lut-demo-golden.jpg" } },
    assets: { id: "assets", tipo: "Pack de animações", nome: "Base FL Assets", icone: "../assets/oferta/img/assets.webp", serve: "Animações prontas para colocar por cima do vídeo.", beneficio: "100 animações em Full HD e 60 fps.", usa: "CapCut do computador",
      pontos: ["100 animações: setas, ícones e destaques", "Fundo transparente, em Full HD e 60 fps", "Entram na timeline como qualquer outro elemento"],
      midia: { video: "../assets/oferta/video/a001.mp4", poster: "../assets/oferta/video/a001.jpg" } },
    mood: { id: "mood", tipo: "Ferramenta online", nome: "Mood", icone: "../assets/oferta/img/mood.webp", serve: "Copia a cor de uma referência para o seu vídeo.", beneficio: "Cria o filtro de cor a partir de uma foto ou vídeo.", usa: "No navegador",
      pontos: ["Você coloca um print ou vídeo com a cor que quer copiar", "O Mood lê as cores da referência e do seu vídeo", "Você ajusta a intensidade e aplica no CapCut, Premiere, DaVinci ou Final Cut"],
      midia: { img: "../assets/oferta/img/g-golden.jpg" } },
    kit: { id: "kit", tipo: "4 ferramentas online", nome: "Kit Freelancer", icone: "../assets/oferta/img/kit.webp", serve: "Do briefing ao contrato, para quem edita para clientes.", beneficio: "4 ferramentas para quem edita para clientes.", usa: "No navegador, no celular ou no computador",
      pontos: ["Briefing: o cliente responde por um link", "Orçamento: o preço sai calculado", "Contrato pronto e painel de prazos das demandas"],
      midia: { img: "../assets/oferta/img/briefing.webp" } }
  };
  var TOTAL = 7;   // Base Captions + 6 ferramentas contáveis

  function monta(r) {
    var faltam = r.faltam.map(function (id) { return CAT[id]; }).filter(Boolean);
    var n = faltam.length;
    window.BF_PRODUTOS = { TITULO: n === 1 ? "A ferramenta que falta." : "As " + n + " ferramentas que faltam.", PRODUTOS: faltam };
    window.BF_OFERTA = {
      PRECO: String(r.preco), PRECO_DE: String(r.referencia_total), PRECO_AUTORIZADO: true,
      ROTULO: "Sua condição exclusiva de aluno",
      LEAD: n === 1 ? "Uma ferramenta ainda não está na sua conta. Complete o seu ecossistema com a condição que preparei para você." : n + " ferramentas ainda não estão na sua conta. Complete o seu ecossistema com a condição que preparei para você.",
      CTA: "Completar minha Base FL",
      CHECKOUT: "https://basefl.com/natalalunos/presente/oferta.html#comprar", ELEGIBILIDADE: { modo: "nenhum", endpoint: "" }
    };
    document.addEventListener("DOMContentLoaded", function () { preenche(r, faltam); });
    if (document.readyState !== "loading") preenche(r, faltam);
  }

  var feito = false;
  function preenche(r, faltam) {
    if (feito) return; feito = true;
    var $ = function (s) { return document.querySelector(s); }, tem = r.tem, nomes = P.privacidade() === "nomes";
    // topo
    var sub = $("[data-hero-sub]"), l2 = $("[data-hero-l2]");
    var k = tem.length;   // Base Captions já conta
    if (sub) sub.textContent = k >= 6 ? "Falta pouco para completar o seu ecossistema. Separei uma condição só para quem já é Base FL."
      : "Você já tem " + k + " das " + TOTAL + " ferramentas da Base FL. Separei o que falta para completar, com uma condição que só existe para quem já é aluno.";
    if (l2) l2.textContent = "Feito para quem já é Base FL.";
    // ecossistema
    var en = $("[data-eco-n]"); if (en) en.textContent = k + " de " + TOTAL + ".";
    var med = $("[data-eco-medidor]");
    if (med) { var h = ""; for (var i = 0; i < TOTAL; i++) h += '<i class="' + (i < k ? "on" : "") + '" style="--i:' + i + '"></i>'; med.innerHTML = h; }
    var lt = $("[data-eco-tem]"), lf = $("[data-eco-falta]"), ok = '<svg aria-hidden="true"><use href="#i-ok"/></svg>';
    if (lt) lt.innerHTML = nomes ? tem.map(function (id) { return "<li>" + ok + P.NOMES[id] + "</li>"; }).join("") : '<li class="so-n"><b>' + k + '</b> ferramentas já são suas</li>';
    if (lf) lf.innerHTML = r.faltam.map(function (id) { return '<li><span class="mais">+</span>' + P.NOMES[id] + "</li>"; }).join("");
    blocosDasFerramentas(r);
    var lst = document.querySelector("[data-rev-lista]"); if (lst) { new MutationObserver(function () { precosNaLista(r); }).observe(lst, { childList: true }); precosNaLista(r); }
    // ancoragem
    var an = $("[data-of-ancora]"); if (an) an.innerHTML = (r.faltam.length === 1 ? "Para completar a ferramenta que falta" : "Para completar as <b>" + r.faltam.length + " ferramentas</b> que faltam") + " na sua conta:";
    var ec = $("[data-of-eco]"); if (ec) ec.innerHTML = "Você economiza <b>" + P.reais(r.economia) + "</b> <span>·</span> <b>" + r.pct + "%</b> de desconto";
    // cliques: os botões do topo levam até a oferta; os da oferta e do final abrem o checkout (aqui, só um aviso)
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-cta]"); if (!a) return;
      var pos = a.getAttribute("data-cta"), h = a.getAttribute("href") || "";
      if (!/#comprar$/.test(h)) return;
      e.preventDefault(); e.stopPropagation();
      if (pos === "hero" || pos === "contador" || pos === "barra") { var alvo = document.getElementById("oferta"); if (alvo) { alvo.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(function () { alvo.scrollIntoView({ behavior: "smooth", block: "center" }); }, 900); } return; }
      if (a.getAttribute("aria-busy") === "true") return; a.setAttribute("aria-busy", "true");
      P.checkout(r.codigo).then(function (j) {
        a.removeAttribute("aria-busy");
        if (j && j.estado === "ok" && j.checkout_url) { var l = document.createElement("a"); l.href = j.checkout_url; l.rel = "noopener"; l.style.display = "none"; document.body.appendChild(l); l.click(); setTimeout(function () { location.href = j.checkout_url; }, 1500); }   // um clique de verdade num link da Greenn: o rastreador de links (UTMs, Pixel) age como nas outras páginas
        else if (j && j.estado === "token_invalido") { toast("Sua sessão expirou. Vamos voltar para você digitar o e-mail de novo."); setTimeout(function () { P.limpa(); location.href = "./"; }, 2200); }
        else toast("Não conseguimos abrir o checkout agora. Tente de novo em instantes ou fale com o suporte.");
      });
    }, true);
  }
  // os botões do topo mantêm o texto de "ver" (o preço só aparece na revelação, dentro da oferta)
  function rotulosDoTopo() {
    ["hero", "contador", "barra"].forEach(function (pos) {
      var a = document.querySelector('[data-cta="' + pos + '"]'); if (!a) return;
      var sp = a.querySelector("[data-cta-txt]"); if (!sp) return;
      function ajusta() { if (sp.textContent !== "Ver minha condição") sp.textContent = "Ver minha condição"; }
      ajusta(); new MutationObserver(ajusta).observe(sp, { childList: true, characterData: true, subtree: true });
    });
  }
  window.addEventListener("load", function () { setTimeout(rotulosDoTopo, 300); });
  /* preço por ferramenta: "de" (referência) riscado e "por" (parte do valor final, rateado), com o mesmo % de desconto em todas */
  function precoDe(r, id) {
    var it = (r.itens || []).filter(function (x) { return x.id === id; })[0]; if (!it) return "";
    var pct = r.pct;
    return '<div class="ft-preco"><span class="de">De <s>' + P.reais(it.de) + '</s></span><span class="por">por <b>' + P.reais(it.por) + '</b></span><em>−' + pct + '%</em></div>';
  }
  function precosNaLista(r) {
    var rt = {}, ul = document.querySelector("[data-rev-lista]"); (r.itens || []).forEach(function (x) { rt[x.id] = x; }); if (!ul) return;
    var porNome = {}; r.faltam.forEach(function (id) { porNome[P.NOMES[id]] = rt[id]; });
    ul.querySelectorAll("li").forEach(function (li) {
      var it = porNome[li.textContent.trim()]; if (!it || li.querySelector(".li-p")) return;
      li.insertAdjacentHTML("beforeend", '<span class="li-p"><s>' + P.reais(it.de) + "</s><b>" + P.reais(it.por) + "</b></span>");
    });
  }
  /* um bloco por ferramenta que falta (o template ainda desenha os cartões compactos, que ficam escondidos por CSS) */
  function blocosDasFerramentas(r) {
    var rev = document.querySelector(".rev"), g = document.querySelector("[data-rev-grade]"); if (!rev || !g || document.querySelector(".ft-lista")) return;
    var lista = document.createElement("div"); lista.className = "ft-lista";
    var ok = '<svg aria-hidden="true"><use href="#i-ok"/></svg>';
    r.faltam.forEach(function (id, k) {
      var p = CAT[id]; if (!p) return;
      var m = window.DEMOS && window.DEMOS[id] ? window.DEMOS[id]() : "";
      var b = document.createElement("article"); b.className = "ft-bloco rv"; b.style.setProperty("--i", k);
      b.innerHTML = '<div class="ft-midia">' + m + '</div><div class="ft-txt"><span class="ft-tipo">' + p.tipo + '</span><h3>' + p.nome + '</h3><p class="ft-serve">' + p.serve + '</p>' +
        '<ul>' + p.pontos.map(function (t) { return "<li>" + ok + t + "</li>"; }).join("") + '</ul><p class="ft-usa"><i>Onde usa</i>' + p.usa + "</p>" + precoDe(r, id) + "</div>";
      lista.appendChild(b);
    });
    g.insertAdjacentElement("beforebegin", lista);
    var els = lista.querySelectorAll(".rv");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { var d = x.target.querySelector(".dm"); if (x.isIntersecting) { x.target.classList.add("in"); if (d) d.classList.add("on"); } else if (d) d.classList.remove("on"); }); }, { threshold: .3 });
      els.forEach(function (e) { io.observe(e); });
    } else els.forEach(function (e) { e.classList.add("in"); });
  }
  var tt = null;
  function toast(t) { var el = document.querySelector("[data-toast]"); if (!el) return; el.textContent = t; el.hidden = false; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove("on"); }, 6000); }
})();
