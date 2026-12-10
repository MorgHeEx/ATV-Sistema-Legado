// Testes derivados das regras de negocio R1 a R7 (oraculo = enunciado, nao o
// codigo legado). Os testes marcados com [DEFEITO] falham na versao original
// e documentam o comportamento correto esperado apos a manutencao.
import { describe, it, expect, beforeEach } from 'vitest';
import { criarPedido, listarPedidos, limparPedidos, ErroValidacaoPedido } from '../src/pedidos.js';

const itemValido = { preco: 100, quantidade: 2 }; // subtotal 200

beforeEach(() => {
  limparPedidos();
});

describe('R4: cupom BLACK20 e descontos nao cumulativos', () => {
  it('cupom BLACK20 concede 20% para cliente comum: 200 - 40 + 10 = 170', () => {
    const resultado = criarPedido('Ana', 'comum', [itemValido], 'BLACK20', false);

    expect(resultado.total).toBe(170);
  });

  it('[DEFEITO] premium com BLACK20 aplica somente o maior desconto (20%): 170', () => {
    // Legado acumula: 200 * 0,9 * 0,8 = 144 + 10 = 154 (desconto efetivo de 28%)
    const resultado = criarPedido('Bruno', 'premium', [itemValido], 'BLACK20', false);

    expect(resultado.total).toBe(170);
  });
});

describe('R1 e R7: pedido sem itens', () => {
  it('[DEFEITO] pedido vazio gera erro claro', () => {
    expect(() => criarPedido('Ana', 'comum', [], null, false))
      .toThrow('O pedido deve possuir pelo menos um item.');
  });

  it('[DEFEITO] pedido vazio nao e registrado', () => {
    try {
      criarPedido('Ana', 'comum', [], null, false);
    } catch {
      // o erro e verificado no teste anterior
    }

    expect(listarPedidos()).toHaveLength(0);
  });

  it('[DEFEITO] o erro de validacao tem tipo proprio, distinguivel de falhas tecnicas', () => {
    expect(() => criarPedido('Ana', 'comum', [], null, false)).toThrow(ErroValidacaoPedido);
  });

  it('[DEFEITO] lista de itens ausente gera erro de dominio, nao TypeError', () => {
    expect(() => criarPedido('Ana', 'comum', null, null, false))
      .toThrow('O pedido deve possuir pelo menos um item.');
  });
});

describe('R2 e R7: item com preco ou quantidade invalidos', () => {
  it.each([
    ['preco zero', { preco: 0, quantidade: 1 }, /preço/],
    ['preco negativo', { preco: -50, quantidade: 1 }, /preço/],
    ['preco nao numerico', { preco: '50', quantidade: 1 }, /preço/],
    ['quantidade zero', { preco: 50, quantidade: 0 }, /quantidade/],
    ['quantidade negativa', { preco: 50, quantidade: -2 }, /quantidade/],
    ['quantidade fracionada', { preco: 50, quantidade: 1.5 }, /quantidade/],
  ])('[DEFEITO] %s e rejeitado com erro claro e nada e registrado', (_, item, mensagem) => {
    expect(() => criarPedido('Ana', 'comum', [itemValido, item], null, false)).toThrow(mensagem);
    expect(listarPedidos()).toHaveLength(0);
  });

  it('[DEFEITO] a mensagem indica qual item esta invalido', () => {
    expect(() => criarPedido('Ana', 'comum', [itemValido, { preco: -1, quantidade: 1 }], null, false))
      .toThrow('Item 2: preço deve ser um número maior que zero.');
  });
});

describe('R5 e R7: modalidade de entrega e tipo de cliente', () => {
  it('[DEFEITO] indicador de entrega expressa que nao e booleano e rejeitado', () => {
    expect(() => criarPedido('Ana', 'comum', [itemValido], null, 'nao')).toThrow(/expressa/);
  });

  it('[DEFEITO] tipo de cliente desconhecido e rejeitado', () => {
    expect(() => criarPedido('Ana', 'vip', [itemValido], null, false)).toThrow(/Tipo de cliente/);
  });

  it('[DEFEITO] cliente sem nome e rejeitado', () => {
    expect(() => criarPedido('', 'comum', [itemValido], null, false)).toThrow(/Cliente/);
  });
});

describe('R6: arredondamento monetario', () => {
  it('[DEFEITO] meio centavo e arredondado para cima: premium com item de 4,45 = 14,01', () => {
    // 4,45 - 10% = 4,005 + 10 = 14,005 -> 14,01. O legado retorna 14 por erro de ponto flutuante.
    const resultado = criarPedido('Ana', 'premium', [{ preco: 4.45, quantidade: 1 }], null, false);

    expect(resultado.total).toBe(14.01);
  });
});

describe('Estado: isolamento do registro de pedidos', () => {
  it('[DEFEITO] alterar a lista retornada nao altera os pedidos registrados', () => {
    criarPedido('Ana', 'comum', [itemValido], null, false);

    listarPedidos().push({ cliente: 'intruso', total: 0 });

    expect(listarPedidos()).toHaveLength(1);
  });

  it('[DEFEITO] alterar os itens apos criar o pedido nao altera o pedido registrado', () => {
    const itens = [{ preco: 100, quantidade: 2 }];
    criarPedido('Ana', 'comum', itens, null, false);

    itens[0].preco = 1;

    expect(listarPedidos()[0].itens[0].preco).toBe(100);
  });
});
