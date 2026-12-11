/* ==========================================================================
   BASE CAPTIONS · PÁGINA DE DEMONSTRAÇÃO (/demonstracao/)
   TUDO que muda fica aqui: vídeo, link da página de vendas, textos, prazo, rastreio.
   ========================================================================== */
window.DEMO_CONFIG = {
  // Vídeo oficial (horizontal, 1912×1080). O servidor aceita Range (206): a barra de tempo navega sem baixar o arquivo todo.
  VIDEO_URL: "https://aulas.basefl.com/caixinha%20aluno%20tutorial.mp4",
  VIDEO_DURACAO_FALLBACK: 509,                        // segundos; só enquanto o navegador não leu os metadados
  CAPA: "assets/capa.jpg",                            // quadro real do vídeo (aparece se o navegador bloquear a prévia)
  PREVIA: "assets/previa.mp4",                        // 13 s, sem som, trechos reais do vídeo, em loop (~200 KB)

  // Página de vendas oficial. O botão leva para cá, repassando as UTMs de quem chegou.
  PAGINA_VENDAS: "https://basefl.com/captions/",

  // Fim do preço de lançamento (horário de Brasília). Depois disso, faixa, contador e urgência somem sozinhos.
  FIM_LANCAMENTO: "2026-12-31T23:59:59-03:00",

  // Textos
  SELO: "DEMONSTRAÇÃO OFICIAL",
  TITULO: "Conheça o Base Captions por dentro.",
  SUBTITULO: "Veja na prática como criar legendas profissionais em poucos minutos e continuar editando diretamente no CapCut Desktop.",
  PLAYER_TITULO: "Veja como funciona na prática.",
  PLAYER_SUB: "Toque para assistir à demonstração.",
  GIRAR_TITULO: "Melhore sua experiência.",
  GIRAR_TEXTO: "Ative a tela cheia e vire seu celular para visualizar todos os detalhes da ferramenta.",
  GIRAR_BOTAO: "ASSISTIR EM TELA CHEIA",
  FAIXA_TITULO: "ÚLTIMO MÊS DE PREÇO DE LANÇAMENTO",
  FAIXA_TEXTO: "Dezembro é o último mês para adquirir o Base Captions pelo preço de lançamento.",
  CONVERSAO_TITULO: "Menos tempo editando. Mais tempo criando.",
  CONVERSAO_TEXTO: "Crie legendas profissionais automaticamente e receba seu projeto totalmente editável no CapCut Desktop.",
  CTA_TEXTO: "QUERO APROVEITAR O PREÇO DE LANÇAMENTO",
  CTA_COMPLEMENTO: "O preço de lançamento termina em 31/12.",
  CTA_BARRA: "QUERO APROVEITAR",

  // Rastreio dos Stories (referência; o link oficial abaixo já traz estas UTMs). A página NUNCA inventa UTM de Stories:
  // repassa à página de vendas exatamente o que a pessoa trouxe. Outro canal mantém a origem real; sem UTM não é atribuído aos Stories.
  CAMPANHA_STORIES: { utm_source: "instagram", utm_medium: "stories", utm_campaign: "base_captions", utm_content: "venda_story" },
  // Parâmetro "src" enviado à Greenn quando a pessoa passou pela demonstração e não trouxe src próprio.
  SRC_PADRAO: "demonstracao",
  // Quem chegou sem nenhuma UTM: marcamos só a passagem pela demonstração (não é Stories, não é anúncio).
  SEM_UTM: { utm_source: "basefl", utm_medium: "demonstracao", utm_campaign: "legendas" },

  // Link pronto para o adesivo de link dos Stories
  LINK_STORIES: "https://basefl.com/demonstracao/?utm_source=instagram&utm_medium=stories&utm_campaign=base_captions&utm_content=venda_story",

  // Meta (título/descrição/imagem estão no <head>; mantenha iguais a estes)
  OG_TITULO: "Base Captions — Veja como funciona na prática",
  OG_DESCRICAO: "Conheça por dentro a ferramenta que automatiza suas legendas e entrega projetos editáveis no CapCut Desktop."
};
