/* ==========================================================================
   CONFIGURAÇÃO DA PÁGINA DO BASE CAPTIONS
   Mude aqui e a página inteira atualiza sozinha (botões, preço, links, vídeos).
   ========================================================================== */
window.PACK_CONFIG = {
  // AS DUAS OPÇÕES. Preço só com o número, sem "R$". Os botões de compra passam antes pelo aviso "só computador".
  // vitalicio.ativo: false = a página mostra só os 12 meses.
  PLANOS: {
    anual:     { nome: "1 ano",  preco: "97",  url: "https://payfast.greenn.com.br/203539?ch_id=145200&b_id_1=195812&b_offer_1=4mBBtQ&b_id_2=195814&b_offer_2=ZxTsRT&b_id_3=198176&b_offer_3=LSLxch&b_id_4=195639&b_offer_4=NZxF1I" },
    vitalicio: { nome: "Vitalício", preco: "197", ativo: false, url: "https://payfast.greenn.com.br/203539/offer/nJmxw4?ch_id=145200" }
  },

  // CORREÇÃO DE COR E TRATAMENTO DE ÁUDIO. A versão publicada (1.0.26) não tem esses recursos. Só mude para true quando a
  // versão com eles estiver disponível para download. Eles aparecem com o aviso "no Mac".
  COR_E_AUDIO: false,

  // OS 3 ESTILOS NOVOS (Inter Black Motion, Dual Editorial Red, Blur Drop Red). false = aparecem com "Em breve".
  // Mudar para true no dia em que a versão 1.0.27 estiver disponível para download.
  ESTILOS_NOVOS: false,

  // MEDIÇÃO NOVA (aparelho, opção escolhida, onde a pessoa para). Só mude para true depois de criar a função captions_mede no Supabase.
  MEDICAO_NOVA: false,

  // Quantidade de títulos do pack. Enquanto QUANTIDADE_EXATA for false, a página escreve "+70".
  QUANTIDADE_DE_PRESETS: "70",
  QUANTIDADE_EXATA: false,

  // Links do rodapé
  LINK_SUPORTE: "https://wa.me/5547996974735?text=Oi!%20Preciso%20de%20ajuda%20com%20o%20Base%20Captions.",
  LINK_INSTAGRAM: "https://www.instagram.com/fernandoluz.d/",

  // Garantia, em dias. Deixe "" para não mostrar o bloco de garantia na oferta.
  GARANTIA_DIAS: "7",

  // Selo "Funciona no CapCut gratuito. Não precisa assinar o CapCut Pro." (topo, onde funciona e oferta).
  // Coloque false para tirar o selo da página inteira (a pergunta do FAQ sai junto).
  CAPCUT_GRATUITO: true,

  // VÍDEO PRINCIPAL (player de VSL logo abaixo do título)
  // Prévia: alguns segundos da versão leve, sem som, em loop (PREVIA_INICIO a PREVIA_FIM, em segundos).
  // Começa sozinha assim que o player aparece (celular e computador). Se o navegador bloquear
  // (iPhone em modo de economia de energia, por exemplo), a capa fica em movimento lento e a prévia começa no primeiro toque.
  // 31/12: o computador também usa a versão 1080p (14 MB). A 4K tem 175 MB para 51 segundos e o player tem cerca de 500 px de largura.
  // Para voltar: VIDEO_PRINCIPAL = "https://aulas.basefl.com/4k.mp4".
  // No clique: o vídeo do início, com som. 4K no computador; no celular ou em rede lenta, a versão leve (1080p),
  // que é o mesmo arquivo da prévia: no celular o som entra sem recarregar o vídeo.
  VIDEO_PRINCIPAL: "https://aulas.basefl.com/pagina%20de%20venda.mp4",
  VIDEO_PRINCIPAL_LEVE: "https://aulas.basefl.com/pagina%20de%20venda.mp4",
  PREVIA_INICIO: 0,
  PREVIA_FIM: 6,
  // O arquivo 4K tem uma borda preta fina (cerca de 0,7%) nos primeiros 6 segundos. Até esse ponto, o player amplia
  // o vídeo 2,2% para escondê-la, sem cortar rosto nem legenda. Se subir um 4K sem a borda, coloque 0.
  VIDEO_PRINCIPAL_BORDA_ATE: 6.17,
  CAPA_VIDEO_PRINCIPAL: "assets/img/posters/video-principal.jpg",

  // PRÉVIAS ANIMADAS: imagens leves que se mexem sozinhas. Só carregam quando o celular bloqueia vídeo automático
  // (iPhone em modo de economia de energia). Assim nunca fica uma capa parada: a pessoa vê o vídeo "rodando" até tocar.
  PREVIA_ANIMADA: "assets/img/previas/vsl.webp",        // vídeo principal
  PREVIA_CORTES: "assets/img/previas/recursos.webp",      // legendas, cortes e zoom
  PREVIA_APP: "assets/img/previas/aula-04.webp",            // o app no bloco das aulas

  // Vídeo gerado pelo Base Captions (estilo Contraponto): usado na demonstração e nas três funções.
  VIDEO_COM_PACK: "assets/video/com-pack.mp4",
  // Bloco "Já vem dentro do app": um trecho da demonstração do Fernando por etapa.
  // Na cor, até VIDEO_COR_TROCA (segundos) é o original; depois, com a correção.
  VIDEOS_ETAPAS: { cor: "assets/video/demo-cor.mp4", legendas: "assets/video/demo-legenda.mp4", zoom: "assets/video/demo-zoom.mp4" },
  VIDEO_COR_TROCA: 3,

  // OS 15 ESTILOS DO APP. img = capa neutra do app (cartões pequenos); poster/video = o estilo aplicado no vídeo do Fernando pelo motor do app.
  // Sem sufixo = português, En = inglês, Es = espanhol. Só carrega o vídeo do estilo que está na tela.
  // novo: true = chega com a versão 1.0.27: com ESTILOS_NOVOS false, aparece no fim com "Em breve".
  ESTILOS: [
    { nome: "Fernando Luz Style", img: "assets/img/estilos-novos/fernando-luz-style.jpg", poster: "assets/img/estilos-video/fernando-luz-style.jpg", video: "assets/video/estilos-v2/fernando-luz-style.mp4", imgEn: "assets/img/estilos-novos/fernando-luz-style-en.jpg", posterEn: "assets/img/estilos-video/fernando-luz-style-en.jpg", videoEn: "assets/video/estilos-v2/fernando-luz-style-en.mp4", imgEs: "assets/img/estilos-novos/fernando-luz-style-es.jpg", posterEs: "assets/img/estilos-video/fernando-luz-style-es.jpg", videoEs: "assets/video/estilos-v2/fernando-luz-style-es.mp4" },
    { nome: "Inter Black Motion", novo: true, img: "assets/img/estilos-novos/inter-black-motion.jpg", poster: "assets/img/estilos-video/inter-black-motion.jpg", video: "assets/video/estilos-v2/inter-black-motion.mp4", imgEn: "assets/img/estilos-novos/inter-black-motion-en.jpg", posterEn: "assets/img/estilos-video/inter-black-motion-en.jpg", videoEn: "assets/video/estilos-v2/inter-black-motion-en.mp4", imgEs: "assets/img/estilos-novos/inter-black-motion-es.jpg", posterEs: "assets/img/estilos-video/inter-black-motion-es.jpg", videoEs: "assets/video/estilos-v2/inter-black-motion-es.mp4" },
    { nome: "Dual Editorial Red", novo: true, img: "assets/img/estilos-novos/dual-editorial-red.jpg", poster: "assets/img/estilos-video/dual-editorial-red.jpg", video: "assets/video/estilos-v2/dual-editorial-red.mp4", imgEn: "assets/img/estilos-novos/dual-editorial-red-en.jpg", posterEn: "assets/img/estilos-video/dual-editorial-red-en.jpg", videoEn: "assets/video/estilos-v2/dual-editorial-red-en.mp4", imgEs: "assets/img/estilos-novos/dual-editorial-red-es.jpg", posterEs: "assets/img/estilos-video/dual-editorial-red-es.jpg", videoEs: "assets/video/estilos-v2/dual-editorial-red-es.mp4" },
    { nome: "Blur Drop Red", novo: true, img: "assets/img/estilos-novos/blur-drop-red.jpg", poster: "assets/img/estilos-video/blur-drop-red.jpg", video: "assets/video/estilos-v2/blur-drop-red.mp4", imgEn: "assets/img/estilos-novos/blur-drop-red-en.jpg", posterEn: "assets/img/estilos-video/blur-drop-red-en.jpg", videoEn: "assets/video/estilos-v2/blur-drop-red-en.mp4", imgEs: "assets/img/estilos-novos/blur-drop-red-es.jpg", posterEs: "assets/img/estilos-video/blur-drop-red-es.jpg", videoEs: "assets/video/estilos-v2/blur-drop-red-es.mp4" },
    { nome: "Dynamic Bold", img: "assets/img/estilos-novos/dynamic-bold.jpg", poster: "assets/img/estilos-video/dynamic-bold.jpg", video: "assets/video/estilos-v2/dynamic-bold.mp4", imgEn: "assets/img/estilos-novos/dynamic-bold-en.jpg", posterEn: "assets/img/estilos-video/dynamic-bold-en.jpg", videoEn: "assets/video/estilos-v2/dynamic-bold-en.mp4", imgEs: "assets/img/estilos-novos/dynamic-bold-es.jpg", posterEs: "assets/img/estilos-video/dynamic-bold-es.jpg", videoEs: "assets/video/estilos-v2/dynamic-bold-es.mp4" },
    { nome: "Smart Type", img: "assets/img/estilos-novos/smart-type.jpg", poster: "assets/img/estilos-video/smart-type.jpg", video: "assets/video/estilos-v2/smart-type.mp4", imgEn: "assets/img/estilos-novos/smart-type-en.jpg", posterEn: "assets/img/estilos-video/smart-type-en.jpg", videoEn: "assets/video/estilos-v2/smart-type-en.mp4", imgEs: "assets/img/estilos-novos/smart-type-es.jpg", posterEs: "assets/img/estilos-video/smart-type-es.jpg", videoEs: "assets/video/estilos-v2/smart-type-es.mp4" },
    { nome: "Editorial Amarelo", img: "assets/img/estilos-novos/editorial-amarelo.jpg", poster: "assets/img/estilos-video/editorial-amarelo.jpg", video: "assets/video/estilos-v2/editorial-amarelo.mp4", imgEn: "assets/img/estilos-novos/editorial-amarelo-en.jpg", posterEn: "assets/img/estilos-video/editorial-amarelo-en.jpg", videoEn: "assets/video/estilos-v2/editorial-amarelo-en.mp4", imgEs: "assets/img/estilos-novos/editorial-amarelo-es.jpg", posterEs: "assets/img/estilos-video/editorial-amarelo-es.jpg", videoEs: "assets/video/estilos-v2/editorial-amarelo-es.mp4" },
    { nome: "Frame Theory", img: "assets/img/estilos-novos/frame-theory.jpg", poster: "assets/img/estilos-video/frame-theory.jpg", video: "assets/video/estilos-v2/frame-theory.mp4", imgEn: "assets/img/estilos-novos/frame-theory-en.jpg", posterEn: "assets/img/estilos-video/frame-theory-en.jpg", videoEn: "assets/video/estilos-v2/frame-theory-en.mp4", imgEs: "assets/img/estilos-novos/frame-theory-es.jpg", posterEs: "assets/img/estilos-video/frame-theory-es.jpg", videoEs: "assets/video/estilos-v2/frame-theory-es.mp4" },
    { nome: "Orange Punch", img: "assets/img/estilos-novos/orange-punch.jpg", poster: "assets/img/estilos-video/orange-punch.jpg", video: "assets/video/estilos-v2/orange-punch.mp4", imgEn: "assets/img/estilos-novos/orange-punch-en.jpg", posterEn: "assets/img/estilos-video/orange-punch-en.jpg", videoEn: "assets/video/estilos-v2/orange-punch-en.mp4", imgEs: "assets/img/estilos-novos/orange-punch-es.jpg", posterEs: "assets/img/estilos-video/orange-punch-es.jpg", videoEs: "assets/video/estilos-v2/orange-punch-es.mp4" },
    { nome: "Motion Serif", img: "assets/img/estilos-novos/motion-serif.jpg", poster: "assets/img/estilos-video/motion-serif.jpg", video: "assets/video/estilos-v2/motion-serif.mp4", imgEn: "assets/img/estilos-novos/motion-serif-en.jpg", posterEn: "assets/img/estilos-video/motion-serif-en.jpg", videoEn: "assets/video/estilos-v2/motion-serif-en.mp4", imgEs: "assets/img/estilos-novos/motion-serif-es.jpg", posterEs: "assets/img/estilos-video/motion-serif-es.jpg", videoEs: "assets/video/estilos-v2/motion-serif-es.mp4" },
    { nome: "Simple Shift", img: "assets/img/estilos-novos/simple-shift.jpg", poster: "assets/img/estilos-video/simple-shift.jpg", video: "assets/video/estilos-v2/simple-shift.mp4", imgEn: "assets/img/estilos-novos/simple-shift-en.jpg", posterEn: "assets/img/estilos-video/simple-shift-en.jpg", videoEn: "assets/video/estilos-v2/simple-shift-en.mp4", imgEs: "assets/img/estilos-novos/simple-shift-es.jpg", posterEs: "assets/img/estilos-video/simple-shift-es.jpg", videoEs: "assets/video/estilos-v2/simple-shift-es.mp4" },
    { nome: "Delicate Palace", img: "assets/img/estilos-novos/delicate-palace.jpg", poster: "assets/img/estilos-video/delicate-palace.jpg", video: "assets/video/estilos-v2/delicate-palace.mp4", imgEn: "assets/img/estilos-novos/delicate-palace-en.jpg", posterEn: "assets/img/estilos-video/delicate-palace-en.jpg", videoEn: "assets/video/estilos-v2/delicate-palace-en.mp4", imgEs: "assets/img/estilos-novos/delicate-palace-es.jpg", posterEs: "assets/img/estilos-video/delicate-palace-es.jpg", videoEs: "assets/video/estilos-v2/delicate-palace-es.mp4" },
    { nome: "Coolvetica Yellow Glow", img: "assets/img/estilos-novos/coolvetica.jpg", poster: "assets/img/estilos-video/coolvetica.jpg", video: "assets/video/estilos-v2/coolvetica.mp4", imgEn: "assets/img/estilos-novos/coolvetica-en.jpg", posterEn: "assets/img/estilos-video/coolvetica-en.jpg", videoEn: "assets/video/estilos-v2/coolvetica-en.mp4", imgEs: "assets/img/estilos-novos/coolvetica-es.jpg", posterEs: "assets/img/estilos-video/coolvetica-es.jpg", videoEs: "assets/video/estilos-v2/coolvetica-es.mp4" },
    { nome: "Bounce Flow", img: "assets/img/estilos-novos/bounce-flow.jpg", poster: "assets/img/estilos-video/bounce-flow.jpg", video: "assets/video/estilos-v2/bounce-flow.mp4", imgEn: "assets/img/estilos-novos/bounce-flow-en.jpg", posterEn: "assets/img/estilos-video/bounce-flow-en.jpg", videoEn: "assets/video/estilos-v2/bounce-flow-en.mp4", imgEs: "assets/img/estilos-novos/bounce-flow-es.jpg", posterEs: "assets/img/estilos-video/bounce-flow-es.jpg", videoEs: "assets/video/estilos-v2/bounce-flow-es.mp4" },
    { nome: "Kinetic Glow", img: "assets/img/estilos-novos/kinetic-glow.jpg", poster: "assets/img/estilos-video/kinetic-glow.jpg", video: "assets/video/estilos-v2/kinetic-glow.mp4", imgEn: "assets/img/estilos-novos/kinetic-glow-en.jpg", posterEn: "assets/img/estilos-video/kinetic-glow-en.jpg", videoEn: "assets/video/estilos-v2/kinetic-glow-en.mp4", imgEs: "assets/img/estilos-novos/kinetic-glow-es.jpg", posterEs: "assets/img/estilos-video/kinetic-glow-es.jpg", videoEs: "assets/video/estilos-v2/kinetic-glow-es.mp4" }
  ],



  // TÍTULOS DINÂMICOS em movimento (gravados direto do CapCut). Arquivos pequenos: tocam sozinhos.
  TITULOS: [
    { nome: "Bold Template",     tipo: "Bold Template",         video: "assets/video/titulo-bold-template.mp4", capa: "assets/img/posters/titulo-bold-template.jpg", previa: "assets/img/previas/titulo-bold-template.webp" },
    { nome: "Clássico Fernando", tipo: "Clássicos do Fernando", video: "assets/video/titulo-classico.mp4",      capa: "assets/img/posters/titulo-classico.jpg", previa: "assets/img/previas/titulo-classico.webp" },
    { nome: "Duas Linhas",       tipo: "Divertidos",            video: "assets/video/legenda-duas-linhas.mp4",  capa: "assets/img/posters/legenda-duas-linhas.jpg", previa: "assets/img/previas/legenda-duas-linhas.webp" },
    { nome: "Nome em Destaque",  tipo: "Bold Template",         video: "assets/video/titulo-nome-vermelho.mp4", capa: "assets/img/posters/titulo-nome-vermelho.jpg", previa: "assets/img/previas/titulo-nome-vermelho.webp" }
  ],

  // COMPARATIVO DE TEMPO: estimativas para um vídeo de ~1 minuto, em minutos.
  MINUTOS_MANUAL: 90,            // legendas e títulos feitos à mão
  MINUTOS_BASE_CAPTIONS: 2,      // só a geração das legendas no Base Captions

  // VÍDEO DO APP no bloco "Eu te mostro como instalar e como usar": ilustração, sempre sem som, em loop,
  // sem controles. Toca só enquanto está na tela. Vazio, o quadro some.
  VIDEO_TRECHO_AULA: "assets/video/aula-04-trecho.mp4",
  CAPA_TRECHO_AULA: "assets/img/posters/aula-04.webp",

  // QUEM FEZ: uma linha a mais sobre o Fernando (só fatos). Vazia, não aparece.
  CREDENCIAL_FERNANDO: "",

  // PERGUNTAS EXTRAS DO FAQ: escreva a resposta entre as aspas de "r". Pergunta com resposta vazia não aparece.
  FAQ_EXTRA: [
    { p: "Funciona no CapCut gratuito?", r: "Funciona. O Base Captions funciona no CapCut gratuito do computador. Você não precisa assinar o CapCut Pro.", segunda: true, gratuito: true },
    { p: "As fontes têm acento?", r: "" },
    { p: "Funciona em vídeo horizontal?", r: "" },
    { p: "O app Base FL é seguro?", r: "" },
    { p: "E se o CapCut atualizar?", r: "" }
  ],

  // VÍDEOS OTIMIZADOS: depois de rodar o otimizar-videos.sh e subir a pasta "web" para aulas.basefl.com/web/,
  // troque para true. A página passa a usar as versões leves (8 estilos, vídeo do app) e as que abrem mais rápido.
  // Os arquivos originais continuam onde estão.
  VIDEOS_OTIMIZADOS: false,

  // Repassar UTMs/parâmetros da URL para o checkout (Utmify / rastreio)
  REPASSAR_PARAMETROS: true
};

/* PRÉVIA (nunca vale no site no ar): ?previa=completa mostra o vitalício, a cor e o áudio; ?previa=vitalicio mostra só o vitalício. */
(function (c) {
  if (/(^|\.)basefl\.com$/.test(location.hostname)) return;
  var p = new URLSearchParams(location.search).get("previa");
  if (p === "completa" || p === "vitalicio") c.PLANOS.vitalicio.ativo = true;
  if (p === "completa") c.COR_E_AUDIO = true;
})(window.PACK_CONFIG);

/* Enquanto a versão nova não sai, os estilos que ainda não estão no app publicado vão para o fim, com o aviso "Em breve". */
(function (c) { if (c.COR_E_AUDIO || c.ESTILOS_NOVOS) return; var n = c.ESTILOS.filter(function (e) { return e.novo; }); n.forEach(function (e) { e.breve = true; }); c.ESTILOS = c.ESTILOS.filter(function (e) { return !e.novo; }).concat(n); })(window.PACK_CONFIG);
