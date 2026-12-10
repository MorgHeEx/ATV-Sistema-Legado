// Valores de negocio centralizados. Alterar uma regra exige mudar apenas este arquivo.

export const TIPOS_CLIENTE = Object.freeze({
  COMUM: 'comum',
  PREMIUM: 'premium',
});

// R3: desconto por tipo de cliente.
export const DESCONTO_POR_TIPO_CLIENTE = Object.freeze({
  [TIPOS_CLIENTE.COMUM]: 0,
  [TIPOS_CLIENTE.PREMIUM]: 0.10,
});

// R4: desconto por cupom. Cupons nao listados nao concedem desconto.
export const DESCONTO_POR_CUPOM = Object.freeze({
  BLACK20: 0.20,
});

// R5: valores de frete em reais.
export const FRETE = Object.freeze({
  PADRAO: 10,
  EXPRESSO: 25,
});
