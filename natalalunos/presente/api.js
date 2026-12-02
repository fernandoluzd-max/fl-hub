/* "Descubra seu presente de Natal" · cliente da função presente-api. A página NUNCA calcula preço nem elegibilidade: tudo vem do servidor. */
(function () {
  "use strict";
  var API = "https://otlaexuqyavpzxwzcsfo.supabase.co/functions/v1/presente-api", K = "presente_sessao_v1";
  var P = window.PRESENTE = {
    NOMES: { captions: "Base Captions", titulos: "Títulos Dinâmicos", efeitos: "Efeitos Sonoros", luts: "LUTs", assets: "Base FL Assets", mood: "Mood", kit: "Kit Freelancer" },
    privacidade: function () { return "nomes"; }
  };
  function chama(rota, corpo) {
    return fetch(API + "/" + rota, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo), cache: "no-store" })
      .then(function (r) { return r.json().catch(function () { return { estado: "erro" }; }); })
      .catch(function () { return { estado: "erro" }; });
  }
  P.identificar = function (email) {
    return chama("identificar", { email: String(email || "").trim() }).then(function (j) {
      if (j && j.estado === "oferta") { try { sessionStorage.setItem(K, JSON.stringify(j)); } catch (e) {} }
      return j;
    });
  };
  /* RASTREIO: as UTMs do link divulgado (ex.: ?utm_source=whatsapp&utm_medium=canal-transmissao) são guardadas ao abrir a página e seguem para o checkout da Greenn */
  var KO = "presente_origem", UTMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  (function () { try { var q = new URLSearchParams(location.search), o = {}, tem = false; UTMS.forEach(function (k) { var v = q.get(k); if (v) { o[k] = String(v).slice(0, 80); tem = true; } }); if (tem) sessionStorage.setItem(KO, JSON.stringify(o)); } catch (e) {} })();
  P.origem = function () { try { return JSON.parse(sessionStorage.getItem(KO) || "{}"); } catch (e) { return {}; } };
  P.checkout = function (codigo) { return chama("checkout", { codigo: codigo, origem: P.origem() }); };
  P.sessao = function () { try { return JSON.parse(sessionStorage.getItem(K) || "null"); } catch (e) { return null; } };
  P.limpa = function () { try { sessionStorage.removeItem(K); } catch (e) {} };
  P.reais = function (v) { var inteiro = Math.abs(v - Math.round(v)) < 1e-9, t = inteiro ? String(Math.round(v)) : v.toFixed(2).replace(".", ","); return "R$ " + t.replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
})();
