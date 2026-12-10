// Testes do servico com repositorio injetado: cada teste cria sua propria
// instancia, entao nao ha estado compartilhado nem dependencia de ordem.
import { describe, it, expect, beforeEach } from 'vitest';
import { criarServicoPedidos } from '../src/servicoPedidos.js';
import { criarRepositorioPedidos } from '../src/repositorioPedidos.js';

let servico;

beforeEach(() => {
  servico = criarServicoPedidos(criarRepositorioPedidos());
});

describe('criarServicoPedidos', () => {
  it('registra o pedido valido com os dados informados e o total', () => {
    servico.criarPedido('Ana', 'premium', [{ preco: 100, quantidade: 1 }], 'BLACK20', true);

    expect(servico.listarPedidos()).toEqual([{
      cliente: 'Ana',
      tipoCliente: 'premium',
      itens: [{ preco: 100, quantidade: 1 }],
      cupom: 'BLACK20',
      expresso: true,
      total: 105,
    }]);
  });

  it('instancias diferentes nao compartilham pedidos', () => {
    const outroServico = criarServicoPedidos(criarRepositorioPedidos());

    servico.criarPedido('Ana', 'comum', [{ preco: 10, quantidade: 1 }], null, false);

    expect(servico.listarPedidos()).toHaveLength(1);
    expect(outroServico.listarPedidos()).toHaveLength(0);
  });

  it('nao chama o repositorio quando a validacao falha', () => {
    const chamadas = [];
    const repositorioEspiao = { salvar: (p) => chamadas.push(p), listar: () => [], limpar: () => {} };
    const servicoComEspiao = criarServicoPedidos(repositorioEspiao);

    expect(() => servicoComEspiao.criarPedido('Ana', 'comum', [], null, false)).toThrow();
    expect(chamadas).toHaveLength(0);
  });

  it('limparPedidos remove todos os registros', () => {
    servico.criarPedido('Ana', 'comum', [{ preco: 10, quantidade: 1 }], null, false);

    servico.limparPedidos();

    expect(servico.listarPedidos()).toHaveLength(0);
  });
});
