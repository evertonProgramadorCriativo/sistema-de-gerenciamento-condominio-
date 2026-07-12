import { apiGet } from "../lib/apiClient";
import type { RelatorioTotais } from "../types/totais";

export const totaisService = {
  obter: () => apiGet<RelatorioTotais>("/totais"),
};
