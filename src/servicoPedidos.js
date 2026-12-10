import { validarPedido } from './validacao.js';
import { calcularTotalPedido } from './calculo.js';

// Orquestra o caso de uso "criar pedido": validar, calcular e registrar.
// O repositorio e recebido como dependencia, o que permite usar uma
// instancia isolada em cada teste ou trocar o armazenamento no futuro.
export function criarServicoPedidos(repositorio) {
  return {
    criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
      const dados = { cliente, tipoCliente, itens, cupom, expresso };

      validarPedido(dados); // R7: lanca erro antes de qualquer registro
      const { total } = calcularTotalPedido(dados);

      repositorio.salvar({ ...dados, total });
      return { sucesso: true, total };
    },
    listarPedidos() {
      return repositorio.listar();
    },
    limparPedidos() {
      repositorio.limpar();
    },
  };
}
