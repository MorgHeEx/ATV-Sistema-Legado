// Funcoes puras de calculo: nao validam, nao registram e nao dependem de estado.
import { DESCONTO_POR_TIPO_CLIENTE, DESCONTO_POR_CUPOM, FRETE } from './regras.js';

export function calcularSubtotal(itens) {
  return itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

// R3 e R4: descontos nao sao cumulativos; prevalece o maior aplicavel.
export function calcularPercentualDesconto(tipoCliente, cupom) {
  const descontoCliente = DESCONTO_POR_TIPO_CLIENTE[tipoCliente] ?? 0;
  const descontoCupom = DESCONTO_POR_CUPOM[cupom] ?? 0;
  return Math.max(descontoCliente, descontoCupom);
}

// R5
export function calcularFrete(expresso) {
  return expresso ? FRETE.EXPRESSO : FRETE.PADRAO;
}

// R6: arredonda para centavos. O toFixed(8) descarta o residuo de ponto
// flutuante (14.005 e representado como 14.004999...) antes do Math.round.
export function arredondarMoeda(valor) {
  return Math.round(Number((valor * 100).toFixed(8))) / 100;
}

export function calcularTotalPedido({ tipoCliente, itens, cupom, expresso }) {
  const subtotal = calcularSubtotal(itens);
  const percentualDesconto = calcularPercentualDesconto(tipoCliente, cupom);
  const frete = calcularFrete(expresso);
  const total = arredondarMoeda(subtotal - subtotal * percentualDesconto + frete);

  return {
    subtotal: arredondarMoeda(subtotal),
    percentualDesconto,
    frete,
    total,
  };
}
