// Exploracao de cenarios das pistas de investigacao (engenharia reversa).
// Uso:
//   node scripts/explorar.js legado   -> copia fiel do original (legado/pedidos.original.js)
//   node scripts/explorar.js atual    -> versao mantida (src/pedidos.js)
const alvos = {
  legado: '../legado/pedidos.original.js',
  atual: '../src/pedidos.js',
};

const nomeAlvo = process.argv[2] ?? 'legado';
if (!alvos[nomeAlvo]) {
  console.error(`Alvo desconhecido: ${nomeAlvo}. Use "legado" ou "atual".`);
  process.exit(1);
}

const { criarPedido, listarPedidos, limparPedidos } = await import(alvos[nomeAlvo]);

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

console.log(`Alvo: ${nomeAlvo} (${alvos[nomeAlvo]})`);
limparPedidos();
for (const [nome, executar] of cenarios) {
  try {
    console.log(`${nome}: ${JSON.stringify(executar())}`);
  } catch (erro) {
    console.log(`${nome}: EXCECAO ${erro.name}: ${erro.message}`);
  }
}
console.log(`Pedidos registrados apos os cenarios: ${listarPedidos().length}`);

const lista = listarPedidos();
lista.push({ cliente: 'intruso', total: 0 });
console.log(`Apos push externo na lista retornada: ${listarPedidos().length}`);
