import type { Pessoa } from "../types/pessoa";
import type { Transacao } from "../types/transacao";

/**
 * "Banco de dados" fake do modo standalone (sem backend/PostgreSQL).
 *
 * Este arquivo concentra os dados iniciais (seed) e a persistência em
 * localStorage, para que o app funcione de ponta a ponta apenas no
 * navegador — útil para deploy só do frontend (ex.: Vercel/Netlify).
 *
 * A camada que efetivamente simula GET/POST/DELETE sobre esses arrays
 * fica em `src/lib/mockApi.ts` (Bloco 2). Aqui só existe o "estado".
 */

// Representa um usuário para fins de autenticação simulada.
// Não é exportado em types/auth.ts porque, na API real, o backend nunca
// devolve a senha — mas no mock precisamos guardá-la para validar o login.
export interface UsuarioMock {
  id: string;
  nome: string;
  email: string;
  senha: string;
}

export interface MockDatabase {
  usuarios: UsuarioMock[];
  pessoas: Pessoa[];
  transacoes: Transacao[];
}

const CHAVE_STORAGE = "gastos_residenciais_mock_db";

// Dados iniciais (seed). Sempre que o localStorage estiver vazio ou for
// resetado, o app volta a partir daqui.
function criarSeed(): MockDatabase {
  const pessoas: Pessoa[] = [
    { id: "pessoa-1", nome: "Everton", idade: 25 },
    { id: "pessoa-2", nome: "Marcia", idade: 48 },
    { id: "pessoa-3", nome: "Lucas", idade: 20 },
  ];

  const transacoes: Transacao[] = [
    {
      id: "transacao-1",
      descricao: "Salário",
      valor: 4500,
      tipo: "Receita",
      categoria: "Salario",
      data: "2026-07-01",
      pessoaId: "pessoa-1",
    },
    {
      id: "transacao-2",
      descricao: "Aluguel",
      valor: 1800,
      tipo: "Despesa",
      categoria: "Moradia",
      data: "2026-07-02",
      pessoaId: "pessoa-1",
    },
    {
      id: "transacao-3",
      descricao: "Supermercado",
      valor: 620,
      tipo: "Despesa",
      categoria: "Alimentacao",
      data: "2026-07-04",
      pessoaId: "pessoa-1",
    },
    {
      id: "transacao-4",
      descricao: "Uber",
      valor: 45,
      tipo: "Despesa",
      categoria: "Transporte",
      data: "2026-07-05",
      pessoaId: "pessoa-1",
    },
    {
      id: "transacao-5",
      descricao: "Freelance",
      valor: 1200,
      tipo: "Receita",
      categoria: "Outros",
      data: "2026-07-03",
      pessoaId: "pessoa-2",
    },
    {
      id: "transacao-6",
      descricao: "Plano de saúde",
      valor: 380,
      tipo: "Despesa",
      categoria: "Saude",
      data: "2026-07-06",
      pessoaId: "pessoa-2",
    },
    {
      id: "transacao-7",
      descricao: "Cinema",
      valor: 90,
      tipo: "Despesa",
      categoria: "Lazer",
      data: "2026-07-07",
      pessoaId: "pessoa-2",
    },
    {
      id: "transacao-8",
      descricao: "Mesada",
      valor: 300,
      tipo: "Receita",
      categoria: "Outros",
      data: "2026-07-01",
      pessoaId: "pessoa-3",
    },
    {
      id: "transacao-9",
      descricao: "Curso online",
      valor: 150,
      tipo: "Despesa",
      categoria: "Educacao",
      data: "2026-07-08",
      pessoaId: "pessoa-3",
    },
    {
      id: "transacao-10",
      descricao: "Lanche",
      valor: 35,
      tipo: "Despesa",
      categoria: "Alimentacao",
      data: "2026-07-09",
      pessoaId: "pessoa-3",
    },
  ];

  const usuarios: UsuarioMock[] = [
    {
      id: "usuario-1",
      nome: "Everton",
      email: "everton@teste.com",
      senha: "123456",
    },
  ];

  return { usuarios, pessoas, transacoes };
}

// Carrega o banco do localStorage. Se não existir (primeiro acesso) ou os
// dados estiverem corrompidos, cria o seed, persiste e devolve ele.
export function carregarBanco(): MockDatabase {
  const bruto = localStorage.getItem(CHAVE_STORAGE);

  if (bruto) {
    try {
      return JSON.parse(bruto) as MockDatabase;
    } catch {
      // JSON inválido: cai para o seed abaixo.
    }
  }

  const seed = criarSeed();
  salvarBanco(seed);
  return seed;
}

// Persiste o estado atual do banco no localStorage.
// Deve ser chamado após qualquer criação/remoção (feito pelo Bloco 2).
export function salvarBanco(db: MockDatabase): void {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(db));
}

// Apaga os dados salvos e recomeça a partir do seed original.
// Útil para um eventual botão "Restaurar dados de demonstração".
export function resetarBanco(): MockDatabase {
  localStorage.removeItem(CHAVE_STORAGE);
  return carregarBanco();
}
