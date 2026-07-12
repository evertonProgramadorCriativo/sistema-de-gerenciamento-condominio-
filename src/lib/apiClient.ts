import * as apiReal from "./api";
import * as apiMock from "./mockApi";

/**
 * Ponto único de decisão entre a API real (backend .NET) e a API mock
 * (arrays em memória + localStorage, ver src/mock/db.ts e src/lib/mockApi.ts).
 *
 * Controlado pela variável de ambiente VITE_USE_MOCK:
 *   - "true"  -> usa mockApi (não precisa de backend nem banco de dados)
 *   - qualquer outro valor / ausente -> usa a API real (comportamento original)
 *
 * Os services (authService, pessoasService, transacoesService, totaisService)
 * importam SOMENTE deste arquivo, nunca diretamente de ./api ou ./mockApi.
 * Assim o resto do app não sabe (nem precisa saber) qual dos dois está ativo.
 */
const usarMock = import.meta.env.VITE_USE_MOCK === "true";

const implementacao = usarMock ? apiMock : apiReal;

export const apiGet = implementacao.apiGet;
export const apiPost = implementacao.apiPost;
export const apiDelete = implementacao.apiDelete;
