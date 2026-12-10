// Exploracao do comportamento do modulo legado (engenharia reversa).
// Executa cenarios das pistas de investigacao e imprime o resultado observado.
import { criarPedido, listarPedidos, limparPedidos } from '../src/pedidos.js';

const cenarios = [
  ['Pedido vazio', () => criarPedido('Ana', 'comum', [], null, false)],
  ['Preco negativo', () => criarPedido('Ana', 'comum', [{ preco: -50, quantidade: 1 }], null, false)],
  ['Quantidade zero', () => criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 0 }], null, false)],
  ['Preco como texto', () => criarPedido('Ana', 'comum', [{ preco: '50', quantidade: 2 }], null, false)],
  ['Itens nulo', () => criarPedido('Ana', 'comum', null, null, false)],
  ['Premium + BLACK20 (subtotal 100)', () => criarPedido('Ana', 'premium', [{ preco: 100, quantidade: 1 }], 'BLACK20', false)],
  ['Arredondamento 1.005 x 1', () => criarPedido('Ana', 'comum', [{ preco: 1.005, quantidade: 1 }], null, false)],
  ['Expresso como texto "nao"', () => criarPedido('Ana', 'comum', [{ preco: 10, quantidade: 1 }], null, 'nao')],
];

limparPedidos();
for (const [nome, executar] of cenarios) {
  try {
    console.log(`${nome}: ${JSON.stringify(executar())}`);
  } catch (erro) {
    console.log(`${nome}: EXCECAO ${erro.constructor.name}: ${erro.message}`);
  }
}
console.log(`Pedidos registrados apos os cenarios: ${listarPedidos().length}`);

const lista = listarPedidos();
lista.push({ cliente: 'intruso', total: 0 });
console.log(`Apos push externo na lista retornada: ${listarPedidos().length}`);
