import { validarPedido, ErroValidacaoPedido } from './validacao.js';
import { calcularTotalPedido } from './calculo.js';

export { ErroValidacaoPedido };

const pedidos = [];

export function criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
  const dados = { cliente, tipoCliente, itens, cupom, expresso };

  validarPedido(dados);
  const { total } = calcularTotalPedido(dados);

  const pedido = { ...dados, total };
  pedidos.push(pedido);
  return { sucesso: true, total: pedido.total };
}

export function listarPedidos() { return pedidos; }
export function limparPedidos() { pedidos.length = 0; }