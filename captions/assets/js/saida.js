/* Pop-up de saída — TESTE só na página /captions/legendas.html (conteúdo das legendas).
   Mostra uma vez por pessoa, quando ela dá sinal de que vai sair: mouse indo para fora da janela (computador),
   botão "voltar" ou parada longa sem mexer (celular). Leva ao vídeo de demonstração com rastreio próprio. */
(function () {
  var LINK = "https://basefl.com/demonstracao/?utm_source=instagram&utm_medium=popup-saida&utm_campaign=base_captions&utm_content=conteudo-base-captions&src=basefl-popup-saida";
  var K = "bc_saida_demo", ATRASO = 10000, PARADO = 35000;
  var visto = false; try { visto = !!localStorage.getItem(K); } catch (e) {}
  if (visto) return;
  var inicio = Date.now(), aberto = false, caixa, ultimoFoco;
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
    try { if (localStorage.getItem(K)) return; localStorage.setItem(K, String(Date.now())); } catch (e) {}
    if (!caixa) monta();
    aberto = true; ultimoFoco = document.activeElement; caixa.classList.add("on");
    var b = caixa.querySelector("[data-sd=ir]"); if (b) b.focus();
    dl({ event: "popup_saida_exibido", motivo: motivo }); try { if (window.fbq) fbq("trackCustom", "PopupSaidaExibido", { motivo: motivo }); } catch (e) {}
  }
  function fecha() { aberto = false; if (caixa) caixa.classList.remove("on"); try { ultimoFoco && ultimoFoco.focus && ultimoFoco.focus(); } catch (e) {} }

  // computador: o mouse sai pela parte de cima da janela
  document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 0) mostra("mouse"); });

  // celular: botão "voltar" (cria uma entrada de histórico extra; ao voltar, a pessoa continua na página e vê o aviso; o segundo "voltar" sai normalmente)
  var tocou = false;
  function arma() {
    if (tocou) return; tocou = true;
    try { history.pushState({ sd: 1 }, "", location.href); } catch (e) {}
    window.addEventListener("popstate", function () { if (pronto() && !aberto) mostra("voltar"); else if (!pronto()) { try { history.back(); } catch (e) {} } });
  }
  window.addEventListener("touchstart", function () { setTimeout(arma, ATRASO); }, { once: true, passive: true });

  // celular: parada longa sem mexer
  var t; function zera() { clearTimeout(t); if (!("ontouchstart" in window)) return; t = setTimeout(function () { if (!document.hidden) mostra("parado"); }, PARADO); }
  ["touchstart", "scroll", "click"].forEach(function (ev) { window.addEventListener(ev, zera, { passive: true }); });
  zera();
})();
