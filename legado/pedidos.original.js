// Copia fiel do modulo original (commit 2003f48), mantida apenas como
// referencia para comparacao antes/depois. Nao e usada pela aplicacao.
const pedidos = [];

export function criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
  let total = 0;
  for (let i = 0; i < itens.length; i++) {
    total = total + itens[i].preco * itens[i].quantidade;
  }
  if (tipoCliente === 'premium') total = total - total * 0.10;
  if (cupom === 'BLACK20') total = total - total * 0.20;
  if (expresso) total = total + 25;
  else total = total + 10;

  const pedido = { cliente, tipoCliente, itens, cupom,
    expresso, total: Number(total.toFixed(2)) };
  pedidos.push(pedido);
  return { sucesso: true, total: pedido.total };
}

export function listarPedidos() { return pedidos; }
export function limparPedidos() { pedidos.length = 0; }
