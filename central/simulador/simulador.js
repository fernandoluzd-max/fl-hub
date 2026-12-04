// Tela do simulador. Todo texto entra por textContent/value.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var logica = null, lados = [], ocupado = false, escolhida = null, kbCache = null, rodada = "", lidos = new WeakMap();
  var MODELOS = ["gpt-4.1-mini", "gpt-6-luna", "gpt-4.1", "gpt-4o"];   // a lista que vale é a do servidor
  var CRITERIOS = [["naturalidade", "Naturalidade"], ["contexto", "Entendeu o contexto"], ["precisao", "Informação correta"], ["comercial", "Capacidade comercial"], ["resolucao", "Resolveu o problema"], ["pos_venda", "Pós-venda"], ["encaminhamento", "Encaminhamento humano"], ["sem_invencao", "Não inventou nada"]];
  var PERFIS = { novo: {}, aluno: { compra: { valido: true, verificado: true, encontrada: true, produtos: ["Base Captions"] } }, varios: { compra: { valido: true, verificado: true, encontrada: true, produtos: ["Base Captions", "Títulos Dinâmicos", "LUTs", "Mood"] } }, pendente: { compra: { valido: true, verificado: true, encontrada: false, produtos: [], pagamento_pendente: true } } };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function porta(m) { $("app").hidden = true; $("porta").hidden = false; if (m) $("portaTx").textContent = m; }
  function falha(e, msg) { var t = String(e && e.message || e); if (/sem_acesso|42501|JWT/i.test(t)) { porta("Este e-mail não tem acesso."); Base.sair(); return; } $("aviso").textContent = msg + (/falta_resposta_ideal/.test(t) ? " Escreva a resposta ideal." : /preco_no_texto/.test(t) ? " Tire preço e link do texto." : ""); }
  function seguro(p) { return p.catch(function () { return null; }); }
  function cenarioAtual() { return Simulador.CENARIOS.concat(Simulador.NOVOS).filter(function (c) { return c.id === $("cenario").value; })[0] || null; }
  function real() { return document.querySelector("input[name=modo]:checked").value === "real"; }
  function base64(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = no; r.readAsDataURL(f); }); }
  function servidor(corpo) { return Base.api("/functions/v1/atd-sim-ia", { method: "POST", body: corpo }); }
  function monta(lado) {
    var modelo = $("modelo" + lado).value, versao = Number($("base" + lado).value) || null;
    var meta = function () { return { lado: lado, rodada: rodada, cenario: $("cenario").value, versao_logica: logica.versao, versao_base: versao }; };
    var io = {
      kb: function () { return kbCache ? Promise.resolve(JSON.parse(kbCache)) : fetch("/suporte/kb.json").then(function (r) { return r.text(); }).then(function (t) { kbCache = t; return JSON.parse(t); }); },
      comercial: function () { return seguro(Base.rpc("central_atd_comercial_ler", {})); },
      horarios: function () { return seguro(Base.rpc("central_atd_horarios_ler", {})); },
      contexto: function (b) { return seguro(Base.rpc("central_atd_sim_contexto", { p_pergunta: b.p_pergunta, p_produto: b.p_produto, p_publico: b.p_publico, p_versao: versao })); }
    };
    if (real()) {
      io.ia = function (x) { return servidor(Object.assign({ acao: "chat", modelo: x.modelo, pedido: x.pedido }, meta())); };
      io.midia = function (tipo, f) {   // lê uma vez só, mesmo comparando dois lados
        if (!lidos.has(f)) lidos.set(f, base64(f).then(function (b) { return servidor(Object.assign({ acao: tipo === "image" ? "imagem" : "audio", arquivo: b, mime: f.type }, meta())); }));
        var primeiro = lado === "A"; return lidos.get(f).then(function (r) { return { texto: r.texto, custo: primeiro ? r.custo : 0 }; });
      };
    }
    return { lado: lado, modelo: modelo, versao: versao, io: io };
  }
  function nova(manterTela) {
    if (!logica) return;
    var c = cenarioAtual(), perfil = PERFIS[$("perfil").value] || (c && c.perfil) || {};
    var quando = $("quando").value ? Date.parse($("quando").value + ":00-03:00") : c && c.instante ? Date.parse(c.instante) : Date.now();
    if (manterTela !== true) { rodada = new Date().toISOString().slice(0, 19); $("chat").replaceChildren(); $("detalhe").replaceChildren(el("dd", "meta", "Toque numa resposta para ver como ela foi montada.")); $("avaliar").hidden = true; escolhida = null; }
    lados = ($("comparar").checked ? ["A", "B"] : ["A"]).map(monta).map(function (l) {
      l.sessao = Simulador.criar(logica, l.io, { perfil: JSON.parse(JSON.stringify(perfil)), instante: quando, comercial: $("oComercial").checked, base: !!l.versao, modelo: l.modelo }); return l;
    });
  }
  function mostra(r, pergunta, bolha, info) {
    escolhida = { r: r, pergunta: pergunta, bolha: bolha, info: info };
    Array.prototype.forEach.call(document.querySelectorAll(".msg.ia"), function (m) { m.classList.remove("sel"); }); bolha.classList.add("sel");
    var d = $("detalhe"); d.replaceChildren();
    function linha(t, v) { if (!v || (Array.isArray(v) && !v.length)) return; d.append(el("dt", "", t), el("dd", "", Array.isArray(v) ? v.join("\n") : v)); }
    linha("Origem", r.origem + " · " + r.modelo);
    linha(r.medido ? "Tokens e custo (medidos)" : "Tokens e custo (estimativa)", r.tokens.entrada + " de entrada" + (r.tokens.cache ? " (" + r.tokens.cache + " em cache)" : "") + ", " + r.tokens.saida + " de saída · US$ " + r.custo.toFixed(5));
    linha("Lido do áudio ou print", r.lido);
    linha("Intenção · produto · público", [r.intencao, r.produto || "sem produto", r.publico].join(" · "));
    linha("Situação da conversa", r.situacao);
    linha("Motivo do encaminhamento", r.encaminhamento);
    linha("Conhecimento consultado", r.conhecimento);
    linha("Regras aplicadas", r.regras);
    linha("Ajustes feitos na resposta", r.ajustes);
    if (r.bruta && r.bruta.trim() !== r.resposta.trim()) linha("O que a IA escreveu antes das travas", r.bruta);
    linha("Bloqueado pelo simulador", r.rastro.bloqueado);
    if (r.pedido) { var det = el("details"); det.append(el("summary", "meta", "Ver o pedido completo à IA"), el("dd", "meta", r.pedido)); d.appendChild(det); }
    $("avaliar").hidden = !r.resposta; $("ideal").value = ""; Array.prototype.forEach.call($("criterios").querySelectorAll("select"), function (s) { s.value = ""; });
  }
  function envia(texto, tipo, arquivo) {
    if (!lados.length || (!texto && !arquivo)) return Promise.resolve();
    var rot = tipo === "audio" ? "[áudio] " : tipo === "image" ? "[print] " : "";
    $("chat").appendChild(el("div", "msg cliente", rot + (arquivo ? arquivo.name : texto)));
    var ia = $("respIA").value.trim();
    return lados.reduce(function (p, l) {
      return p.then(function () {
        var opc = { tipo: tipo }; if (ia) opc.respostaIA = ia; if (arquivo) opc.arquivo = arquivo;
        var info = { rodada: rodada, cenario: $("cenario").value, lado: l.lado, versao_base: l.versao, versao_logica: logica.versao, modelo: l.modelo };
        return l.sessao.turno(texto, opc).then(function (r) {
          var b = el("div", "msg ia", r.resposta || "(" + r.silencio + ")"); b.tabIndex = 0;
          var pergunta = r.lido || texto;
          if (r.origem) {
            b.appendChild(el("div", "meta", (lados.length > 1 ? l.lado + " · " : "") + r.origem + (r.origem === "IA" ? " " + l.modelo : "") + (r.medido ? " · US$ " + r.custo.toFixed(4) : "") + (r.encaminhamento ? " · encaminhada" : "")));
            b.onclick = function () { mostra(r, pergunta, b, info); }; b.onkeydown = function (e) { if (e.key === "Enter") mostra(r, pergunta, b, info); };
          }
          $("chat").appendChild(b); if (r.origem) mostra(r, pergunta, b, info);
        });
      });
    }, Promise.resolve());
  }
  function parou(e) {
    var t = String(e && e.message || e);
    $("aviso").textContent = /sem_orcamento/.test(t) ? "Orçamento de testes esgotado. Aumente o limite para continuar." : /sem_chave/.test(t) ? "A chave da OpenAI ainda não está cadastrada no servidor." : "O simulador parou: " + t.slice(0, 120);
  }
  function orcamento(novo) {
    $("orcamento").hidden = !real(); $("rotArq").hidden = !real(); if (!real()) return Promise.resolve();
    return Base.rpc("central_atd_sim_orcamento", { p_limite: novo === undefined ? null : novo }).then(function (o) {
      $("gasto").textContent = "Gasto US$ " + Number(o.gasto).toFixed(4) + " de US$ " + Number(o.limite).toFixed(2); $("limite").value = o.limite;
    }).catch(function (e) { falha(e, "Não li o orçamento."); });
  }
  function trava(v) { ocupado = v; ["enviar", "rodar", "reiniciar", "todos"].forEach(function (i) { $(i).disabled = v; }); }
  function roda(c) { return c.mensagens.reduce(function (p, m) { return p.then(function () { return envia(m.texto || m, m.tipo || "text"); }); }, Promise.resolve()); }
  function faz(p) { trava(true); $("aviso").textContent = ""; return p.catch(parou).then(function () { trava(false); return orcamento(); }); }
  $("enviar").onclick = function () {
    var t = $("entrada").value.trim(), f = real() ? $("midia").files[0] : null; if ((!t && !f) || ocupado) return;
    var tipo = f ? (/^image/.test(f.type) ? "image" : "audio") : $("tipo").value; $("entrada").value = "";
    faz(envia(t, tipo, f).then(function () { $("respIA").value = ""; $("midia").value = ""; }));
  };
  $("rodar").onclick = function () { var c = cenarioAtual(); if (!c || ocupado) return; nova(); faz(roda(c)); };
  $("todos").onclick = function () {
    if (ocupado || !logica) return;
    if (real() && !confirm("Rodar os 14 cenários com a IA real? Referência de 04/12: cerca de US$ 0,06 por lado com o gpt-4.1-mini; outros modelos podem custar várias vezes mais. O servidor para no limite.")) return;
    $("cenario").value = ""; nova(); var lote = rodada;
    faz(Simulador.CENARIOS.reduce(function (p, c) { return p.then(function () { $("cenario").value = c.id; nova(true); rodada = lote; $("chat").appendChild(el("h3", "", c.nome)); return roda(c); }); }, Promise.resolve()));
  };
  $("reiniciar").onclick = function () { nova(); };
  ["cenario", "perfil", "quando", "oComercial", "modeloA", "baseA", "modeloB", "baseB"].forEach(function (i) { $(i).onchange = function () { nova(); }; });
  $("comparar").onchange = function () { $("ladoB").hidden = !this.checked; nova(); };
  Array.prototype.forEach.call(document.querySelectorAll("input[name=modo]"), function (r) { r.onchange = function () { nova(); orcamento(); }; });
  $("salvarLimite").onclick = function () { var v = Number($("limite").value); if (confirm("Mudar o limite de gasto dos testes para US$ " + v.toFixed(2) + "?")) orcamento(v); };
  $("equipe").onclick = function () { if (lados.length) { lados.forEach(function (l) { l.sessao.equipeEscreve(); }); $("chat").appendChild(el("div", "msg cliente", "— equipe assumiu —")); } };
  function avaliar(nota) {
    if (!escolhida) return; var r = escolhida.r, crit = {}, i = escolhida.info;
    Array.prototype.forEach.call($("criterios").querySelectorAll("select"), function (s) { crit[s.name] = s.value; });
    if (Object.keys(crit).some(function (k) { return !crit[k]; })) { $("aviso").textContent = "Responda os 8 critérios."; return; }
    var falhou = Object.keys(crit).some(function (k) { return crit[k] === "falhou"; });
    if (nota === "correta" && falhou) { $("aviso").textContent = "Há critério reprovado: essa resposta não pode ser aprovada."; return; }
    Base.rpc("central_atd_sim_avaliar", { p: Object.assign({ pergunta: escolhida.pergunta, resposta: r.resposta, nota: nota, ideal: $("ideal").value.trim(), criterios: crit, modelo: r.modelo, execucao: r.execucao, detalhe: { origem: r.origem, intencao: r.intencao } }, i) })
      .then(function () { $("aviso").textContent = nota === "correta" ? "Aprovada." : "Reprovada."; $("ideal").value = ""; return Promise.all([lista(), historico()]); }).catch(function (e) { falha(e, "Não anotei."); });
  }
  $("certa").onclick = function () { avaliar("correta"); }; $("errada").onclick = function () { avaliar("incorreta"); };
  function historico() {
    return Base.rpc("central_atd_sim_historico", {}).then(function (l) {
      var box = $("historico"); box.replaceChildren(); if (!l.length) { box.appendChild(el("p", "meta", "Sem histórico ainda.")); return; }
      var t = el("table"), cab = el("tr"); ["Quando", "Modelo", "Base", "Lógica", "Aprovadas", "Falhas por critério", "Custo IA texto US$"].forEach(function (x) { cab.appendChild(el("th", "", x)); }); t.appendChild(cab);
      l.forEach(function (h) {
        var tr = el("tr"), falhas = CRITERIOS.filter(function (c) { return h.falhas[c[0]]; }).map(function (c) { return c[1] + ": " + h.falhas[c[0]]; }).join(", ");
        [new Date(h.em).toLocaleDateString("pt-BR"), h.modelo || "—", h.versao_base || "site", h.versao_logica || "—", h.aprovadas + " de " + h.avaliadas + " (" + Math.round(100 * h.aprovadas / h.avaliadas) + "%)", falhas || "—", Number(h.custo).toFixed(4)].forEach(function (x) { tr.appendChild(el("td", "", String(x))); });
        t.appendChild(tr);
      }); box.appendChild(t);
    }).catch(function (e) { falha(e, "Não carreguei o histórico."); });
  }
  function lista() {
    return Base.rpc("central_atd_sim_lista", {}).then(function (l) {
      var box = $("avaliacoes"); box.replaceChildren(); if (!l.length) box.appendChild(el("p", "meta", "Nenhuma avaliação ainda."));
      l.forEach(function (a) {
        var d = el("div", "bloco"); d.appendChild(el("div", "", (a.nota === "correta" ? "Aprovada" : "Reprovada") + " · " + a.pergunta));
        d.appendChild(el("div", "meta", "Respondeu: " + (a.resposta || "(nada)"))); if (a.ideal) d.appendChild(el("div", "meta", "Ideal: " + a.ideal));
        if (a.situacao === "anotada" && a.ideal) {
          var b = el("button", "bt", "Aprovar como sugestão para a base"); b.onclick = function () {
            if (!confirm("Guardar como sugestão? Nada muda no atendimento: tu baixa as sugestões e revisa antes de pôr na base.")) return;
            Base.rpc("central_atd_sim_sugerir", { p_id: a.id, p_titulo: "Exemplo: " + a.pergunta.slice(0, 150), p_conteudo: "Quando o cliente disser: " + a.pergunta + "\nResponder assim: " + a.ideal })
              .then(function () { $("aviso").textContent = "Sugestão guardada."; return lista(); }).catch(function (e) { falha(e, "Não criei a sugestão."); });
          }; d.appendChild(b);
        } else if (a.situacao === "virou_sugestao") d.appendChild(el("div", "meta", "Já está nas sugestões."));
        box.appendChild(d);
      });
    }).catch(function (e) { falha(e, "Não carreguei as avaliações."); });
  }
  function baixaSugestoes() {
    Base.rpc("central_atd_sim_sugestoes", {}).then(function (l) {
      if (!l.length) { $("aviso").textContent = "Ainda não há sugestões."; return; }
      var texto = l.map(function (x) { return "## " + x.titulo + "\n" + x.conteudo; }).join("\n\n");
      var a = el("a"); a.href = URL.createObjectURL(new Blob([texto], { type: "text/markdown" })); a.download = "sugestoes-atendimento.md"; a.click(); URL.revokeObjectURL(a.href);
    }).catch(function (e) { falha(e, "Não baixei as sugestões."); });
  }
  function usaLogica(l) { logica = l; $("logicaInfo").textContent = l ? "Versão " + l.versao + " · modelo atual do atendimento: " + l.modelo : "Nenhuma lógica carregada ainda: envie o arquivo logica.json."; if (l) { $("modeloA").value = l.modelo; nova(); } }
  function versoes() {
    return seguro(Base.rpc("central_atd_base", {})).then(function (b) {
      ["baseA", "baseB"].forEach(function (i) { var s = $(i); s.replaceChildren(new Option("kb.json do site (a atual)", "")); ((b && b.versoes) || []).forEach(function (v) { s.add(new Option("Versão " + v.id + " · " + v.estado, v.id)); }); });
    });
  }
  $("baixar").onclick = baixaSugestoes;
  $("arquivo").onchange = function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    f.text().then(function (t) { return Base.rpc("central_atd_sim_logica", { p_nova: JSON.parse(t) }); }).then(usaLogica).catch(function (e) { falha(e, "Arquivo não aceito."); });
  };
  function abre() { versoes().then(function () { return Base.rpc("central_atd_sim_logica", { p_nova: null }); }).then(function (l) { $("porta").hidden = true; $("app").hidden = false; usaLogica(l); lista(); historico(); orcamento(); }).catch(function (e) { falha(e, "Não consegui abrir."); }); }
  MODELOS.forEach(function (m) { $("modeloA").add(new Option(m, m)); $("modeloB").add(new Option(m, m)); }); $("modeloB").value = "gpt-6-luna";
  CRITERIOS.forEach(function (c) { var d = el("label", "crit meta"), s = el("select"); s.name = c[0]; [["", "—"], ["ok", "ok"], ["falhou", "falhou"], ["nao_se_aplica", "não se aplica"]].forEach(function (o) { s.add(new Option(o[1], o[0])); }); d.append(el("span", "", c[1]), s); $("criterios").appendChild(d); });
  $("cenario").add(new Option("Conversa livre", "")); Simulador.CENARIOS.concat(Simulador.NOVOS).forEach(function (c) { $("cenario").add(new Option(c.nome, c.id)); });
  $("entrar").onclick = function () { Promise.resolve(Base.login()).then(function (ok) { if (ok || Base.sessao()) abre(); }); };
  $("sair").onclick = function () { Base.sair(); porta("Você saiu."); };
  if (Base.sessao()) abre(); else porta();
})();
