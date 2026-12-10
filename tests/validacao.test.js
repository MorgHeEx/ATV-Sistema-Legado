// Testes unitarios da validacao (R1, R2, R7), isolados do calculo e do registro.
import { describe, it, expect } from 'vitest';
import { validarPedido, ErroValidacaoPedido } from '../src/validacao.js';

const pedidoValido = {
  cliente: 'Ana',
  tipoCliente: 'comum',
  itens: [{ preco: 10, quantidade: 1 }],
  cupom: null,
  expresso: false,
};

describe('validarPedido', () => {
  it('aceita um pedido valido sem lancar erro', () => {
    expect(() => validarPedido(pedidoValido)).not.toThrow();
  });

  it('aceita expresso nao informado (frete padrao)', () => {
    expect(() => validarPedido({ ...pedidoValido, expresso: undefined })).not.toThrow();
  });

  it.each([
    ['cliente vazio', { cliente: '   ' }, 'Cliente deve ser informado.'],
    ['tipo de cliente invalido', { tipoCliente: 'gold' }, 'Tipo de cliente inválido: "gold". Use "comum" ou "premium".'],
    ['itens nao e lista', { itens: 'abc' }, 'O pedido deve possuir pelo menos um item.'],
    ['lista vazia', { itens: [] }, 'O pedido deve possuir pelo menos um item.'],
    ['item nulo', { itens: [null] }, 'Item 1: preço deve ser um número maior que zero.'],
    ['preco infinito', { itens: [{ preco: Infinity, quantidade: 1 }] }, 'Item 1: preço deve ser um número maior que zero.'],
    ['preco NaN', { itens: [{ preco: NaN, quantidade: 1 }] }, 'Item 1: preço deve ser um número maior que zero.'],
    ['quantidade texto', { itens: [{ preco: 10, quantidade: '2' }] }, 'Item 1: quantidade deve ser um número inteiro maior que zero.'],
    ['expresso texto', { expresso: 'sim' }, 'Indicador de entrega expressa deve ser booleano (true ou false).'],
  ])('rejeita %s', (_, alteracao, mensagem) => {
    const chamada = () => validarPedido({ ...pedidoValido, ...alteracao });

    expect(chamada).toThrow(ErroValidacaoPedido);
    expect(chamada).toThrow(mensagem);
  });
});
