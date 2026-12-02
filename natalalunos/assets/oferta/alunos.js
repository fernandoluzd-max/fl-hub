/* OFERTA DOS ALUNOS · só a página de alunos carrega este arquivo. Sobe no dia 19/11 às 20h. */
window.BF_OFERTA = {
  PRECO: "197",            // à vista (atualizado em 23/11: acesso total à Base FL, vitalício)
  PRECO_DE: "697",         // valor de referência (riscado)
  PRECO_AUTORIZADO: true,  // R$ 197 pedido pelo Fernando em 23/11; mantido no Natal (01/12)
  ROTULO: "Condição exclusiva para alunos",
  LEAD: "No Natal dos alunos, ele vem com a Base FL completa. Com acesso vitalício.",
  CTA: "Quero a Base FL completa",   // texto dos botões quando o checkout está liberado (o preço entra no fim)
  // Checkout de alunos. Vazio = os botões continuam indo para o grupo.
  CHECKOUT: "https://payfast.greenn.com.br/204547/offer/dRBKHW?ch_id=145342",
  // Trava de elegibilidade (só esconder o link não basta). "nenhum" ou "servidor":
  // com "servidor", a página manda o token do link personalizado (?t=...) para o endpoint e só recebe o checkout se o aluno for elegível.
  // Contrato do endpoint: _docs/BLACK_2026_Especificacao_Entrega_Vitalicia_e_Elegibilidade.md (POST {token} → {elegivel, checkout_url})
  ELEGIBILIDADE: { modo: "nenhum", endpoint: "" }
};
