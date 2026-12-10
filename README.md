# QuickOrder: manutenção e refatoração de um sistema legado

Atividade prática avaliativa da disciplina de Engenharia de Software (Prof. Jonathas Walbert).

O projeto parte do módulo legado de cálculo de pedidos da QuickOrder (`criarPedido`), diagnostica seus problemas, corrige os comportamentos que violam as regras de negócio R1 a R7 e reorganiza o código em responsabilidades separadas, com testes automatizados e evidências de antes e depois.

* **Tipo principal de manutenção:** corretiva, com manutenção preventiva complementar.
* **Diagnóstico completo:** [`docs/diagnostico.md`](docs/diagnostico.md)
* **Relatório (base para o PDF):** [`docs/relatorio.md`](docs/relatorio.md)
* **Evidências:** [`docs/evidencias/`](docs/evidencias/README.md)

## Requisitos

* Node.js 18 ou superior (testado com Node.js 22)
* npm 9 ou superior
* Git (usado apenas para navegar pelo histórico)

Única dependência: [Vitest](https://vitest.dev/) 2.x, como dependência de desenvolvimento, já presente no projeto-base. Nenhuma dependência nova foi adicionada.

## Instalação

```bash
git clone https://github.com/MorgHeEx/ATV-Manuten-o-de-Sistema-Legado.git
```

```bash
cd ATV-Manuten-o-de-Sistema-Legado
```

```bash
npm install
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm test` | Executa todos os testes contra a versão mantida (57 testes). |
| `npm run test:aleatorio` | Executa os testes em ordem embaralhada, para comprovar que não dependem da ordem. |
| `npm run test:legado` | Executa os testes de caracterização e de regras contra a cópia do código **original**, mostrando quais falham antes da manutenção. O resultado esperado é falha (18 falhas, 7 aprovados). |
| `npm run explorar-legado` | Roda cenários de investigação (pedido vazio, preço negativo, descontos combinados etc.) contra o código original e imprime o resultado. |
| `npm run explorar-atual` | Roda os mesmos cenários contra a versão mantida. |
| `npm run test:watch` | Executa os testes em modo observação durante o desenvolvimento. |

Para ver cada teste pelo nome, acrescente o reporter detalhado:

```bash
npm test -- --reporter=verbose
```

## Uso do módulo

A interface pública é a mesma do legado:

```js
import { criarPedido, listarPedidos, limparPedidos, ErroValidacaoPedido } from './src/pedidos.js';

criarPedido('Ana', 'premium', [{ preco: 100, quantidade: 2 }], 'BLACK20', false);
// { sucesso: true, total: 170 }

try {
  criarPedido('Ana', 'comum', [], null, false);
} catch (erro) {
  if (erro instanceof ErroValidacaoPedido) console.log(erro.message);
  // "O pedido deve possuir pelo menos um item."
}
```

Parâmetros de `criarPedido(cliente, tipoCliente, itens, cupom, expresso)`:

| Parâmetro | Tipo aceito |
| --- | --- |
| `cliente` | texto não vazio |
| `tipoCliente` | `'comum'` ou `'premium'` |
| `itens` | lista com pelo menos um `{ preco, quantidade }`; preço numérico maior que zero e quantidade inteira maior que zero |
| `cupom` | opcional; `'BLACK20'` concede 20%, outros valores não concedem desconto |
| `expresso` | opcional; `true` (frete R$ 25,00) ou `false`/omitido (frete R$ 10,00) |

## Estrutura do projeto

```
src/
  pedidos.js             Fachada pública (mesmas funções do legado)
  servicoPedidos.js      Caso de uso: validar, calcular e registrar
  validacao.js           Validação das entradas e ErroValidacaoPedido (R1, R2, R7)
  calculo.js             Funções puras: subtotal, desconto, frete, arredondamento (R3 a R6)
  regras.js              Valores de negócio centralizados (descontos, cupons, frete)
  repositorioPedidos.js  Registro em memória com estado encapsulado
legado/
  pedidos.original.js    Cópia fiel do módulo recebido, usada só para comparação
tests/
  caracterizacao.test.js     Comportamentos válidos do legado que foram preservados
  regras-de-negocio.test.js  Regras R1 a R7; testes [DEFEITO] falham no original
  calculo.test.js            Testes unitários das regras de cálculo
  validacao.test.js          Testes unitários da validação
  servicoPedidos.test.js     Serviço com repositório isolado por teste
scripts/
  explorar.js            Executa cenários de investigação contra legado ou versão atual
docs/
  diagnostico.md         Etapa 1: resumo, fluxograma, mapa de problemas, linha de base
  relatorio.md           Relatório completo da atividade
  evidencias/            Saídas de terminal de antes e depois, com índice
vitest.config.js         Configuração padrão dos testes
vitest.legado.config.js  Configuração que aponta os testes para o código original
```

## Histórico de commits

O histórico foi construído em passos pequenos e progressivos, cada um com os testes executados:

1. Projeto-base legado com Vitest e testes iniciais
2. Diagnóstico: linha de base, exploração e mapa de problemas
3. Testes de caracterização e testes das regras (falhando no legado)
4. Correção: validação de entradas (R1, R2, R7)
5. Correção: desconto não cumulativo (R4) e arredondamento (R6)
6. Refatoração: separação de regras, validação e cálculo
7. Correção: estado encapsulado em repositório
8. Evidências de antes e depois
9. README
10. Relatório

Use `git log --stat` para ver os arquivos alterados em cada passo.
