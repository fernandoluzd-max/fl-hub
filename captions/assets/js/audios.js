/* Depoimentos em áudio: um toca por vez; a onda acompanha e dá para clicar nela para avançar. */
(function () {
  var cards = [].slice.call(document.querySelectorAll("[data-dep]"));
  function mmss(s) { s = Math.round(s); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  cards.forEach(function (c) {
    var a = c.querySelector("audio"), b = c.querySelector(".dep-play"), onda = c.querySelector(".dep-onda");
    var barras = onda.children, tempo = c.querySelector(".dep-tempo"), total = tempo.textContent;
    function pinta(p) { for (var i = 0; i < barras.length; i++) barras[i].classList.toggle("ja", i < p * barras.length); }
    function toca() { var r = a.play(); if (r && r.catch) r.catch(function () {}); }
    var vel = c.querySelector(".dep-vel"), VEL = [1, 1.5, 2], v = 0;
    vel.addEventListener("click", function () {
      v = (v + 1) % VEL.length; a.defaultPlaybackRate = a.playbackRate = VEL[v];
      vel.textContent = String(VEL[v]).replace(".", ",") + "×"; vel.classList.toggle("rapido", v > 0);
    });
    b.addEventListener("click", function () { if (a.paused) toca(); else a.pause(); });
    a.addEventListener("play", function () {
      cards.forEach(function (o) { if (o !== c) o.querySelector("audio").pause(); });
      [].forEach.call(document.querySelectorAll("video"), function (v) { if (!v.muted) v.pause(); });
      c.classList.add("toca");
    });
    a.addEventListener("pause", function () { c.classList.remove("toca"); });
    a.addEventListener("timeupdate", function () { if (!a.duration) return; pinta(a.currentTime / a.duration); tempo.textContent = mmss(a.currentTime); });
    a.addEventListener("ended", function () { a.currentTime = 0; pinta(0); tempo.textContent = total; });
    onda.addEventListener("click", function (e) {
      var r = onda.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
      if (a.duration) { a.currentTime = p * a.duration; toca(); }
      else { a.addEventListener("loadedmetadata", function () { a.currentTime = p * a.duration; }, { once: true }); toca(); }
    });
  });
})();
