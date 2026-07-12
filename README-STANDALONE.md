# Gastos Residenciais — Frontend (versão standalone, sem backend)

Esta é a versão do frontend que roda **sozinha**, sem precisar do backend
.NET nem do PostgreSQL. Os dados ficam em arrays em memória e são
persistidos no `localStorage` do navegador.

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:5173. Já existe um usuário de teste no banco fake:

- **E-mail:** everton@teste.com
- **Senha:** 123456

Ou clique em "Criar conta" para cadastrar um novo usuário (também fica
salvo só no navegador).

## Como fazer o build de produção

```bash
npm run build
```

Isso gera a pasta `dist/` com os arquivos estáticos, prontos para deploy
em qualquer hospedagem de sites estáticos (Vercel, Netlify, GitHub Pages,
Cloudflare Pages etc.) — não precisa de servidor Node nem de banco de
dados no destino.

## Como funciona o modo mock

- `src/mock/db.ts` — dados iniciais (3 pessoas, 10 transações, 1 usuário)
  e as funções que leem/gravam esse "banco" no `localStorage`.
- `src/lib/mockApi.ts` — reimplementa as mesmas rotas da API real
  (`/auth/login`, `/pessoas`, `/transacoes`, `/totais` etc.) operando
  sobre os arrays do `db.ts`, incluindo o cálculo de totais e a exclusão
  em cascata de transações ao deletar uma pessoa.
- `src/lib/apiClient.ts` — decide, a partir da variável de ambiente
  `VITE_USE_MOCK`, se os services usam `mockApi.ts` (mock) ou `api.ts`
  (backend real via `fetch`). Nenhuma página ou componente depende disso
  diretamente.
- `.env` — já vem com `VITE_USE_MOCK=true`.

## Voltando a usar o backend real

Se um dia quiser reconectar ao backend .NET + PostgreSQL original:

1. No `.env`, mude para `VITE_USE_MOCK=false`.
2. Defina `VITE_API_URL=http://localhost:8080` (ou a URL do seu backend).
3. Suba o backend normalmente (veja `gastos-residenciais-bank/` no
   repositório original).

Nenhum código dos services/páginas precisa mudar — a troca é só de
variável de ambiente.

## Resetar os dados de demonstração

Os dados ficam no `localStorage` do navegador sob a chave
`gastos_residenciais_mock_db`. Para restaurar o estado inicial (seed),
basta apagar essa chave no DevTools (Application → Local Storage) ou
rodar no console do navegador:

```js
localStorage.removeItem("gastos_residenciais_mock_db");
location.reload();
```
