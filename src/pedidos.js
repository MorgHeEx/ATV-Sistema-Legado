// Fachada publica do modulo. Mantem as mesmas funcoes e assinaturas do
// legado (criarPedido, listarPedidos, limparPedidos) para nao quebrar quem
// ja usa o modulo; internamente delega ao servico com um repositorio padrao.
import { criarServicoPedidos } from './servicoPedidos.js';
import { criarRepositorioPedidos } from './repositorioPedidos.js';

export { ErroValidacaoPedido } from './validacao.js';
export { criarServicoPedidos } from './servicoPedidos.js';
export { criarRepositorioPedidos } from './repositorioPedidos.js';

const servicoPadrao = criarServicoPedidos(criarRepositorioPedidos());

export function criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
  return servicoPadrao.criarPedido(cliente, tipoCliente, itens, cupom, expresso);
}

export function listarPedidos() {
  return servicoPadrao.listarPedidos();
}

export function limparPedidos() {
  servicoPadrao.limparPedidos();
}
