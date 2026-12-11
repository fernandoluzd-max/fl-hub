/* ==========================================================================
   BASE CAPTIONS · DEMONSTRAÇÃO — player, contador, orientação, rastreio.
   Tudo que muda fica em config.js. Sem dependências.
   ========================================================================== */
(function () {
  "use strict";
  var CFG = window.DEMO_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var doc = document, html = doc.documentElement;
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conexao = navigator.connection || {};
  var poupa = conexao.saveData === true || /(^|-)2g$/.test(conexao.effectiveType || "");

  /* ---------- textos vindos da configuração ---------- */
  $$("[data-cfg]").forEach(function (el) { var v = CFG[el.getAttribute("data-cfg")]; if (typeof v === "string" && v) el.textContent = v; });

  /* ---------- 1. Origem (UTMs): só repassa o que a pessoa realmente trouxe ---------- */
  var CHAVES = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "src", "sck", "xcod", "fbclid", "gclid", "gbraid", "wbraid", "ttclid", "msclkid"];
  var entrada = (function () {
    var p = new URLSearchParams(location.search), o = {}, tem = false;
    CHAVES.forEach(function (k) { var v = p.get(k); if (v) { o[k] = v; tem = true; } });
    var chave = "bcd_entrada";
    try {
      if (tem) sessionStorage.setItem(chave, JSON.stringify(o));      // chegada nova (outra campanha, anúncio...) vence a anterior
      else { var s = sessionStorage.getItem(chave); if (s) { o = JSON.parse(s) || {}; tem = Object.keys(o).length > 0; } }
    } catch (e) {}
    o.__tem = tem;
    return o;
  })();
  function linkVendas() {
    var u;
    try { u = new URL(CFG.PAGINA_VENDAS || "/captions/", location.href); } catch (e) { return CFG.PAGINA_VENDAS || "/captions/"; }
    var sem = CFG.SEM_UTM || {}, k;
    if (entrada.__tem) { for (k in entrada) if (k !== "__tem") u.searchParams.set(k, entrada[k]); }
    else { for (k in sem) u.searchParams.set(k, sem[k]); }       // chegou sem origem: marca só a passagem pela demonstração
    if (!u.searchParams.has("src") && CFG.SRC_PADRAO) u.searchParams.set("src", CFG.SRC_PADRAO);
    return u.toString();
  }
  var HREF_VENDAS = linkVendas();
  $$("[data-link-vendas]").forEach(function (a) { a.setAttribute("href", HREF_VENDAS); });

  /* ---------- 2. Eventos (mesma estrutura da página de vendas: dataLayer + pixel customizado). Nunca dispara compra. ---------- */
  var disparados = {};
  function evento(nome, extra, uma) {
    if (uma) { if (disparados[nome]) return; disparados[nome] = 1; }
    var o = { event: nome, produto: "base_captions", pagina: "demonstracao" }, k;
    for (k in entrada) if (k !== "__tem") o[k] = entrada[k];
    for (k in (extra || {})) o[k] = extra[k];
    try { (window.dataLayer = window.dataLayer || []).push(o); } catch (e) {}
    try { if (typeof window.fbq === "function") window.fbq("trackCustom", nome, extra || {}); } catch (e) {}
  }
  evento("demo_view", null, true);
  $$("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { evento(a.getAttribute("data-cta") === "barra_fixa" ? "demo_cta_barra_click" : "demo_cta_click", { posicao: a.getAttribute("data-cta") }); }); });

  /* ---------- 3. Contador regressivo (data absoluta, hora de Brasília; igual para todos) ---------- */
  var FIM = Date.parse(CFG.FIM_LANCAMENTO || "");
  var desvio = 0;                                          // acerto do relógio do aparelho com o do servidor
  try { fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then(function (r) { var d = Date.parse(r.headers.get("date") || ""); if (!isNaN(d) && Math.abs(d - Date.now()) > 3000) desvio = d - Date.now(); }).catch(function () {}); } catch (e) {}
  var caixas = $$("[data-prazo]"), ultimo = {};
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function relogio() {
    if (!caixas.length || isNaN(FIM)) return;
    var s = Math.floor((FIM - (Date.now() + desvio)) / 1000);
    if (s < 0) {                                           // acabou: some a urgência
      caixas.forEach(function (c) { c.remove(); }); caixas = [];
      html.classList.add("sem-prazo"); atualizaBarra(); return;
    }
    var v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    caixas.forEach(function (c) {
      c.hidden = false;
      $$("[data-p]", c).forEach(function (el) {
        var k = el.getAttribute("data-p"), t = dois(v[k]);
        if (el.textContent !== t) { el.textContent = t; if (el.classList.contains("num") && !calmo) { el.classList.remove("troca"); void el.offsetWidth; el.classList.add("troca"); } }
      });
    });
    setTimeout(relogio, 1000 - ((Date.now() + desvio) % 1000) + 5);
  }
  relogio();

  /* ---------- 4. Player ---------- */
  var player = $("#player"), vid = $("#vid"), previa = $("#previa"), capa = $("#capa");
  var bPlay = $("#bPlay"), barra = $("#barra"), okEl = $("#ok"), bufEl = $("#buf"), bola = $("#bola"), dica = $("#dica");
  var tAtual = $("#tAtual"), tTotal = $("#tTotal"), espera = $("#espera"), erroEl = $("#erro");
  var volR = $("#volR"), volBox = $("#vol"), bMudo = $("#bMudo"), bVel = $("#bVel"), velMenu = $("#velMenu"), velT = $("#velT"), bFs = $("#bFs");
  var DUR0 = CFG.VIDEO_DURACAO_FALLBACK || 0;
  var srcOk = false, iniciou = false, assistido = 0, ultT = null, fsUsado = false, ocultaT = 0, pseudo = false, eraTocando = false, fsAnim = 0;
  try { fsUsado = sessionStorage.getItem("bcd_fs") === "1"; } catch (e) {}

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0; t = Math.floor(t);
    var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
    return h ? h + ":" + dois(m) + ":" + dois(s) : m + ":" + dois(s);
  }
  function dur() { return isFinite(vid.duration) && vid.duration > 0 ? vid.duration : DUR0; }
  function pitch() { vid.preservesPitch = true; vid.webkitPreservesPitch = true; vid.mozPreservesPitch = true; }
  pitch();
  tTotal.textContent = fmt(DUR0); $("#capaDurT").textContent = fmt(DUR0);

  // metadados do vídeo (só alguns KB via Range); o arquivo todo só é baixado conforme a reprodução
  function carregaFonte() {
    if (srcOk) return; srcOk = true;
    vid.preload = "metadata"; vid.src = CFG.VIDEO_URL; try { vid.load(); } catch (e) {}
  }
  function quandoOcioso(fn) { if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 2500 }); else setTimeout(fn, 1200); }
  window.addEventListener("load", function () { quandoOcioso(function () { if (!poupa) carregaFonte(); iniciaPrevia(); }); });

  // prévia animada silenciosa (trechos reais; ~200 KB). Se o navegador bloquear, fica a capa (quadro real do vídeo).
  var previaPronta = false;
  function iniciaPrevia() {
    if (calmo || poupa || previaPronta || !CFG.PREVIA) return; previaPronta = true;
    previa.muted = true; previa.defaultMuted = true; previa.preload = "auto"; previa.src = CFG.PREVIA;
    previa.addEventListener("playing", function () { previa.classList.add("on"); });
    tocaPrevia();
    // visível e aba ativa → toca; senão pausa (economiza bateria)
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { previa._vis = es[0].isIntersecting; previa._vis ? tocaPrevia() : previa.pause(); }, { threshold: .15 }).observe(player);
    doc.addEventListener("visibilitychange", function () { doc.hidden ? previa.pause() : tocaPrevia(); });
    var destrava = function () { tocaPrevia(); };               // iPhone em economia de energia: o primeiro toque liberta a prévia
    previa.addEventListener("suspend", function () { if (previa.paused) addEventListener("touchend", destrava, { once: true, passive: true }); });
  }
  function tocaPrevia() { if (player.getAttribute("data-estado") !== "capa" || doc.hidden) return; var p = previa.play(); if (p && p.catch) p.catch(function () { addEventListener("touchend", tocaPrevia, { once: true, passive: true }); }); }

  function estado(e) { player.setAttribute("data-estado", e); }
  function inicia() {
    if (iniciou) { tocaVideo(); return; }
    iniciou = true; estado("video"); previa.pause(); previa.removeAttribute("src"); try { previa.load(); } catch (e) {}
    carregaFonte(); vid.muted = false; if (+volR.value === 0) { volR.value = 1; vid.volume = 1; }
    try { vid.currentTime = 0; } catch (e) {}
    vid.playbackRate = vel; pitch();
    tocaVideo(); mostrar();
    player.focus({ preventScroll: true });
  }
  function tocaVideo() { var p = vid.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name !== "AbortError") { mostrar(); } }); }
  function alterna() { if (!iniciou) { inicia(); return; } if (vid.paused || vid.ended) { if (vid.ended) vid.currentTime = 0; tocaVideo(); } else vid.pause(); }
  capa.addEventListener("click", function (e) { e.preventDefault(); inicia(); });

  // estado da reprodução
  vid.addEventListener("play", function () { player.classList.add("tocando"); bPlay.setAttribute("aria-label", "Pausar"); agendaOculta(); });
  vid.addEventListener("pause", function () { player.classList.remove("tocando"); bPlay.setAttribute("aria-label", "Reproduzir"); mostrar(); });
  vid.addEventListener("playing", function () { espera.hidden = true; evento("demo_video_start", { duracao: Math.round(dur()) }, true); });
  vid.addEventListener("waiting", function () { if (iniciou) espera.hidden = false; });
  vid.addEventListener("canplay", function () { espera.hidden = true; });
  vid.addEventListener("seeked", function () { espera.hidden = vid.readyState >= 3; });
  vid.addEventListener("loadstart", function () { if (iniciou) espera.hidden = false; });
  vid.addEventListener("loadedmetadata", function () { var d = dur(); tTotal.textContent = fmt(d); $("#capaDurT").textContent = fmt(d); atualiza(); });
  vid.addEventListener("durationchange", function () { var d = dur(); tTotal.textContent = fmt(d); $("#capaDurT").textContent = fmt(d); });
  vid.addEventListener("progress", buffer);
  vid.addEventListener("ended", function () {
    player.classList.remove("tocando"); mostrar();
    var pct = Math.round(assistido / dur() * 100);
    if (pct >= 85) evento("demo_video_complete", { assistido_pct: pct }, true);
  });
  vid.addEventListener("error", function () {
    if (!iniciou || !vid.error || vid.error.code === 1) return;
    espera.hidden = true; erroEl.hidden = false;
  });
  $("#erroBtn").addEventListener("click", function () {
    var t = vid.currentTime || 0; erroEl.hidden = true; espera.hidden = false;
    vid.src = CFG.VIDEO_URL; vid.load();
    vid.addEventListener("loadedmetadata", function f() { vid.removeEventListener("loadedmetadata", f); try { vid.currentTime = t; } catch (e) {} vid.playbackRate = vel; tocaVideo(); });
  });

  // progresso real x avanços manuais: só soma tempo que passou de fato tocando
  var MARCOS = [25, 50, 75, 90];
  vid.addEventListener("seeking", function () { ultT = null; });
  vid.addEventListener("timeupdate", function () {
    var t = vid.currentTime;
    if (!vid.paused && !vid.seeking && ultT !== null) {
      var d = t - ultT;
      if (d > 0 && d < 1.6 * vid.playbackRate + .5) assistido += d;
    }
    ultT = t;
    var dd = dur();
    if (dd) MARCOS.forEach(function (m) { if (assistido / dd * 100 >= m) evento("demo_video_" + m, { assistido_pct: m }, true); });
    atualiza();
  });
  vid.addEventListener("pause", function () { ultT = null; });
  vid.addEventListener("play", function () { ultT = null; });

  function pctAtual() { var d = dur(); return d ? Math.max(0, Math.min(1, vid.currentTime / d)) : 0; }
  var ultAria = 0;
  function atualiza(forcaP) {
    var p = forcaP != null ? forcaP : pctAtual();
    okEl.style.width = (p * 100) + "%"; bola.style.left = (p * 100) + "%";
    tAtual.textContent = fmt(forcaP != null ? forcaP * dur() : vid.currentTime);
    var agora = Date.now();
    if (agora - ultAria > 1000) { ultAria = agora; barra.setAttribute("aria-valuenow", Math.round(p * 100)); barra.setAttribute("aria-valuetext", fmt(vid.currentTime) + " de " + fmt(dur())); }
    buffer();
  }
  function buffer() {
    var d = dur(), b = vid.buffered, t = vid.currentTime, fim = 0;
    for (var i = 0; i < b.length; i++) if (b.start(i) <= t + .5 && b.end(i) >= t) fim = b.end(i);
    bufEl.style.width = d ? Math.min(100, fim / d * 100) + "%" : "0";
  }

  // barra de progresso interativa (mouse, toque e teclado)
  var arrastando = false, ultSeek = 0;
  function pctDoPonteiro(e) { var r = barra.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
  function vai(p, final) {
    if (!iniciou) return;
    var t = p * dur(); atualiza(p);
    var agora = Date.now();
    if (final || agora - ultSeek > 140) { ultSeek = agora; try { vid.currentTime = t; } catch (e) {} }
  }
  barra.addEventListener("pointerdown", function (e) {
    if (!iniciou) { inicia(); }
    arrastando = true; barra.classList.add("arrasta"); try { barra.setPointerCapture(e.pointerId); } catch (x) {}
    vai(pctDoPonteiro(e)); mostrar(); e.preventDefault();
  });
  barra.addEventListener("pointermove", function (e) {
    var p = pctDoPonteiro(e), r = barra.getBoundingClientRect();
    dica.textContent = fmt(p * dur()); dica.style.left = Math.max(22, Math.min(r.width - 22, p * r.width)) + "px";
    if (arrastando) vai(p);
  });
  function solta(e) { if (!arrastando) return; arrastando = false; barra.classList.remove("arrasta"); vai(pctDoPonteiro(e), true); agendaOculta(); }
  barra.addEventListener("pointerup", solta); barra.addEventListener("pointercancel", solta);
  barra.addEventListener("keydown", function (e) {
    var passo = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[e.key];
    if (passo != null) { pula(passo); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === "Home") { vai(0, true); e.preventDefault(); } else if (e.key === "End") { vai(.999, true); e.preventDefault(); }
  });
  function pula(s) { if (!iniciou) return; var t = Math.max(0, Math.min(dur() - .1, vid.currentTime + s)); try { vid.currentTime = t; } catch (e) {} atualiza(t / dur()); }
  function salto(lado) { var el = $(lado < 0 ? "#saltoE" : "#saltoD"); el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }

  // botões
  bPlay.addEventListener("click", alterna);
  $("#bVolta").addEventListener("click", function () { pula(-10); salto(-1); });
  $("#bAvanca").addEventListener("click", function () { pula(10); salto(1); });

  // volume
  var volAnt = 1;
  volR.addEventListener("input", function () { vid.volume = +volR.value; vid.muted = +volR.value === 0; });
  bMudo.addEventListener("click", function () {
    if (vid.muted || vid.volume === 0) { vid.muted = false; if (vid.volume === 0) vid.volume = volAnt || 1; } else { volAnt = vid.volume; vid.muted = true; }
  });
  vid.addEventListener("volumechange", function () {
    var m = vid.muted || vid.volume === 0; volBox.classList.toggle("mudo", m);
    volR.value = vid.muted ? 0 : vid.volume; bMudo.setAttribute("aria-label", m ? "Ativar som" : "Silenciar");
  });

  // velocidade
  var VELS = [.75, 1, 1.25, 1.5, 1.75, 2], vel = 1;
  VELS.forEach(function (v) {
    var li = doc.createElement("li"), b = doc.createElement("button");
    li.setAttribute("role", "none"); b.type = "button"; b.setAttribute("role", "menuitemradio"); b.setAttribute("aria-checked", v === 1 ? "true" : "false");
    b.setAttribute("data-v", v); b.textContent = v + "x"; li.appendChild(b); velMenu.appendChild(li);
  });
  function abreVel(abrir) { velMenu.hidden = !abrir; bVel.setAttribute("aria-expanded", abrir ? "true" : "false"); if (abrir) { var a = $('[aria-checked="true"]', velMenu); if (a) a.focus(); } else agendaOculta(); }
  bVel.addEventListener("click", function () { abreVel(velMenu.hidden); });
  velMenu.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]"); if (!b) return;
    setVel(+b.getAttribute("data-v"), true); abreVel(false); bVel.focus({ preventScroll: true });
  });
  function setVel(v, usuario) {
    var mudou = v !== vel; vel = v; vid.playbackRate = v; pitch(); velT.textContent = v + "x"; bVel.setAttribute("aria-label", "Velocidade de reprodução: " + v + "x");
    $$("button", velMenu).forEach(function (b) { b.setAttribute("aria-checked", +b.getAttribute("data-v") === v ? "true" : "false"); });
    if (usuario && mudou) evento("demo_speed", { velocidade: v });
  }
  doc.addEventListener("pointerdown", function (e) { if (!velMenu.hidden && !e.target.closest("#vel")) abreVel(false); });
  velMenu.addEventListener("keydown", function (e) {
    var bs = $$("button", velMenu), i = bs.indexOf(doc.activeElement);
    if (e.key === "ArrowUp") { bs[Math.max(0, i - 1)].focus(); e.preventDefault(); } else if (e.key === "ArrowDown") { bs[Math.min(bs.length - 1, i + 1)].focus(); e.preventDefault(); }
    else if (e.key === "Escape") { abreVel(false); bVel.focus(); e.stopPropagation(); }
  });
  vid.addEventListener("ratechange", function () { if (vid.playbackRate !== vel) vid.playbackRate = vel; });

  // ocultação inteligente dos controles
  function mostrar() { player.classList.remove("ocultar"); agendaOculta(); }
  function agendaOculta() {
    clearTimeout(ocultaT);
    if (!iniciou || vid.paused || !velMenu.hidden || arrastando) return;
    ocultaT = setTimeout(function () {
      if (vid.paused || !velMenu.hidden || arrastando || $("#ctl").matches(":hover")) return;
      if (doc.activeElement && doc.activeElement.closest && doc.activeElement.closest("#ctl") && doc.activeElement.matches(":focus-visible")) return;
      player.classList.add("ocultar");
    }, 2800);
  }
  player.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") mostrar(); });
  player.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !vid.paused) { clearTimeout(ocultaT); ocultaT = setTimeout(function () { if (!vid.paused && velMenu.hidden) player.classList.add("ocultar"); }, 900); } });
  player.addEventListener("focusin", mostrar);

  // toque / clique na área do vídeo
  var gestos = $("#gestos"), ultToque = 0, ultLado = "", pend = 0;
  gestos.addEventListener("pointerup", function (e) {
    if (e.pointerType === "mouse") { if (e.button === 0) { alterna(); mostrar(); } return; }
    var r = gestos.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, lado = x < .33 ? "E" : x > .67 ? "D" : "C", agora = Date.now();
    if (lado !== "C" && lado === ultLado && agora - ultToque < 300) {
      clearTimeout(pend); ultToque = 0; ultLado = ""; var s = lado === "E" ? -10 : 10; pula(s); salto(s); mostrar(); return;
    }
    ultToque = agora; ultLado = lado; clearTimeout(pend);
    pend = setTimeout(function () {
      if (player.classList.contains("ocultar") || !iniciou) { mostrar(); return; }
      if (vid.paused) alterna(); else { vid.pause(); }
    }, lado === "C" ? 10 : 290);
  });
  gestos.addEventListener("dblclick", function (e) { if (e.pointerType !== "touch") { alternaFs(); } });
  gestos.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  /* ---------- 5. Tela cheia (Fullscreen API → tela cheia nativa do iOS → pseudo-tela-cheia em CSS) ---------- */
  function fsEl() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function emFs() { return fsEl() === player || pseudo || !!vid.webkitDisplayingFullscreen; }
  function marca() {
    var dentro = emFs();
    player.classList.toggle("em-fs", dentro); html.classList.toggle("fs-on", dentro); doc.body.classList.toggle("fs-ativo", dentro);
    bFs.setAttribute("aria-label", dentro ? "Sair da tela cheia" : "Tela cheia");
    $("#sairPseudo").hidden = !(pseudo && dentro);
    if (dentro) {
      var novo = Date.now() - fsAnim > 1500; fsAnim = Date.now();
      fsUsado = true; try { sessionStorage.setItem("bcd_fs", "1"); } catch (e) {}
      if (novo) evento("demo_fullscreen", { modo: pseudo ? "css" : (fsEl() ? "api" : "ios_nativo") });
    }
    orientacao(); atualizaBarra();
  }
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (n) { doc.addEventListener(n, function () { marca(); if (!fsEl() && eraTocando && vid.paused && iniciou) tocaVideo(); mostrar(); }); });
  vid.addEventListener("webkitbeginfullscreen", marca);
  vid.addEventListener("webkitendfullscreen", function () { marca(); if (eraTocando && vid.paused) tocaVideo(); });
  function entraPseudo() {
    pseudo = true; player.classList.add("pseudo");
    try { history.pushState({ bcdFs: 1 }, ""); } catch (e) {}
    marca(); mostrar();
  }
  function saiPseudo(voltaHist) {
    if (!pseudo) return; pseudo = false; player.classList.remove("pseudo");
    if (voltaHist && history.state && history.state.bcdFs) { try { history.back(); } catch (e) {} }
    marca();
  }
  window.addEventListener("popstate", function () { if (pseudo) saiPseudo(false); });
  $("#sairPseudo").addEventListener("click", function () { saiPseudo(true); });
  function entraFs() {
    eraTocando = iniciou && !vid.paused;
    var req = player.requestFullscreen || player.webkitRequestFullscreen;
    if (req && (doc.fullscreenEnabled || doc.webkitFullscreenEnabled)) {
      try {
        var r = req.call(player, { navigationUI: "hide" });
        if (r && r.catch) r.catch(function () { entraPseudo(); });
        return;
      } catch (e) { /* cai para o próximo */ }
    }
    if (vid.webkitEnterFullscreen && vid.readyState > 0) {    // iPhone: player nativo (mesmo elemento: mantém tempo, velocidade e estado)
      try { vid.webkitEnterFullscreen(); setTimeout(function () { if (!vid.webkitDisplayingFullscreen && !pseudo) entraPseudo(); }, 450); return; } catch (e) {}
    }
    entraPseudo();
  }
  function saiFs() {
    if (pseudo) { saiPseudo(true); return; }
    if (doc.exitFullscreen && doc.fullscreenElement) { doc.exitFullscreen().catch(function () {}); }
    else if (doc.webkitExitFullscreen && doc.webkitFullscreenElement) doc.webkitExitFullscreen();
    else if (vid.webkitExitFullscreen && vid.webkitDisplayingFullscreen) vid.webkitExitFullscreen();
  }
  function alternaFs() { if (emFs()) saiFs(); else { if (!iniciou) inicia(); entraFs(); } }
  bFs.addEventListener("click", alternaFs);

  /* ---------- 6. Orientação: só em celular/tablet, só enquanto ajuda ---------- */
  var girar = $("#girar"), girarBtn = $("#girarBtn");
  var tocavel = window.matchMedia && matchMedia("(pointer:coarse)");
  function ehMovel() { return (tocavel && tocavel.matches) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent); }
  function emPe() { return window.innerHeight >= window.innerWidth; }
  function orientacao() {
    var deve = ehMovel() && !fsUsado && !emFs() && emPe();
    if (deve && girar.hidden) { girar.hidden = false; girar.classList.remove("sai"); requestAnimationFrame(function () { girar.classList.add("on"); }); }
    else if (!deve && !girar.hidden && !girar.classList.contains("sai")) {
      girar.classList.add("sai"); setTimeout(function () { if (girar.classList.contains("sai")) { girar.hidden = true; girar.classList.remove("on", "sai"); } }, 380);
    }
    bFs.classList.toggle("destaque", ehMovel() && !fsUsado && iniciou);
  }
  girarBtn.addEventListener("click", function () { if (!iniciou) inicia(); entraFs(); });
  window.addEventListener("resize", function () { orientacao(); atualizaBarra(); });
  window.addEventListener("orientationchange", function () { setTimeout(orientacao, 250); });
  vid.addEventListener("playing", orientacao);
  orientacao();

  /* ---------- 7. Barra fixa de conversão (celular) ---------- */
  var barraCta = $("#barraCta"), cta = $("#cta"), ctaVis = false, rafB = 0;
  function atualizaBarra() {
    cancelAnimationFrame(rafB);
    rafB = requestAnimationFrame(function () {
      var movel = window.matchMedia("(max-width:759px)").matches, show = movel && !emFs() && !ctaVis;
      if (show) {                                              // não cobrir os controles do player
        var r = player.getBoundingClientRect(), h = barraCta.offsetHeight || 70;
        if (r.bottom > innerHeight - h - 6 && r.top < innerHeight) show = false;
      }
      barraCta.classList.toggle("on", show); barraCta.setAttribute("aria-hidden", show ? "false" : "true");
      $$("a", barraCta).forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    });
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { ctaVis = es[0].isIntersecting; atualizaBarra(); }, { threshold: .6 }).observe(cta);
  window.addEventListener("scroll", atualizaBarra, { passive: true });
  atualizaBarra();

  /* ---------- 8. Atalhos de teclado (computador) ---------- */
  doc.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === "INPUT" && t.type !== "range" || tag === "TEXTAREA" || (t && t.isContentEditable)) return;
    if (e.key === "Escape" && pseudo) { saiPseudo(true); return; }
    if (!iniciou) { return; }
    var botao = tag === "BUTTON" || tag === "A" || (t && t.getAttribute && t.getAttribute("role") === "slider");
    var k = e.key, feito = true;
    if ((k === " " || k === "Enter") && botao) return;               // deixa o botão focado agir
    if (k === " " || k === "k" || k === "K") alterna();
    else if (k === "ArrowLeft") { if (botao && tag !== "BUTTON") return; pula(-5); salto(-1); }
    else if (k === "ArrowRight") { if (botao && tag !== "BUTTON") return; pula(5); salto(1); }
    else if (k === "j" || k === "J") { pula(-10); salto(-1); }
    else if (k === "l" || k === "L") { pula(10); salto(1); }
    else if (k === "ArrowUp" && tag !== "INPUT") { vid.muted = false; vid.volume = Math.min(1, vid.volume + .1); }
    else if (k === "ArrowDown" && tag !== "INPUT") { vid.volume = Math.max(0, vid.volume - .1); }
    else if (k === "m" || k === "M") bMudo.click();
    else if (k === "f" || k === "F") alternaFs();
    else if (/^[0-9]$/.test(k)) vai(+k / 10, true);
    else if (k === "<" || k === ">") { var i = VELS.indexOf(vel) + (k === ">" ? 1 : -1); if (VELS[i]) setVel(VELS[i], true); }
    else feito = false;
    if (feito) { e.preventDefault(); mostrar(); }
  });

  // tela de bloqueio / Bluetooth
  if ("mediaSession" in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: "Base Captions — Demonstração oficial", artist: "Base FL" }); navigator.mediaSession.setActionHandler("play", tocaVideo); navigator.mediaSession.setActionHandler("pause", function () { vid.pause(); }); } catch (e) {} }
})();
