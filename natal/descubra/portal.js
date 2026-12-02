/* PROTÓTIPO · portal "Descubra seu presente": etapa 1 (entrada), 2 (carregamento), 3 (pop-up). */
(function () {
  "use strict";
  var P = window.PRESENTE, $ = function (s, c) { return (c || document).querySelector(s); }, html = document.documentElement;
  var form = $("[data-form]"), campo = $("#ptEmail"), erro = $("[data-erro]"), carrega = $("[data-carrega]"), msg = $("[data-msg]"),
      aviso = $("[data-aviso]"), modal = $("[data-modal]"), reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SUPORTE = "https://wa.me/5547996974735?text=Oi!%20Tenho%20uma%20d%C3%BAvida%20sobre%20o%20meu%20presente%20de%20Natal%20da%20Base%20FL.";
  var MSGS = ["Procurando sua oferta…", "Preparando sua surpresa de Natal…"];
  var ocupado = false, timers = [], ultimoFoco = null;

  function etapa(e) { html.setAttribute("data-etapa", e); }
  function limpaTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- etapa 1 → 2 ---------- */
  function mostraErro(t) { erro.textContent = t; erro.hidden = !t; form.classList.toggle("erro", !!t); }
  campo.addEventListener("input", function () { if (!erro.hidden) mostraErro(""); });
  form.addEventListener("submit", function (e) { e.preventDefault(); enviar(); });

  function enviar() {
    if (ocupado) return;
    var v = String(campo.value || "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { mostraErro("Digite o e-mail completo, como voce@email.com."); campo.focus(); return; }
    mostraErro(""); ocupado = true; if (document.activeElement) document.activeElement.blur();
    aviso.hidden = true; carrega.hidden = false; etapa("carrega");
    var t0 = Date.now(), i = 0; msg.textContent = MSGS[0]; msg.className = "on";
    function proxima() {
      i++; if (i >= MSGS.length) return;
      msg.classList.remove("on"); msg.classList.add("sai");
      timers.push(setTimeout(function () { msg.textContent = MSGS[i]; msg.className = "on"; timers.push(setTimeout(proxima, 1000)); }, 260));
    }
    timers.push(setTimeout(proxima, 950));
    P.identificar(v).then(function (r) {
      var resto = Math.max(0, 700 - (Date.now() - t0));      // a 1ª mensagem aparece tempo suficiente para ser lida; sem espera artificial além disso
      setTimeout(function () { limpaTimers(); carrega.hidden = true; ocupado = false; resposta(r); }, resto);
    });
  }

  /* ---------- respostas ---------- */
  /* oferta pública (quem não tem cadastro): leva as UTMs do link divulgado */
  function publica() { var o = P.origem(), q = new URLSearchParams(o).toString(); return "/natal/" + (q ? "?" + q : ""); }
  function resposta(r) {
    if (r.estado === "nao_encontrado") { var c = $("[data-cortina]"); c.classList.add("on"); setTimeout(function () { location.href = publica(); }, reduz ? 60 : 560); return; }
    if (r.estado === "oferta") { etapa("modal"); return abreModal(r); }
    etapa("aviso");
    var t = $("[data-aviso-t]"), p = $("[data-aviso-p]"), ac = $("[data-aviso-ac]"); ac.innerHTML = "";
    function btn(txt, fn, link) { var a = document.createElement(link ? "a" : "button"); if (link) { a.href = link; a.target = "_blank"; a.rel = "noopener"; } else a.type = "button"; a.className = link === "#" || !link && !fn ? "pt-link" : "btn"; a.innerHTML = "<span>" + txt + "</span>"; if (fn) a.addEventListener("click", fn); return a; }
    function outro() { return btn("Tentar outro e-mail", function () { aviso.hidden = true; etapa("entrada"); campo.value = ""; campo.focus(); }); }
    function lk(txt, href) { var a = document.createElement("a"); a.className = "pt-link"; a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = txt; return a; }
    if (r.estado === "completo") {
      t.innerHTML = "Você já tem a Base FL <em>completa.</em>";
      p.textContent = "Não há nada a completar: todas as ferramentas já estão na sua conta. Obrigado por fazer parte da Base FL.";
      ac.append(lk("Falar com o suporte", SUPORTE), outro());
    } else if (r.estado === "sem_captions") {
      t.innerHTML = "Seu presente de Natal é <em>outro.</em>";
      p.textContent = "A condição personalizada é para quem já tem o Base Captions. Para você, a Base FL completa está numa condição especial de Natal.";
      ac.append(btn("Ver minha condição", null, "https://basefl.com/natalalunos/"), outro());
    } else if (r.estado === "pendente") {
      t.innerHTML = "Seu pagamento ainda está <em>em análise.</em>";
      p.textContent = "Assim que for aprovado, seu presente aparece aqui. Costuma levar poucos minutos. Tente de novo daqui a pouco.";
      ac.append(outro(), lk("Falar com o suporte", SUPORTE));
    } else if (r.estado === "muitas_tentativas") {
      t.innerHTML = "Muitas <em>tentativas.</em>";
      p.textContent = "Por segurança, pausamos as consultas deste aparelho. Tente de novo em alguns minutos ou fale com o suporte.";
      ac.append(btn("Ver a oferta de Natal", function () { location.href = publica(); }), lk("Falar com o suporte", SUPORTE));
    } else if (r.estado === "sem_oferta") {
      t.innerHTML = "Seu pacote já está <em>em andamento.</em>";
      p.textContent = "Você já tem parte do que há na Base FL completa, e sua condição é tratada pelo suporte. Fale com a gente e a gente te ajuda.";
      ac.append(btn("Falar com o suporte", null, SUPORTE), outro());
    } else if (r.estado === "em_liberacao") {
      t.innerHTML = "Sua compra está sendo <em>liberada.</em>";
      p.textContent = "Assim que ela terminar de ser liberada, o seu presente aparece aqui. Costuma levar poucos minutos.";
      ac.append(outro(), lk("Falar com o suporte", SUPORTE));
    } else if (r.estado === "encerrada") {
      t.innerHTML = "O Natal Base FL <em>terminou.</em>";
      p.textContent = "Esta condição não está mais disponível. Obrigado por fazer parte da Base FL.";
      ac.append(lk("Falar com o suporte", SUPORTE));
    } else {
      t.innerHTML = "Algo <em>não saiu como esperado.</em>"; p.textContent = "Tente de novo em instantes."; ac.append(outro(), btn("Ver a oferta de Natal", function () { location.href = publica(); }));
    }
    aviso.hidden = false;
  }

  /* ---------- etapa 3: pop-up ---------- */
  function abreModal(r) {
    var lista = $("[data-m-lista]"), nomes = P.privacidade() === "nomes";
    lista.innerHTML = "";
    var ok = '<svg aria-hidden="true"><use href="#i-ok"/></svg>';
    if (nomes) r.tem.forEach(function (id, k) { var li = document.createElement("li"); li.style.animationDelay = (0.95 + k * 0.16) + "s"; li.innerHTML = ok + "<span>" + P.NOMES[id] + "</span>"; lista.appendChild(li); });
    else { var li = document.createElement("li"); li.className = "so-n"; li.style.animationDelay = "1s"; li.innerHTML = "<span><b>" + r.tem.length + "</b> ferramentas da Base FL já são suas</span>"; lista.appendChild(li); }
    $("[data-m-intro]").textContent = nomes ? "Você já faz parte da Base FL e possui:" : "Você já faz parte da Base FL.";
    var fecho = $("[data-m-fecho]"); fecho.style.animationDelay = (1.05 + (nomes ? r.tem.length : 1) * 0.16 + 0.2) + "s";
    $(".pt-btn", modal).style.animationDelay = (1.3 + (nomes ? r.tem.length : 1) * 0.16 + 0.3) + "s";
    $(".pt-voltar", modal).style.animationDelay = (1.5 + (nomes ? r.tem.length : 1) * 0.16 + 0.3) + "s";
    var mini = $("[data-mini-presente]"); if (!mini.firstChild) { var s = $(".pt-svg").cloneNode(true); var d = s.querySelector("defs"); if (d) d.remove(); mini.appendChild(s); }
    modal.classList.remove("aberto"); modal.hidden = false; ultimoFoco = document.activeElement;
    document.body.style.overflow = "hidden";
    setTimeout(function () { modal.classList.add("aberto"); confete(); }, 380);
    setTimeout(function () { var b = $("[data-revelar]", modal); if (b) b.focus({ preventScroll: true }); }, 2400);
  }
  function fechaModal() { modal.hidden = true; document.body.style.overflow = ""; aviso.hidden = true; etapa("entrada"); ocupado = false; campo.focus(); P.limpa(); }
  modal.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-fechar]")) fechaModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) fechaModal(); });
  $("[data-revelar]").addEventListener("click", function () {
    var c = $("[data-cortina]"); c.classList.add("on");
    setTimeout(function () { location.href = "/natalalunos/presente/oferta.html"; }, reduz ? 60 : 560);
  });

  /* confete discreto: poucas partículas douradas, brancas e vermelhas, uma só vez */
  function confete() {
    if (reduz) return;
    var cv = $("[data-confete]"), box = cv.parentNode, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = box.clientWidth, H = Math.min(box.clientHeight, 520); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
    var g = cv.getContext("2d"); g.scale(dpr, dpr);
    var cores = ["#f0d58f", "#e8c46f", "#fff6d8", "#ff4a52", "#f7f0de"], ps = [], n = 54;
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = 5 + Math.random() * 7.5; ps.push({ x: W / 2, y: 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 4 + Math.random() * 5, h: 7 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: cores[i % cores.length], vida: 0 }); }
    var t0 = performance.now();
    (function quadro(t) {
      var dt = t - t0; g.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += .16; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; var al = Math.max(0, 1 - dt / 2100); g.save(); g.globalAlpha = al; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      if (dt < 2200) requestAnimationFrame(quadro); else g.clearRect(0, 0, W, H);
    })(t0);
  }

  // voltando da página de ofertas: o aluno cai de novo na entrada, limpa
  window.addEventListener("pageshow", function (e) { if (e.persisted) { $("[data-cortina]").classList.remove("on"); fechaModal(); } });
})();
