const pedidos = [];

export class ErroValidacaoPedido extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroValidacaoPedido';
  }
}

export function criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
  if (typeof cliente !== 'string' || cliente.trim() === '') {
    throw new ErroValidacaoPedido('Cliente deve ser informado.');
  }
  if (tipoCliente !== 'comum' && tipoCliente !== 'premium') {
    throw new ErroValidacaoPedido(`Tipo de cliente inválido: "${tipoCliente}". Use "comum" ou "premium".`);
  }
  if (!Array.isArray(itens) || itens.length === 0) {
    throw new ErroValidacaoPedido('O pedido deve possuir pelo menos um item.');
  }
  for (let i = 0; i < itens.length; i++) {
    const item = itens[i];
    if (typeof item?.preco !== 'number' || !Number.isFinite(item.preco) || item.preco <= 0) {
      throw new ErroValidacaoPedido(`Item ${i + 1}: preço deve ser um número maior que zero.`);
    }
    if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
      throw new ErroValidacaoPedido(`Item ${i + 1}: quantidade deve ser um número inteiro maior que zero.`);
    }
  }
  if (expresso !== undefined && typeof expresso !== 'boolean') {
    throw new ErroValidacaoPedido('Indicador de entrega expressa deve ser booleano (true ou false).');
  }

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