# Etapa 1: Engenharia reversa e diagnóstico

Este documento registra a compreensão do módulo legado **antes de qualquer alteração no código**. Todas as observações foram obtidas executando o próprio código (testes iniciais e o script `scripts/explorar-legado.js`). As saídas completas estão em `docs/evidencias/`.

## 1. Resumo funcional

O módulo `src/pedidos.js` calcula e registra pedidos da QuickOrder. A função `criarPedido(cliente, tipoCliente, itens, cupom, expresso)` recebe o nome do cliente, o tipo do cliente (`'comum'` ou `'premium'`), uma lista de itens com `preco` e `quantidade`, um cupom opcional (`'BLACK20'`) e um indicador de entrega expressa. Ela soma `preco * quantidade` de cada item, aplica 10% de desconto para cliente premium, aplica 20% de desconto para o cupom BLACK20, soma o frete (R$ 25,00 expresso ou R$ 10,00 padrão), arredonda para duas casas com `toFixed(2)` e grava o pedido em um array global.

A saída é o objeto `{ sucesso: true, total }`. Além dela, há um efeito colateral: o pedido é inserido no array `pedidos`, que pode ser consultado com `listarPedidos()` e esvaziado com `limparPedidos()`. Não existe nenhum caminho de erro planejado: a função sempre retorna `sucesso: true`, exceto quando o JavaScript lança uma exceção não tratada (por exemplo, `itens` nulo).

## 2. Representação do fluxo recuperado

```mermaid
flowchart TD
    A([criarPedido chamado]) --> B[total = 0]
    B --> C{Há próximo item?}
    C -- sim --> D[total += preco * quantidade<br/>sem verificar valores]
    D --> C
    C -- não --> E{tipoCliente == premium?}
    E -- sim --> F[total -= 10%]
    E -- não --> G
    F --> G{cupom == BLACK20?}
    G -- sim --> H[total -= 20%<br/>acumula com premium]
    G -- não --> I
    H --> I{expresso é truthy?}
    I -- sim --> J[total += 25]
    I -- não --> K[total += 10]
    J --> L[Monta objeto pedido<br/>total = Number toFixed 2]
    K --> L
    L --> M[(Array global pedidos.push)]
    M --> N([retorna sucesso: true, total])
```

### Esquema de responsabilidades concentradas em `criarPedido`

| Responsabilidade | Onde aparece no código | Deveria estar |
| --- | --- | --- |
| Validação de entrada | Inexistente | Função própria de validação |
| Cálculo do subtotal | Laço `for` sobre `itens` | Função de cálculo |
| Regra de desconto | Dois `if` independentes | Função de desconto |
| Regra de frete | `if (expresso) ... else ...` | Função de frete |
| Arredondamento monetário | `Number(total.toFixed(2))` | Função utilitária |
| Criação do registro | Literal `const pedido = {...}` | Serviço de pedidos |
| Persistência | `pedidos.push(pedido)` no array do módulo | Repositório |

Todas as sete responsabilidades estão em um único bloco de 15 linhas, compartilhando a mesma variável mutável `total`.

## 3. Linha de base

Comando: `npm test`
Resultado: **4 testes, 4 aprovados** (arquivo `docs/evidencias/01-linha-de-base.txt`).

Os testes iniciais cobrem apenas cenários felizes (pedido comum, premium e expresso). Nenhum testa entrada inválida, cupom ou combinação de descontos. O quarto teste (`registra os pedidos criados`) só passa porque os três anteriores rodam antes dele: executado isoladamente com `npx vitest run -t "registra os pedidos criados"` ele **falha** (esperado 3, recebido 0), conforme `docs/evidencias/03-dependencia-de-ordem.txt`.

## 4. Cenários explorados

Comando: `node scripts/explorar-legado.js` (saída em `docs/evidencias/02-exploracao-legado.txt`).

| Cenário | Resultado observado | Resultado esperado pelas regras | Regra |
| --- | --- | --- | --- |
| Pedido com lista vazia | `{ sucesso: true, total: 10 }` e pedido registrado | Erro claro, nada registrado | R1, R7 |
| Preço -50, quantidade 1 | `{ sucesso: true, total: -40 }` | Erro claro, nada registrado | R2, R7 |
| Preço 50, quantidade 0 | `{ sucesso: true, total: 10 }` | Erro claro, nada registrado | R2, R7 |
| Preço como texto `'50'` | `{ sucesso: true, total: 110 }` (coerção implícita) | Erro de tipo | R7 |
| `itens` nulo | `TypeError: Cannot read properties of null` | Erro claro de domínio | R7 |
| Premium + BLACK20, subtotal 100 | total 82 (desconto efetivo de 28%) | total 90 (apenas 20%) | R4 |
| Expresso como texto `'nao'` | cobra frete expresso (25) | Erro de tipo | R5, R7 |
| `listarPedidos()` e depois `push` externo | o array interno passa de 7 para 8 itens | Lista interna protegida | Estado |

## 5. Mapa de problemas

A prioridade combina impacto financeiro e probabilidade de ocorrência (Alta, Média, Baixa).

| # | Problema (causa) | Evidência | Sintoma observado | Risco | Regra | Classificação | Prioridade |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | Ausência de validação de itens | O laço `for` lê `itens[i].preco * itens[i].quantidade` sem verificar lista, tipo ou sinal | Pedido vazio custa R$ 10,00; preço negativo gera total -40 | Cobrança incorreta e pedido inválido registrado | R1, R2 | Validação | Alta |
| P2 | Descontos aplicados em sequência e de forma cumulativa | Dois `if` independentes alteram o mesmo `total`: `total - total * 0.10` e depois `total - total * 0.20` | Premium com BLACK20 paga 82 em vez de 90 | Perda financeira de 8% do subtotal por pedido | R4 | Coesão / Validação de regra | Alta |
| P3 | Nenhum caminho de erro; a função sempre retorna `sucesso: true` | Não há `throw` nem retorno de falha; `itens` nulo vaza um `TypeError` genérico do motor JavaScript | Dados inválidos são aceitos silenciosamente ou quebram com mensagem técnica | Estado inconsistente e diagnóstico difícil | R7 | Validação | Alta |
| P4 | Estado global mutável compartilhado | `const pedidos = []` no escopo do módulo; `listarPedidos()` devolve a referência do próprio array; o pedido guarda a referência de `itens` | Teste `registra os pedidos criados` falha quando executado sozinho; `push` externo altera o registro | Testes dependentes de ordem e corrupção do histórico de pedidos por código externo | R7 | Estado / Acoplamento / Testabilidade | Média |
| P5 | Baixa coesão: validação, cálculo, desconto, frete, arredondamento e persistência no mesmo bloco | Sete responsabilidades em `criarPedido` (ver esquema acima), todas alterando a variável `total` | Não é possível testar desconto ou frete sem também gravar um pedido | Alterar desconto pode afetar frete ou persistência sem que nenhum teste perceba | Todas | Coesão / Acoplamento / Testabilidade | Média |
| P6 | Valores de negócio espalhados como números mágicos | `0.10`, `0.20`, `25`, `10` e a string `'BLACK20'` aparecem literalmente no meio da lógica | Não há um ponto único para consultar ou alterar uma regra | Atualização parcial de regras (por exemplo, mudar o frete em um lugar e esquecer outro) | R3, R4, R5 | Duplicação de conhecimento / Legibilidade | Baixa |
| P7 | Arredondamento com `toFixed` sobre ponto flutuante | `Number(total.toFixed(2))`: `1.005 + 10` vira `11` em vez de `11.01` | Diferença de um centavo em valores limítrofes | Falhas de conciliação | R6 | Validação de cálculo | Baixa |
| P8 | Tipo de `expresso` e `tipoCliente` não verificados | `if (expresso)` aceita qualquer valor truthy; `tipoCliente` desconhecido é tratado como comum | `'nao'` cobra frete expresso | Frete diferente do contratado | R5, R7 | Validação | Média |

## 6. Tipo de manutenção

**Intervenção principal: manutenção corretiva.**

Justificativa: o módulo viola regras de negócio explícitas (R1, R2, R4 e R7), com impacto financeiro direto e demonstrado por execução (P1, P2, P3). Corrigir esses defeitos é o objetivo que dá sentido ao trabalho.

**Intervenção complementar: manutenção preventiva.** A separação de responsabilidades, o controle do estado e a remoção dos números mágicos (P4, P5, P6) não corrigem um erro visível ao cliente hoje, mas reduzem a probabilidade de defeitos futuros e tornam o módulo testável. Não há manutenção adaptativa (nenhuma mudança de ambiente) nem perfectiva (nenhuma funcionalidade nova pedida).

## 7. Quadro de planejamento da dupla

| Decisão | Registro |
| --- | --- |
| Tipo de manutenção | Corretiva (principal) com preventiva (complementar) |
| Problema prioritário | P2 (descontos cumulativos, perda financeira) junto com P1/P3 (validação ausente) |
| Estratégia de refatoração | Primeiro proteger o comportamento válido com testes de caracterização; depois escrever testes das regras que falham; corrigir em passos pequenos; só então extrair validação, cálculo e repositório em módulos separados, rodando os testes a cada passo |
| Teste que caracteriza o legado | "pedido comum válido com frete padrão": itens 50 x 2, frete padrão, total 110 |
| Teste que revela o defeito | "premium com BLACK20 aplica somente o maior desconto": subtotal 100, esperado 90, legado retorna 82 |
| Risco residual | Cupons desconhecidos continuam sendo ignorados silenciosamente; persistência permanece em memória |