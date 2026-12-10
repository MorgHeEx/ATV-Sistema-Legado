// Registro de pedidos em memoria com estado encapsulado.
// Cada repositorio tem seu proprio array privado; quem consulta recebe copias,
// entao codigo externo nao consegue alterar pedidos ja registrados.

function copiarPedido(pedido) {
  return { ...pedido, itens: pedido.itens.map((item) => ({ ...item })) };
}

export function criarRepositorioPedidos() {
  const pedidos = [];

  return {
    salvar(pedido) {
      pedidos.push(copiarPedido(pedido));
    },
    listar() {
      return pedidos.map(copiarPedido);
    },
    limpar() {
      pedidos.length = 0;
    },
  };
}
