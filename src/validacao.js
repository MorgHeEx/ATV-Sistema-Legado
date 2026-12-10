import { TIPOS_CLIENTE } from './regras.js';

export class ErroValidacaoPedido extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroValidacaoPedido';
  }
}

const TIPOS_VALIDOS = Object.values(TIPOS_CLIENTE);

function ehNumeroPositivo(valor) {
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0;
}

function ehInteiroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

function validarCliente(cliente) {
  if (typeof cliente !== 'string' || cliente.trim() === '') {
    throw new ErroValidacaoPedido('Cliente deve ser informado.');
  }
}

function validarTipoCliente(tipoCliente) {
  if (!TIPOS_VALIDOS.includes(tipoCliente)) {
    throw new ErroValidacaoPedido(
      `Tipo de cliente inválido: "${tipoCliente}". Use "comum" ou "premium".`,
    );
  }
}

// R1 e R2
function validarItens(itens) {
  if (!Array.isArray(itens) || itens.length === 0) {
    throw new ErroValidacaoPedido('O pedido deve possuir pelo menos um item.');
  }
  itens.forEach((item, indice) => {
    const posicao = indice + 1;
    if (!ehNumeroPositivo(item?.preco)) {
      throw new ErroValidacaoPedido(`Item ${posicao}: preço deve ser um número maior que zero.`);
    }
    if (!ehInteiroPositivo(item.quantidade)) {
      throw new ErroValidacaoPedido(
        `Item ${posicao}: quantidade deve ser um número inteiro maior que zero.`,
      );
    }
  });
}

function validarExpresso(expresso) {
  if (expresso !== undefined && typeof expresso !== 'boolean') {
    throw new ErroValidacaoPedido('Indicador de entrega expressa deve ser booleano (true ou false).');
  }
}

// R7: lanca ErroValidacaoPedido na primeira inconsistencia encontrada.
export function validarPedido({ cliente, tipoCliente, itens, expresso }) {
  validarCliente(cliente);
  validarTipoCliente(tipoCliente);
  validarItens(itens);
  validarExpresso(expresso);
}
