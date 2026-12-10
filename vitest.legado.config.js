// Executa os testes de integracao contra a copia do codigo ORIGINAL
// (legado/pedidos.original.js), para demonstrar quais testes falham antes
// da manutencao. Uso: npm run test:legado
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  test: {
    include: ['tests/caracterizacao.test.js', 'tests/regras-de-negocio.test.js'],
  },
  resolve: {
    alias: [
      {
        find: /^\.\.\/src\/pedidos\.js$/,
        replacement: fileURLToPath(new URL('./legado/pedidos.original.js', import.meta.url)),
      },
    ],
  },
});
