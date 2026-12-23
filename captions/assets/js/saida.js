/* Pop-up de saída — TESTE só na página /captions/legendas.html (conteúdo das legendas).
   Mostra uma vez por pessoa, quando ela dá sinal de que vai sair: mouse indo para fora da janela (computador),
   botão "voltar" ou parada longa sem mexer (celular). Leva ao vídeo de demonstração com rastreio próprio. */
(function () {
  var LINK = "https://basefl.com/demonstracao/?utm_source=instagram&utm_medium=popup-saida&utm_campaign=base_captions&utm_content=conteudo-base-captions&src=basefl-popup-saida";
  var K = "bc_saida_demo", ATRASO = 10000, PARADO = 35000;
  var TESTE = /[?&]popup=teste\b/.test(location.search);   // ?popup=teste: mostra em 2 s e ignora o "uma vez por pessoa" (só para você conferir)
  var visto = false; try { visto = !!localStorage.getItem(K); } catch (e) {}
  if (visto && !TESTE) return;
  var inicio = Date.now() - (TESTE ? ATRASO : 0), aberto = false, caixa, ultimoFoco;
  function dl(o) { try { (window.dataLayer = window.dataLayer || []).push(o); } catch (e) {} }
  function pronto() { return Date.now() - inicio >= ATRASO; }
  function ocupado() { return document.body.style.overflow === "hidden" || document.querySelector(".aviso.on,.av.on,[role=dialog]:not(.sd)[open]"); }
  function monta() {
    caixa = document.createElement("div"); caixa.className = "sd"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-modal", "true"); caixa.setAttribute("aria-labelledby", "sd-t");
    caixa.innerHTML = '<div class="sd-card"><button class="sd-x" type="button" aria-label="Fechar">×</button>' +
      '<span class="sd-k">Antes de sair</span><h2 class="sd-t" id="sd-t">Ficou com dúvida de como funciona?</h2>' +
      '<p class="sd-p">Eu gravei um vídeo mostrando, passo a passo, como o Base Captions funciona na prática.</p>' +
      '<a class="btn" href="' + LINK + '" data-sd="ir"><span>Ver o vídeo</span><svg aria-hidden="true"><use href="#i-seta"/></svg></a>' +
      '<button class="sd-n" type="button">Agora não</button></div>';
    document.body.appendChild(caixa);
    caixa.addEventListener("click", function (e) { if (e.target === caixa || e.target.closest(".sd-x,.sd-n")) fecha(); });
    caixa.querySelector("[data-sd=ir]").addEventListener("click", function () {
      dl({ event: "popup_saida_clique" }); try { if (window.fbq) fbq("trackCustom", "PopupSaidaVideo", { origem: "legendas" }); } catch (e) {}
    });
    document.addEventListener("keydown", function (e) { if (aberto && e.key === "Escape") fecha(); });
  }
  function mostra(motivo) {
    if (aberto || !pronto() || ocupado()) return;
    if (!TESTE) { try { if (localStorage.getItem(K)) return; localStorage.setItem(K, String(Date.now())); } catch (e) {} }
    if (!caixa) monta();
    aberto = true; ultimoFoco = document.activeElement; caixa.classList.add("on");
    var b = caixa.querySelector("[data-sd=ir]"); if (b) b.focus();
    dl({ event: "popup_saida_exibido", motivo: motivo }); try { if (window.fbq) fbq("trackCustom", "PopupSaidaExibido", { motivo: motivo }); } catch (e) {}
  }
  function fecha() { aberto = false; if (caixa) caixa.classList.remove("on"); try { ultimoFoco && ultimoFoco.focus && ultimoFoco.focus(); } catch (e) {} }

  // computador: o mouse sai pela parte de cima da janela
  document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 0) mostra("mouse"); });

  // celular: botão "voltar". A entrada extra de histórico é criada dentro de um toque real (senão o Chrome a ignora).
  // Ao voltar, a pessoa continua na página e vê o aviso; se não der para mostrar, volta mais uma vez, para ela nunca ficar presa.
  var armado = false;
  function arma() {
    if (armado || !pronto()) return; armado = true;
    try { history.pushState({ sd: 1 }, "", location.href); } catch (e) { return; }
    window.addEventListener("popstate", function () {
      if (!armado) return;
      armado = false;
      if (pronto() && !aberto) { mostra("voltar"); if (!aberto) { try { history.back(); } catch (e) {} } }
    });
  }
  ["touchend", "click"].forEach(function (ev) { window.addEventListener(ev, arma, { passive: true }); });
  if (TESTE) setTimeout(function () { mostra("teste"); }, 2000);

  // celular: parada longa sem mexer
  var t; function zera() { clearTimeout(t); if (!("ontouchstart" in window)) return; t = setTimeout(function () { if (!document.hidden) mostra("parado"); }, PARADO); }
  ["touchstart", "scroll", "click"].forEach(function (ev) { window.addEventListener(ev, zera, { passive: true }); });
  zera();
})();
