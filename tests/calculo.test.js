// Testes unitarios das regras de calculo, isolados de validacao e registro.
// Antes da refatoracao nao era possivel testar desconto ou frete sem criar
// e gravar um pedido completo.
import { describe, it, expect } from 'vitest';
import {
  calcularSubtotal,
  calcularPercentualDesconto,
  calcularFrete,
  arredondarMoeda,
  calcularTotalPedido,
} from '../src/calculo.js';

describe('calcularSubtotal', () => {
  it('soma preco x quantidade de todos os itens', () => {
    expect(calcularSubtotal([{ preco: 30, quantidade: 2 }, { preco: 15.5, quantidade: 1 }])).toBe(75.5);
  });
});

describe('calcularPercentualDesconto (R3 e R4)', () => {
  it.each([
    ['comum sem cupom', 'comum', null, 0],
    ['premium sem cupom', 'premium', null, 0.10],
    ['comum com BLACK20', 'comum', 'BLACK20', 0.20],
    ['premium com BLACK20 usa so o maior', 'premium', 'BLACK20', 0.20],
    ['cupom desconhecido nao concede desconto', 'comum', 'XYZ', 0],
    ['premium com cupom desconhecido mantem 10%', 'premium', 'XYZ', 0.10],
  ])('%s', (_, tipoCliente, cupom, esperado) => {
    expect(calcularPercentualDesconto(tipoCliente, cupom)).toBe(esperado);
  });
});

describe('calcularFrete (R5)', () => {
  it('frete padrao custa 10', () => {
    expect(calcularFrete(false)).toBe(10);
  });

  it('frete padrao quando a modalidade nao e informada', () => {
    expect(calcularFrete(undefined)).toBe(10);
  });

  it('frete expresso custa 25', () => {
    expect(calcularFrete(true)).toBe(25);
  });
});

describe('arredondarMoeda (R6)', () => {
  it.each([
    [109.999, 110],
    [14.005, 14.01],
    [4.45 * 0.9 + 10, 14.01],
    [10.004, 10],
    [19.045, 19.05],
  ])('%d vira %d', (valor, esperado) => {
    expect(arredondarMoeda(valor)).toBe(esperado);
  });
});

describe('calcularTotalPedido', () => {
  it('pedido comum valido: subtotal, frete padrao e total corretos', () => {
    const resultado = calcularTotalPedido({
      tipoCliente: 'comum',
      itens: [{ preco: 50, quantidade: 2 }],
      cupom: null,
      expresso: false,
    });

    expect(resultado).toEqual({ subtotal: 100, percentualDesconto: 0, frete: 10, total: 110 });
  });

  it('o desconto incide sobre o subtotal, nao sobre o frete', () => {
    const resultado = calcularTotalPedido({
      tipoCliente: 'premium',
      itens: [{ preco: 100, quantidade: 1 }],
      cupom: 'BLACK20',
      expresso: true,
    });

    // 100 - 20% = 80 + 25 de frete expresso = 105
    expect(resultado).toEqual({ subtotal: 100, percentualDesconto: 0.20, frete: 25, total: 105 });
  });
});
