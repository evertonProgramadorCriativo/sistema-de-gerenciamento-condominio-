import { carregarBanco, salvarBanco, type UsuarioMock } from "../mock/db";
import type { Pessoa, CriarPessoaInput } from "../types/pessoa";
import type { Transacao, CriarTransacaoInput } from "../types/transacao";
import type { LoginInput, RegistrarInput, AuthResposta } from "../types/auth";
import type { RelatorioTotais, TotalPorPessoa } from "../types/totais";

/**
 * Substituto de `src/lib/api.ts` para o modo standalone (sem backend).
 *
 * Mantém a MESMA assinatura de apiGet/apiPost/apiDelete usada pelos
 * services (authService, pessoasService, transacoesService, totaisService),
 * então nenhum service, página ou componente precisa ser alterado — só a
 * origem do import muda (Bloco 3 cuida disso).
 *
 * Por baixo dos panos, cada chamada lê/escreve nos arrays de
 * `src/mock/db.ts` e persiste no localStorage a cada mutação.
 */

// Pequeno atraso artificial para simular latência de rede.
// Mantém loadings/skeletons da UI com um comportamento realista.
function atraso(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function gerarId(prefixo: string): string {
  return `${prefixo}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function erroApi(mensagem: string): never {
  // Mesmo formato de erro que tratarResposta() lança em lib/api.ts,
  // então o catch das páginas (err instanceof Error -> err.message)
  // continua funcionando sem nenhuma mudança.
  throw new Error(mensagem);
}

// Recalcula o relatório de totais a partir das transações atuais.
// Na API real isso é feito no backend; aqui é só uma agregação em memória.
function calcularTotais(pessoas: Pessoa[], transacoes: Transacao[]): RelatorioTotais {
  const porPessoa: TotalPorPessoa[] = pessoas.map((pessoa) => {
    const transacoesDaPessoa = transacoes.filter((t) => t.pessoaId === pessoa.id);
    const totalReceitas = transacoesDaPessoa
      .filter((t) => t.tipo === "Receita")
      .reduce((soma, t) => soma + t.valor, 0);
    const totalDespesas = transacoesDaPessoa
      .filter((t) => t.tipo === "Despesa")
      .reduce((soma, t) => soma + t.valor, 0);

    return {
      pessoaId: pessoa.id,
      nome: pessoa.nome,
      totalReceitas,
      totalDespesas,
      saldo: totalReceitas - totalDespesas,
    };
  });

  const totalGeral = porPessoa.reduce(
    (acumulado, p) => ({
      totalReceitas: acumulado.totalReceitas + p.totalReceitas,
      totalDespesas: acumulado.totalDespesas + p.totalDespesas,
      saldoLiquido: acumulado.saldoLiquido + p.saldo,
    }),
    { totalReceitas: 0, totalDespesas: 0, saldoLiquido: 0 },
  );

  return { pessoas: porPessoa, totalGeral };
}

// --- Handlers por rota --------------------------------------------------
// Cada função recebe o corpo (quando houver) e devolve o resultado já no
// formato que o service espera. O roteamento simples fica nas funções
// apiGet/apiPost/apiDelete, no fim do arquivo.

function handleLogin(dados: LoginInput): AuthResposta {
  const db = carregarBanco();
  const usuario = db.usuarios.find((u) => u.email === dados.email);

  if (!usuario || usuario.senha !== dados.senha) {
    erroApi("E-mail ou senha inválidos.");
  }

  return {
    token: gerarId("token"),
    nome: usuario.nome,
    email: usuario.email,
  };
}

function handleRegistrar(dados: RegistrarInput): AuthResposta {
  const db = carregarBanco();

  if (db.usuarios.some((u) => u.email === dados.email)) {
    erroApi("Já existe uma conta com este e-mail.");
  }

  const novoUsuario: UsuarioMock = {
    id: gerarId("usuario"),
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
  };

  db.usuarios.push(novoUsuario);
  salvarBanco(db);

  return {
    token: gerarId("token"),
    nome: novoUsuario.nome,
    email: novoUsuario.email,
  };
}

function handleListarPessoas(): Pessoa[] {
  return carregarBanco().pessoas;
}

function handleCriarPessoa(dados: CriarPessoaInput): Pessoa {
  const db = carregarBanco();
  const novaPessoa: Pessoa = { id: gerarId("pessoa"), ...dados };
  db.pessoas.push(novaPessoa);
  salvarBanco(db);
  return novaPessoa;
}

function handleDeletarPessoa(id: string): void {
  const db = carregarBanco();

  if (!db.pessoas.some((p) => p.id === id)) {
    erroApi("Pessoa não encontrada.");
  }

  db.pessoas = db.pessoas.filter((p) => p.id !== id);
  // Remove em cascata as transações da pessoa, como o backend real faz.
  db.transacoes = db.transacoes.filter((t) => t.pessoaId !== id);
  salvarBanco(db);
}

function handleListarTransacoes(): Transacao[] {
  return carregarBanco().transacoes;
}

function handleListarTransacoesPorPessoa(pessoaId: string): Transacao[] {
  return carregarBanco().transacoes.filter((t) => t.pessoaId === pessoaId);
}

function handleCriarTransacao(dados: CriarTransacaoInput): Transacao {
  const db = carregarBanco();

  if (!db.pessoas.some((p) => p.id === dados.pessoaId)) {
    erroApi("Pessoa informada não existe.");
  }

  const novaTransacao: Transacao = { id: gerarId("transacao"), ...dados };
  db.transacoes.push(novaTransacao);
  salvarBanco(db);
  return novaTransacao;
}

function handleDeletarTransacao(id: string): void {
  const db = carregarBanco();

  if (!db.transacoes.some((t) => t.id === id)) {
    erroApi("Transação não encontrada.");
  }

  db.transacoes = db.transacoes.filter((t) => t.id !== id);
  salvarBanco(db);
}

function handleObterTotais(): RelatorioTotais {
  const db = carregarBanco();
  return calcularTotais(db.pessoas, db.transacoes);
}

// --- Roteamento (mesma assinatura de lib/api.ts) ------------------------

export async function apiGet<T>(path: string): Promise<T> {
  await atraso();

  const partesTransacoesPorPessoa = path.match(/^\/pessoas\/([^/]+)\/transacoes$/);

  if (path === "/pessoas") return handleListarPessoas() as T;
  if (path === "/transacoes") return handleListarTransacoes() as T;
  if (path === "/totais") return handleObterTotais() as T;
  if (partesTransacoesPorPessoa) {
    return handleListarTransacoesPorPessoa(partesTransacoesPorPessoa[1]) as T;
  }

  erroApi(`Rota mock não implementada: GET ${path}`);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  await atraso();

  if (path === "/auth/login") return handleLogin(body as LoginInput) as T;
  if (path === "/auth/registrar") return handleRegistrar(body as RegistrarInput) as T;
  if (path === "/pessoas") return handleCriarPessoa(body as CriarPessoaInput) as T;
  if (path === "/transacoes") return handleCriarTransacao(body as CriarTransacaoInput) as T;

  erroApi(`Rota mock não implementada: POST ${path}`);
}

export async function apiDelete(path: string): Promise<void> {
  await atraso();

  const partesPessoa = path.match(/^\/pessoas\/([^/]+)$/);
  const partesTransacao = path.match(/^\/transacoes\/([^/]+)$/);

  if (partesPessoa) return handleDeletarPessoa(partesPessoa[1]);
  if (partesTransacao) return handleDeletarTransacao(partesTransacao[1]);

  erroApi(`Rota mock não implementada: DELETE ${path}`);
}
