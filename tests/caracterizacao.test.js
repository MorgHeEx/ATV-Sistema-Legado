// Testes de caracterizacao: registram comportamentos VALIDOS do legado que
// precisam ser preservados por qualquer correcao ou refatoracao.
// Oraculo: regras R3, R5 e R6 e a secao "Comportamentos que precisam ser
// preservados" do enunciado. Todos passam na versao original.
import { describe, it, expect, beforeEach } from 'vitest';
import { criarPedido, listarPedidos, limparPedidos } from '../src/pedidos.js';

beforeEach(() => {
  limparPedidos();
});

describe('Caracterizacao do legado: comportamentos validos preservados', () => {
  it('pedido comum valido com frete padrao: subtotal 100 + frete 10 = 110', () => {
    const resultado = criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 2 }], null, false);

    expect(resultado).toEqual({ sucesso: true, total: 110 });
  });

  it('pedido comum com varios itens soma preco x quantidade de cada item', () => {
    const itens = [
      { preco: 30, quantidade: 2 },
      { preco: 15.5, quantidade: 1 },
    ];

    const resultado = criarPedido('Ana', 'comum', itens, null, false);

    // subtotal 75,50 + frete padrao 10,00
    expect(resultado.total).toBe(85.5);
  });

  it('cliente premium valido mantem 10% de desconto: 200 - 20 + 10 = 190', () => {
    const resultado = criarPedido('Bruno', 'premium', [{ preco: 100, quantidade: 2 }], null, false);

    expect(resultado).toEqual({ sucesso: true, total: 190 });
  });

  it('frete expresso custa 25: subtotal 50 + 25 = 75', () => {
    const resultado = criarPedido('Carla', 'comum', [{ preco: 50, quantidade: 1 }], null, true);

    expect(resultado.total).toBe(75);
  });

  it('total arredondado para duas casas decimais', () => {
    // 3 x 33,333 = 99,999 + 10 = 109,999 -> 110,00
    const resultado = criarPedido('Davi', 'comum', [{ preco: 33.333, quantidade: 3 }], null, false);

    expect(resultado.total).toBe(110);
  });

  it('registra o pedido criado com o total calculado', () => {
    criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 2 }], null, false);

    const registrados = listarPedidos();
    expect(registrados).toHaveLength(1);
    expect(registrados[0]).toMatchObject({ cliente: 'Ana', tipoCliente: 'comum', total: 110 });
  });
});
