import { describe, it, expect } from 'vitest';
import { criarPedido, listarPedidos } from '../src/pedidos.js';

describe('criarPedido', () => {
  it('calcula pedido comum com frete padrao', () => {
    const r = criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 2 }], null, false);
    expect(r.sucesso).toBe(true);
    expect(r.total).toBe(110);
  });

  it('aplica desconto premium', () => {
    const r = criarPedido('Bruno', 'premium', [{ preco: 100, quantidade: 1 }], null, false);
    expect(r.total).toBe(100);
  });

  it('cobra frete expresso', () => {
    const r = criarPedido('Carla', 'comum', [{ preco: 50, quantidade: 1 }], null, true);
    expect(r.total).toBe(75);
  });

  it('registra os pedidos criados', () => {
    expect(listarPedidos().length).toBe(3);
  });
});
