import { useMemo, useState } from "react";

import {
  ArrowLeft,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Medal,
  Pencil,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  XCircle,
  Wallet,
} from "lucide-react";

import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ============================================================
   TIPOS
============================================================ */

type EstatisticasPrestadorProps = {
  servicosPorMes?: {
    mes: string;
    servicos: number;
  }[];

  onBack: () => void;
};

type DadoMensal = {
  mes: string;
  bruto: number;
  liquido: number;
  servicos: number;
};

type DadoAnual = {
  ano: string;
  bruto: number;
  liquido: number;
  servicos: number;
};

type MetaPrestador = {
  servicos: number;
  faturamento: number;
};

type CategoriaServico = {
  categoria: string;
  quantidade: number;
  faturamento: number;
};

type OrigemDinheiro = {
  origem: string;
  valor: number;
};

type DesempenhoPrestador = {
  avaliacao: number;
  conclusao: number;
  cancelamentos: number;
  prazo: number;
  clientes: number;
  servicos: number;
};

/* ============================================================
   DADOS DE EXEMPLO
============================================================ */

const dadosPadrao: {
  mes: string;
  servicos: number;
}[] = [
  { mes: "Mar", servicos: 8 },
  { mes: "Abr", servicos: 12 },
  { mes: "Mai", servicos: 10 },
  { mes: "Jun", servicos: 16 },
  { mes: "Jul", servicos: 21 },
  { mes: "Ago", servicos: 14 },
];

/*
 * Faturamento bruto dos serviços.
 *
 * IMPORTANTE:
 * No backend, estes valores deverão vir dos serviços/pagamentos
 * reais do prestador.
 */
const dadosFaturamento: {
  mes: string;
  valor: number;
}[] = [
  { mes: "Mar", valor: 3200 },
  { mes: "Abr", valor: 4500 },
  { mes: "Mai", valor: 4100 },
  { mes: "Jun", valor: 5700 },
  { mes: "Jul", valor: 6900 },
  { mes: "Ago", valor: 4666 },
];

/*
 * Serviços por categoria.
 */
const dadosCategorias: CategoriaServico[] = [
  {
    categoria: "Instalação",
    quantidade: 32,
    faturamento: 1800,
  },
  {
    categoria: "Manutenção",
    quantidade: 27,
    faturamento: 1250,
  },
  {
    categoria: "Elétrica",
    quantidade: 21,
    faturamento: 850,
  },
  {
    categoria: "Hidráulica",
    quantidade: 14,
    faturamento: 450,
  },
  {
    categoria: "Reparos",
    quantidade: 11,
    faturamento: 316,
  },
];

/*
 * Composição dos valores.
 */
const dadosOrigemDinheiro: OrigemDinheiro[] = [
  {
    origem: "Serviços concluídos",
    valor: 3800,
  },
  {
    origem: "Serviços em andamento",
    valor: 600,
  },
  {
    origem: "Pagamentos recebidos",
    valor: 266,
  },
];

const coresGrafico = [
  "#2563eb",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
];

/* ============================================================
   CONSTANTES
============================================================ */

/**
 * Comissão do AurenService aplicada somente sobre o valor bruto
 * recebido pelo prestador em serviços concluídos/pagos.
 */
const TAXA_AURENSERVICE = 0.07;

/*
 * Metas mensais.
 */
const METAS_INICIAIS: MetaPrestador = {
  servicos: 30,
  faturamento: 10000,
};

/*
 * Metas anuais.
 */
const METAS_ANUAIS_INICIAIS: MetaPrestador = {
  servicos: 360,
  faturamento: 120000,
};

/*
 * Desempenho mensal de exemplo.
 */
const DESEMPENHO_MENSAL: DesempenhoPrestador = {
  avaliacao: 4.9,
  conclusao: 96,
  cancelamentos: 4,
  prazo: 94,
  clientes: 78,
  servicos: 14,
};

/*
 * Desempenho anual de exemplo.
 *
 * No backend, esses dados deverão ser calculados
 * com base no histórico real do prestador.
 */
const DESEMPENHO_ANUAL: DesempenhoPrestador = {
  avaliacao: 4.8,
  conclusao: 94,
  cancelamentos: 6,
  prazo: 92,
  clientes: 186,
  servicos: 101,
};

/* ============================================================
   COMPONENTE
============================================================ */

function EstatisticasPrestador({
  servicosPorMes = dadosPadrao,
  onBack,
}: EstatisticasPrestadorProps) {
  /* ============================================================
     FILTRO DO DESEMPENHO FINANCEIRO
  ============================================================ */

  const [periodo, setPeriodo] =
    useState<"mensal" | "anual">("mensal");

  /* ============================================================
     FILTRO DAS METAS
  ============================================================ */

  const [periodoMetas, setPeriodoMetas] =
    useState<"mensal" | "anual">("mensal");

  /* ============================================================
     FILTRO DO DESEMPENHO
  ============================================================ */

  const [periodoDesempenho, setPeriodoDesempenho] =
    useState<"mensal" | "anual">("mensal");

  /* ============================================================
     METAS MENSAIS E ANUAIS
  ============================================================ */

  const [metasMensais, setMetasMensais] =
    useState<MetaPrestador>(
      METAS_INICIAIS
    );

  const [metasAnuais, setMetasAnuais] =
    useState<MetaPrestador>(
      METAS_ANUAIS_INICIAIS
    );

  const [editandoMetas, setEditandoMetas] =
    useState(false);

  const [metaServicosInput, setMetaServicosInput] =
    useState(
      String(METAS_INICIAIS.servicos)
    );

  const [metaFaturamentoInput, setMetaFaturamentoInput] =
    useState(
      String(METAS_INICIAIS.faturamento)
    );

  /* ============================================================
     FORMATAÇÃO
  ============================================================ */

  const formatarMoeda = (
    valor: number
  ) =>
    valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  /* ============================================================
     DADOS FINANCEIROS
  ============================================================ */

  const dadosMensais: DadoMensal[] =
    useMemo(() => {
      return dadosFaturamento.map(
        (item, index) => {
          const bruto = item.valor;

          const comissao =
            bruto * TAXA_AURENSERVICE;

          const liquido =
            bruto - comissao;

          return {
            mes: item.mes,
            bruto,
            liquido,
            servicos:
              servicosPorMes[index]
                ?.servicos ?? 0,
          };
        }
      );
    }, [servicosPorMes]);

  /* ============================================================
     RESUMOS
  ============================================================ */

  const servicosEsteMes =
    servicosPorMes[
      servicosPorMes.length - 1
    ]?.servicos ?? 0;

  const mesAtual =
    dadosMensais[
      dadosMensais.length - 1
    ];

  const faturamentoEsteMes =
    mesAtual?.bruto ?? 0;

  const ganhosEsteMes =
    mesAtual?.liquido ?? 0;

  const comissaoEsteMes =
    faturamentoEsteMes -
    ganhosEsteMes;

  /* ============================================================
     DADOS ANUAIS
  ============================================================ */

  const bruto2026 =
    dadosMensais.reduce(
      (total, item) =>
        total + item.bruto,
      0
    );

  const liquido2026 =
    dadosMensais.reduce(
      (total, item) =>
        total + item.liquido,
      0
    );

  const servicos2026 =
    dadosMensais.reduce(
      (total, item) =>
        total + item.servicos,
      0
    );

  const dadosAnuais: DadoAnual[] = [
    {
      ano: "2025",
      bruto: 25000,
      liquido:
        25000 *
        (1 - TAXA_AURENSERVICE),
      servicos: 65,
    },
    {
      ano: "2026",
      bruto: bruto2026,
      liquido: liquido2026,
      servicos: servicos2026,
    },
  ];

  const anoAtual =
    dadosAnuais[
      dadosAnuais.length - 1
    ];

  const anoAnterior =
    dadosAnuais[
      dadosAnuais.length - 2
    ];

  const variacaoAnual =
    anoAnterior &&
    anoAnterior.bruto > 0
      ? ((anoAtual.bruto -
          anoAnterior.bruto) /
          anoAnterior.bruto) *
        100
      : 0;

  /* ============================================================
     LIMITES DOS GRÁFICOS
  ============================================================ */

  const maiorValorGrafico =
    Math.max(
      ...dadosMensais.map(
        (item) => item.bruto
      ),
      1
    );

  const maiorValorAnual =
    Math.max(
      ...dadosAnuais.map(
        (item) => item.bruto
      ),
      1
    );

  /* ============================================================
     METAS — FILTRO ATUAL
  ============================================================ */

  const metasAtuais =
    periodoMetas === "mensal"
      ? metasMensais
      : metasAnuais;

  const servicosMetaAtual =
    periodoMetas === "mensal"
      ? servicosEsteMes
      : servicos2026;

  const faturamentoMetaAtual =
    periodoMetas === "mensal"
      ? faturamentoEsteMes
      : bruto2026;

  const progressoServicos =
    Math.min(
      (servicosMetaAtual /
        Math.max(
          metasAtuais.servicos,
          1
        )) *
        100,
      100
    );

  const progressoFaturamento =
    Math.min(
      (faturamentoMetaAtual /
        Math.max(
          metasAtuais.faturamento,
          1
        )) *
        100,
      100
    );

  /* ============================================================
     DESEMPENHO — FILTRO ATUAL
  ============================================================ */

  const desempenhoAtual =
    periodoDesempenho === "mensal"
      ? DESEMPENHO_MENSAL
      : DESEMPENHO_ANUAL;

  /* ============================================================
     CATEGORIAS
  ============================================================ */

  const totalServicosCategoria =
    dadosCategorias.reduce(
      (total, item) =>
        total + item.quantidade,
      0
    );

  const totalFaturamentoCategoria =
    dadosCategorias.reduce(
      (total, item) =>
        total + item.faturamento,
      0
    );

  /* ============================================================
     ORIGEM DO DINHEIRO
  ============================================================ */

  const totalOrigemDinheiro =
    dadosOrigemDinheiro.reduce(
      (total, item) =>
        total + item.valor,
      0
    );

  /* ============================================================
     SALVAR METAS
  ============================================================ */

  const salvarMetas = () => {
    const novaMetaServicos =
      Math.max(
        1,
        Number(
          metaServicosInput.replace(
            ",",
            "."
          )
        ) || 1
      );

    const novaMetaFaturamento =
      Math.max(
        1,
        Number(
          metaFaturamentoInput.replace(
            ",",
            "."
          )
        ) || 1
      );

    const novasMetas: MetaPrestador = {
      servicos:
        Math.round(
          novaMetaServicos
        ),
      faturamento:
        novaMetaFaturamento,
    };

    if (
      periodoMetas === "mensal"
    ) {
      setMetasMensais(
        novasMetas
      );
    } else {
      setMetasAnuais(
        novasMetas
      );
    }

    setEditandoMetas(false);
  };

  /* ============================================================
     ABRIR EDIÇÃO DAS METAS
  ============================================================ */

  const abrirEdicaoMetas = () => {
    const metasParaEditar =
      periodoMetas === "mensal"
        ? metasMensais
        : metasAnuais;

    setMetaServicosInput(
      String(
        metasParaEditar.servicos
      )
    );

    setMetaFaturamentoInput(
      String(
        metasParaEditar.faturamento
      )
    );

    setEditandoMetas(true);
  };

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className="absolute inset-0 h-full overflow-y-auto bg-gradient-to-b from-blue-50 via-slate-50 to-white px-5 pb-24 pt-16">

      {/* ======================================================
          CABEÇALHO
      ====================================================== */}

      <div className="mb-6 flex items-center gap-3">

        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-blue-700 shadow-sm transition-transform active:scale-95"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="min-w-0">

          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-600">
            AurenService
          </p>

          <h2 className="text-2xl font-extrabold text-slate-900">
            Estatísticas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Acompanhe serviços, ganhos, metas e evolução na plataforma.
          </p>

        </div>

      </div>

      {/* ======================================================
          RESUMO
      ====================================================== */}

      <div className="mb-6 grid grid-cols-2 gap-3">

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 p-4 text-white shadow-lg">

          <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/10" />

          <p className="relative text-xs font-medium text-blue-100">
            Serviços concluídos
          </p>

          <p className="relative mt-2 text-3xl font-extrabold">
            {servicosEsteMes}
          </p>

          <p className="relative mt-1 text-[11px] text-blue-100">
            este mês
          </p>

        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-500 p-4 text-white shadow-lg">

          <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/10" />

          <p className="relative text-xs font-medium text-cyan-50">
            Ganhos líquidos
          </p>

          <p className="relative mt-2 break-words text-xl font-extrabold leading-tight">
            {formatarMoeda(ganhosEsteMes)}
          </p>

          <p className="relative mt-1 text-[11px] text-cyan-50">
            este mês
          </p>

        </div>

      </div>

      {/* ======================================================
          DESEMPENHO FINANCEIRO
      ====================================================== */}

      <div className="mb-5">

        <h3 className="mb-3 text-base font-extrabold text-slate-900">
          Desempenho financeiro
        </h3>

        <div className="flex gap-1 rounded-2xl bg-blue-100 p-1">

          <button
            type="button"
            onClick={() =>
              setPeriodo("mensal")
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodo === "mensal"
                ? "bg-white text-blue-700 shadow-md"
                : "text-blue-500"
            }`}
          >
            Visão mensal
          </button>

          <button
            type="button"
            onClick={() =>
              setPeriodo("anual")
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodo === "anual"
                ? "bg-white text-blue-700 shadow-md"
                : "text-blue-500"
            }`}
          >
            Comparação anual
          </button>

        </div>

      </div>

      {/* ======================================================
          VISÃO MENSAL
      ====================================================== */}

      {periodo === "mensal" && (
        <>

          <div className="mb-5 overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">

            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-5 text-white">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-lg font-extrabold">
                    {mesAtual?.mes ??
                      "Mês atual"}
                  </h3>

                  <p className="mt-1 text-xs text-blue-100">
                    Resumo do mês
                  </p>

                </div>

                <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">

                  <p className="text-[10px] font-bold text-blue-50">
                    Líquido
                  </p>

                  <p className="text-base font-extrabold">
                    {formatarMoeda(
                      ganhosEsteMes
                    )}
                  </p>

                </div>

              </div>

            </div>

            <div className="p-4">

              {[
                [
                  "Serviços concluídos",
                  `${mesAtual?.servicos ?? 0}`,
                  "",
                ],
                [
                  "Valor bruto dos serviços",
                  formatarMoeda(
                    faturamentoEsteMes
                  ),
                  "text-blue-600",
                ],
                [
                  "Comissão AurenService (7%)",
                  `- ${formatarMoeda(
                    comissaoEsteMes
                  )}`,
                  "text-orange-500",
                ],
                [
                  "Total líquido",
                  formatarMoeda(
                    ganhosEsteMes
                  ),
                  "text-green-600 text-base",
                ],
              ].map(
                ([
                  label,
                  valor,
                  classe,
                ]) => (
                  <div
                    key={label}
                    className="flex justify-between border-b border-slate-100 py-3 last:border-b-0"
                  >
                    <span className="text-xs text-slate-500">
                      {label}
                    </span>

                    <span
                      className={`text-xs font-bold text-slate-900 ${classe}`}
                    >
                      {valor}
                    </span>
                  </div>
                )
              )}

            </div>

          </div>

          <div className="mb-5 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm">

            <div className="mb-5 flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100">
                <TrendingUp
                  size={19}
                  className="text-blue-600"
                />
              </div>

              <div>

                <h3 className="text-base font-extrabold text-slate-900">
                  Evolução do faturamento bruto
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Valor total dos serviços antes da comissão.
                </p>

              </div>

            </div>

            <div className="flex h-48 items-end gap-2">

              {dadosMensais.map(
                (item) => {

                  const altura =
                    (item.bruto /
                      maiorValorGrafico) *
                    100;

                  return (
                    <div
                      key={item.mes}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >

                      <span className="text-[9px] font-bold text-blue-600">
                        R${" "}
                        {(
                          item.bruto /
                          1000
                        ).toFixed(1)}
                        k
                      </span>

                      <div
                        className="w-full max-w-[28px] rounded-t-xl bg-gradient-to-t from-blue-600 to-cyan-400 transition-all"
                        style={{
                          height: `${altura}%`,
                          minHeight: "8px",
                        }}
                      />

                      <span className="text-[10px] font-semibold text-slate-500">
                        {item.mes}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        </>
      )}

      {/* ======================================================
          VISÃO ANUAL
      ====================================================== */}

      {periodo === "anual" && (
        <>

          <div className="mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 p-5 text-white shadow-lg">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-semibold text-green-50">
                  Variação anual
                </p>

                <p className="mt-1 text-4xl font-extrabold">
                  {variacaoAnual >= 0
                    ? "+"
                    : ""}
                  {variacaoAnual.toFixed(
                    1
                  )}
                  %
                </p>

                <p className="mt-1 text-xs text-green-50">
                  Comparação de faturamento
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">

                <TrendingUp size={26} />

              </div>

            </div>

          </div>

          <div className="mb-5 rounded-3xl border border-indigo-100 bg-white p-4 shadow-sm">

            <h3 className="mb-4 text-base font-extrabold text-slate-900">
              Comparação anual
            </h3>

            <div className="space-y-4">

              {dadosAnuais.map(
                (item, index) => (
                  <div
                    key={item.ano}
                    className={`rounded-2xl p-4 ${
                      index ===
                      dadosAnuais.length - 1
                        ? "border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50"
                        : "bg-slate-50"
                    }`}
                  >

                    <div className="mb-3 flex items-center justify-between">

                      <span className="text-sm font-extrabold text-slate-900">
                        {item.ano}
                      </span>

                      <span className="text-sm font-extrabold text-blue-600">
                        {formatarMoeda(
                          item.bruto
                        )}
                      </span>

                    </div>

                    <div className="grid grid-cols-2 gap-3">

                      <div>

                        <p className="text-[10px] text-slate-500">
                          Serviços
                        </p>

                        <p className="text-sm font-bold text-slate-900">
                          {item.servicos}
                        </p>

                      </div>

                      <div>

                        <p className="text-[10px] text-slate-500">
                          Líquido
                        </p>

                        <p className="text-sm font-bold text-green-600">
                          {formatarMoeda(
                            item.liquido
                          )}
                        </p>

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>

          </div>

          <div className="mb-5 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm">

            <h3 className="text-base font-extrabold text-slate-900">
              Faturamento por ano
            </h3>

            <p className="mb-5 mt-1 text-sm text-slate-500">
              Comparação do valor bruto.
            </p>

            <div className="flex h-48 items-end justify-center gap-8">

              {dadosAnuais.map(
                (item, index) => {

                  const altura =
                    (item.bruto /
                      maiorValorAnual) *
                    100;

                  return (
                    <div
                      key={item.ano}
                      className="flex h-full flex-col items-center justify-end"
                    >

                      <span className="mb-2 text-xs font-bold text-blue-600">
                        {formatarMoeda(
                          item.bruto
                        )}
                      </span>

                      <div
                        className={`w-16 rounded-t-2xl ${
                          index === 0
                            ? "bg-gradient-to-t from-indigo-500 to-purple-400"
                            : "bg-gradient-to-t from-blue-600 to-cyan-400"
                        }`}
                        style={{
                          height: `${altura}%`,
                          minHeight: "20px",
                        }}
                      />

                      <span className="mt-2 text-xs font-extrabold text-slate-900">
                        {item.ano}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          </div>

          <div className="mb-5 rounded-3xl border border-green-100 bg-white p-4 shadow-sm">

            <h3 className="mb-4 text-base font-extrabold text-slate-900">
              Resumo de {anoAtual.ano}
            </h3>

            {[
              [
                "Serviços realizados",
                `${anoAtual.servicos}`,
                "",
              ],
              [
                "Faturamento bruto",
                formatarMoeda(
                  anoAtual.bruto
                ),
                "text-blue-600",
              ],
              [
                "Comissões AurenService",
                `- ${formatarMoeda(
                  anoAtual.bruto -
                    anoAtual.liquido
                )}`,
                "text-orange-500",
              ],
              [
                "Total líquido recebido",
                formatarMoeda(
                  anoAtual.liquido
                ),
                "text-green-600 text-base",
              ],
            ].map(
              ([
                label,
                valor,
                classe,
              ]) => (
                <div
                  key={label}
                  className="flex justify-between border-b border-slate-100 py-3 last:border-b-0"
                >

                  <span className="text-xs text-slate-500">
                    {label}
                  </span>

                  <span
                    className={`text-xs font-bold text-slate-900 ${classe}`}
                  >
                    {valor}
                  </span>

                </div>
              )
            )}

          </div>

        </>
      )}

      {/* ======================================================
          EVOLUÇÃO DOS SERVIÇOS
      ====================================================== */}

      <div className="mb-5 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100">

            <BriefcaseBusiness
              size={19}
              className="text-blue-600"
            />

          </div>

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Evolução dos serviços
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Quantidade de serviços por mês.
            </p>

          </div>

        </div>

        <div className="h-64 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={servicosPorMes}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 0,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
              />

              <Tooltip
                formatter={(valor) => [
                  `${Number(valor)} serviços`,
                  "Serviços",
                ]}
                labelFormatter={(label) =>
                  `Mês: ${String(label)}`
                }
              />

              <Line
                type="monotone"
                dataKey="servicos"
                stroke="#8b5cf6"
                strokeWidth={4}
                dot={{
                  r: 5,
                  fill: "#8b5cf6",
                }}
                activeDot={{
                  r: 7,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* ======================================================
          EVOLUÇÃO DO FATURAMENTO
      ====================================================== */}

      <div className="mb-5 rounded-3xl border border-cyan-100 bg-white p-4 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-100">

            <TrendingUp
              size={19}
              className="text-cyan-600"
            />

          </div>

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Evolução do faturamento
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Faturamento nos últimos meses.
            </p>

          </div>

        </div>

        <div className="h-64 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={dadosFaturamento}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 0,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
                tickFormatter={(valor) =>
                  `R$${(
                    Number(valor) /
                    1000
                  ).toFixed(1)}k`
                }
              />

              <Tooltip
                formatter={(valor) => [
                  formatarMoeda(
                    Number(valor)
                  ),
                  "Faturamento",
                ]}
                labelFormatter={(label) =>
                  `Mês: ${String(label)}`
                }
              />

              <Line
                type="monotone"
                dataKey="valor"
                stroke="#06b6d4"
                strokeWidth={4}
                dot={{
                  r: 5,
                  fill: "#06b6d4",
                }}
                activeDot={{
                  r: 7,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* ======================================================
          GANHOS LÍQUIDOS
      ====================================================== */}

      <div className="mb-5 rounded-3xl border border-green-100 bg-white p-4 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-100">

            <Wallet
              size={19}
              className="text-green-600"
            />

          </div>

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Ganhos líquidos
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Valor após o desconto da comissão do AurenService.
            </p>

          </div>

        </div>

        <div className="h-64 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={dadosMensais.map(
                (item) => ({
                  mes: item.mes,
                  valor: item.liquido,
                })
              )}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 0,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                }}
                tickFormatter={(valor) =>
                  `R$${(
                    Number(valor) /
                    1000
                  ).toFixed(1)}k`
                }
              />

              <Tooltip
                formatter={(valor) => [
                  formatarMoeda(
                    Number(valor)
                  ),
                  "Ganhos líquidos",
                ]}
                labelFormatter={(label) =>
                  `Mês: ${String(label)}`
                }
              />

              <Line
                type="monotone"
                dataKey="valor"
                stroke="#16a34a"
                strokeWidth={4}
                dot={{
                  r: 5,
                  fill: "#16a34a",
                }}
                activeDot={{
                  r: 7,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* ======================================================
          SERVIÇOS POR CATEGORIA
      ====================================================== */}

      <div className="mb-5 rounded-3xl border border-purple-100 bg-white p-4 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-100">

            <BarChart3
              size={19}
              className="text-purple-600"
            />

          </div>

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Serviços por categoria
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Veja quais categorias você mais atende.
            </p>

          </div>

        </div>

        <div className="mb-5 grid grid-cols-2 gap-3">

          <div className="rounded-2xl bg-purple-50 p-3">

            <p className="text-[10px] text-slate-500">
              Serviços
            </p>

            <p className="mt-1 text-xl font-extrabold text-purple-600">
              {totalServicosCategoria}
            </p>

          </div>

          <div className="rounded-2xl bg-blue-50 p-3">

            <p className="text-[10px] text-slate-500">
              Faturamento
            </p>

            <p className="mt-1 text-lg font-extrabold text-blue-600">
              {formatarMoeda(
                totalFaturamentoCategoria
              )}
            </p>

          </div>

        </div>

        <div className="h-72 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart
              data={dadosCategorias}
              layout="vertical"
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis
                type="number"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                }}
              />

              <YAxis
                type="category"
                dataKey="categoria"
                width={80}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                }}
              />

              <Tooltip
                formatter={(valor) => [
                  `${Number(valor)} serviços`,
                  "Quantidade",
                ]}
              />

              <Bar
                dataKey="quantidade"
                fill="#8b5cf6"
                radius={[
                  0,
                  8,
                  8,
                  0,
                ]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        <div className="mt-4 space-y-3">

          {dadosCategorias.map(
            (item, index) => {

              const percentual =
                totalServicosCategoria >
                0
                  ? (item.quantidade /
                      totalServicosCategoria) *
                    100
                  : 0;

              return (
                <div
                  key={item.categoria}
                  className="rounded-2xl bg-slate-50 p-3"
                >

                  <div className="flex items-center justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-2">

                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            coresGrafico[
                              index %
                                coresGrafico.length
                            ],
                        }}
                      />

                      <span className="truncate text-sm font-semibold text-slate-700">
                        {item.categoria}
                      </span>

                    </div>

                    <span className="shrink-0 text-xs font-bold text-purple-600">
                      {item.quantidade} serviços
                    </span>

                  </div>

                  <div className="mt-2 flex items-center justify-between">

                    <span className="text-xs text-slate-400">
                      {percentual.toFixed(0)}%
                      dos serviços
                    </span>

                    <span className="text-xs font-bold text-slate-700">
                      {formatarMoeda(
                        item.faturamento
                      )}
                    </span>

                  </div>

                </div>
              );
            }
          )}

        </div>

      </div>

      {/* ======================================================
          ORIGEM DO DINHEIRO
      ====================================================== */}

      <div className="mb-5 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100">

            <Wallet
              size={19}
              className="text-orange-500"
            />

          </div>

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Composição dos valores
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Entenda como os valores estão distribuídos.
            </p>

          </div>

        </div>

        <div className="mb-5 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 p-4">

          <p className="text-xs font-medium text-slate-500">
            Total movimentado
          </p>

          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {formatarMoeda(
              totalOrigemDinheiro
            )}
          </p>

        </div>

        <div className="h-64 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <PieChart>

              <Pie
                data={dadosOrigemDinheiro}
                dataKey="valor"
                nameKey="origem"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
              >

                {dadosOrigemDinheiro.map(
                  (_, index) => (
                    <Cell
                      key={`origem-${index}`}
                      fill={
                        coresGrafico[
                          index %
                            coresGrafico.length
                        ]
                      }
                    />
                  )
                )}

              </Pie>

              <Tooltip
                formatter={(valor) => [
                  formatarMoeda(
                    Number(valor)
                  ),
                  "Valor",
                ]}
              />

            </PieChart>

          </ResponsiveContainer>

        </div>

        <div className="mt-3 space-y-3">

          {dadosOrigemDinheiro.map(
            (item, index) => {

              const percentual =
                totalOrigemDinheiro > 0
                  ? (item.valor /
                      totalOrigemDinheiro) *
                    100
                  : 0;

              return (
                <div
                  key={item.origem}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"
                >

                  <div className="flex items-center gap-2">

                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          coresGrafico[
                            index %
                              coresGrafico.length
                          ],
                      }}
                    />

                    <span className="text-sm text-slate-600">
                      {item.origem}
                    </span>

                  </div>

                  <div className="flex items-center gap-3">

                    <span className="text-xs text-slate-500">
                      {formatarMoeda(
                        item.valor
                      )}
                    </span>

                    <span className="text-xs font-bold text-slate-900">
                      {percentual.toFixed(0)}%
                    </span>

                  </div>

                </div>
              );
            }
          )}

        </div>

      </div>

      {/* ======================================================
          SEU DESEMPENHO
      ====================================================== */}

      <div className="mb-5">

        <div className="mb-3">

          <h3 className="text-base font-extrabold text-slate-900">
            Seu desempenho
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Veja os principais indicadores da sua atuação.
          </p>

        </div>

        {/* FILTRO */}

        <div className="mb-4 flex gap-1 rounded-2xl bg-cyan-100 p-1">

          <button
            type="button"
            onClick={() =>
              setPeriodoDesempenho(
                "mensal"
              )
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodoDesempenho ===
              "mensal"
                ? "bg-white text-cyan-700 shadow-md"
                : "text-cyan-500"
            }`}
          >
            Desempenho mensal
          </button>

          <button
            type="button"
            onClick={() =>
              setPeriodoDesempenho(
                "anual"
              )
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodoDesempenho ===
              "anual"
                ? "bg-white text-cyan-700 shadow-md"
                : "text-cyan-500"
            }`}
          >
            Desempenho anual
          </button>

        </div>

        <div className="mb-4 rounded-2xl bg-cyan-50 px-4 py-3">

          <p className="text-xs font-bold text-cyan-700">
            {periodoDesempenho ===
            "mensal"
              ? "Desempenho deste mês"
              : "Desempenho deste ano"}
          </p>

          <p className="mt-1 text-[11px] text-cyan-500">
            {periodoDesempenho ===
            "mensal"
              ? "Indicadores considerando o mês atual."
              : "Indicadores acumulados durante o ano."}
          </p>

        </div>

        <div className="grid grid-cols-2 gap-3">

          {/* AVALIAÇÃO */}

          <div className="rounded-3xl border border-yellow-100 bg-gradient-to-br from-white to-yellow-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yellow-100">

                <Star
                  size={18}
                  className="text-yellow-500"
                />

              </div>

              <span className="text-xs text-slate-500">
                Avaliação média
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.avaliacao
                .toFixed(1)
                .replace(".", ",")}
            </p>

            <p className="mt-1 text-xs text-yellow-600">
              de 5,0
            </p>

          </div>

          {/* CONCLUSÃO */}

          <div className="rounded-3xl border border-green-100 bg-gradient-to-br from-white to-green-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-100">

                <CheckCircle2
                  size={18}
                  className="text-green-600"
                />

              </div>

              <span className="text-xs text-slate-500">
                Taxa de conclusão
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.conclusao}%
            </p>

            <p className="mt-1 text-xs font-semibold text-green-600">
              {desempenhoAtual.conclusao >=
              95
                ? "Excelente"
                : desempenhoAtual.conclusao >=
                    90
                  ? "Muito bom"
                  : "Bom"}
            </p>

          </div>

          {/* CANCELAMENTOS */}

          <div className="rounded-3xl border border-red-100 bg-gradient-to-br from-white to-red-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100">

                <XCircle
                  size={18}
                  className="text-red-500"
                />

              </div>

              <span className="text-xs text-slate-500">
                Cancelamentos
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.cancelamentos}%
            </p>

            <p className="mt-1 text-xs font-semibold text-green-600">
              {desempenhoAtual.cancelamentos <=
              5
                ? "Baixo"
                : desempenhoAtual.cancelamentos <=
                    8
                  ? "Moderado"
                  : "Alto"}
            </p>

          </div>

          {/* PRAZO */}

          <div className="rounded-3xl border border-cyan-100 bg-gradient-to-br from-white to-cyan-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-100">

                <Clock3
                  size={18}
                  className="text-cyan-600"
                />

              </div>

              <span className="text-xs text-slate-500">
                Serviços no prazo
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.prazo}%
            </p>

            <p className="mt-1 text-xs font-semibold text-cyan-600">
              {desempenhoAtual.prazo >=
              95
                ? "Excelente"
                : desempenhoAtual.prazo >=
                    90
                  ? "Muito bom"
                  : "Bom"}
            </p>

          </div>

          {/* CLIENTES */}

          <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-white to-indigo-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100">

                <Users
                  size={18}
                  className="text-indigo-600"
                />

              </div>

              <span className="text-xs text-slate-500">
                Clientes atendidos
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.clientes}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {periodoDesempenho ===
              "mensal"
                ? "neste mês"
                : "neste ano"}
            </p>

          </div>

          {/* SERVIÇOS */}

          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100">

                <BriefcaseBusiness
                  size={18}
                  className="text-blue-600"
                />

              </div>

              <span className="text-xs text-slate-500">
                Serviços concluídos
              </span>

            </div>

            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {desempenhoAtual.servicos}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {periodoDesempenho ===
              "mensal"
                ? "neste mês"
                : "neste ano"}
            </p>

          </div>

        </div>

      </div>

      {/* ======================================================
          MINHAS METAS
      ====================================================== */}

      <div className="mb-5">

        <div className="mb-3 flex items-start justify-between gap-3">

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Minhas metas
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Defina objetivos e acompanhe seu progresso.
            </p>

          </div>

          <button
            type="button"
            onClick={abrirEdicaoMetas}
            className="flex h-11 shrink-0 items-center gap-2 rounded-2xl bg-purple-100 px-3 text-xs font-bold text-purple-700 transition-transform active:scale-95"
          >
            <Pencil size={16} />
            Editar
          </button>

        </div>

        {/* FILTRO DAS METAS */}

        <div className="mb-4 flex gap-1 rounded-2xl bg-purple-100 p-1">

          <button
            type="button"
            onClick={() =>
              setPeriodoMetas("mensal")
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodoMetas === "mensal"
                ? "bg-white text-purple-700 shadow-md"
                : "text-purple-500"
            }`}
          >
            Meta por mês
          </button>

          <button
            type="button"
            onClick={() =>
              setPeriodoMetas("anual")
            }
            className={`flex-1 rounded-xl py-3 text-xs font-bold transition ${
              periodoMetas === "anual"
                ? "bg-white text-purple-700 shadow-md"
                : "text-purple-500"
            }`}
          >
            Meta por ano
          </button>

        </div>

        <div className="mb-4 rounded-2xl bg-purple-50 px-4 py-3">

          <p className="text-xs font-bold text-purple-700">
            {periodoMetas === "mensal"
              ? "Metas deste mês"
              : "Metas deste ano"}
          </p>

          <p className="mt-1 text-[11px] text-purple-500">
            {periodoMetas === "mensal"
              ? "Seu progresso considerando o mês atual."
              : "Seu progresso acumulado durante o ano."}
          </p>

        </div>

        <div className="space-y-3">

          {/* META SERVIÇOS */}

          <div className="rounded-3xl border border-blue-100 bg-white p-4 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>

                <p className="text-sm font-bold text-slate-900">
                  Serviços realizados
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Meta{" "}
                  {periodoMetas === "mensal"
                    ? "mensal"
                    : "anual"}
                  :{" "}
                  {metasAtuais.servicos}{" "}
                  serviços
                </p>

              </div>

              <p className="shrink-0 text-sm font-extrabold text-blue-600">
                {servicosMetaAtual}/
                {metasAtuais.servicos}
              </p>

            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-blue-100">

              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all"
                style={{
                  width: `${progressoServicos}%`,
                }}
              />

            </div>

            <p className="mt-2 text-xs text-slate-400">

              {servicosMetaAtual >=
              metasAtuais.servicos
                ? "Meta atingida! Excelente trabalho."
                : `${
                    metasAtuais.servicos -
                    servicosMetaAtual
                  } serviços restantes para atingir sua meta.`}

            </p>

          </div>

          {/* META FATURAMENTO */}

          <div className="rounded-3xl border border-green-100 bg-white p-4 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>

                <p className="text-sm font-bold text-slate-900">
                  Faturamento
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Meta{" "}
                  {periodoMetas === "mensal"
                    ? "mensal"
                    : "anual"}
                  :{" "}
                  {formatarMoeda(
                    metasAtuais.faturamento
                  )}
                </p>

              </div>

              <p className="shrink-0 text-sm font-extrabold text-green-600">
                {formatarMoeda(
                  faturamentoMetaAtual
                )}
              </p>

            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-green-100">

              <div
                className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all"
                style={{
                  width: `${progressoFaturamento}%`,
                }}
              />

            </div>

            <p className="mt-2 text-xs text-slate-400">

              {faturamentoMetaAtual >=
              metasAtuais.faturamento
                ? "Meta atingida! Excelente trabalho."
                : `Faltam ${formatarMoeda(
                    metasAtuais.faturamento -
                      faturamentoMetaAtual
                  )} para atingir sua meta.`}

            </p>

          </div>

        </div>

      </div>

      {/* ======================================================
          RANKING
      ====================================================== */}

      <div className="mb-5">

        <div className="mb-3 flex items-center justify-between">

          <div>

            <h3 className="text-base font-extrabold text-slate-900">
              Seu ranking
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Sua posição entre os profissionais.
            </p>

          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-100">

            <Trophy
              size={20}
              className="text-yellow-500"
            />

          </div>

        </div>

        <div className="overflow-hidden rounded-3xl border border-yellow-100 bg-white shadow-sm">

          <div className="bg-gradient-to-br from-yellow-400 via-orange-400 to-amber-500 p-5 text-white">

            <div className="flex items-center gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20">

                <Trophy size={27} />

              </div>

              <div className="min-w-0 flex-1">

                <p className="text-xs text-yellow-50">
                  Sua posição atual
                </p>

                <p className="mt-1 text-3xl font-extrabold">
                  #7
                </p>

                <p className="mt-1 text-xs text-yellow-50">
                  Entre os melhores profissionais.
                </p>

              </div>

              <TrendingUp size={22} />

            </div>

          </div>

          <div className="p-4">

            <div className="space-y-3">

              <div className="flex items-center gap-3 rounded-2xl bg-yellow-50 p-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-100">

                  <Trophy
                    size={18}
                    className="text-yellow-500"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-bold text-slate-900">
                    1º lugar
                  </p>

                  <p className="text-xs text-slate-500">
                    Profissional destaque
                  </p>

                </div>

                <span className="text-sm font-extrabold text-yellow-600">
                  98%
                </span>

              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">

                  <Medal
                    size={18}
                    className="text-slate-500"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-bold text-slate-900">
                    2º lugar
                  </p>

                  <p className="text-xs text-slate-500">
                    Profissional destaque
                  </p>

                </div>

                <span className="text-sm font-extrabold text-slate-600">
                  96%
                </span>

              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-orange-50 p-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100">

                  <Medal
                    size={18}
                    className="text-orange-500"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-bold text-slate-900">
                    3º lugar
                  </p>

                  <p className="text-xs text-slate-500">
                    Profissional destaque
                  </p>

                </div>

                <span className="text-sm font-extrabold text-orange-600">
                  95%
                </span>

              </div>

            </div>

            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-blue-50 px-4 py-3">

              <BarChart3
                size={17}
                className="shrink-0 text-blue-600"
              />

              <p className="text-xs leading-relaxed text-blue-700">
                O ranking considera avaliação e quantidade de serviços realizados.
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          MODAL — EDITAR METAS
      ====================================================== */}

      {editandoMetas && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 text-white">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">

                  <Target size={21} />

                </div>

                <div>

                  <h3 className="text-lg font-extrabold">
                    Editar minhas metas
                  </h3>

                  <p className="mt-1 text-xs text-blue-100">
                    Defina suas metas{" "}
                    {periodoMetas === "mensal"
                      ? "mensais"
                      : "anuais"}.
                  </p>

                </div>

              </div>

            </div>

            <div className="space-y-4 p-5">

              {/* META SERVIÇOS */}

              <div>

                <label
                  htmlFor="meta-servicos"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  Meta de serviços
                </label>

                <div className="relative">

                  <input
                    id="meta-servicos"
                    type="text"
                    inputMode="numeric"
                    value={
                      metaServicosInput
                    }
                    onChange={(event) =>
                      setMetaServicosInput(
                        event.target.value.replace(/\D/g, "")
                      )
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-20 text-sm font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    placeholder="Ex.: 30"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    serviços
                  </span>

                </div>

              </div>

              {/* META FATURAMENTO */}

              <div>

                <label
                  htmlFor="meta-faturamento"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  Meta de faturamento
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    R$
                  </span>

                  <input
                    id="meta-faturamento"
                    type="text"
                    inputMode="decimal"
                    value={
                      metaFaturamentoInput
                    }
                    onChange={(event) =>
                      setMetaFaturamentoInput(
                        event.target.value.replace(/[^0-9.,]/g, "")
                      )
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pl-11 text-sm font-bold text-slate-900 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                    placeholder="Ex.: 10000"
                  />

                </div>

              </div>

              {/* BOTÕES */}

              <div className="grid grid-cols-2 gap-3 pt-2">

                <button
                  type="button"
                  onClick={() =>
                    setEditandoMetas(false)
                  }
                  className="rounded-2xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition active:scale-95"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={
                    salvarMetas
                  }
                  className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md transition active:scale-95"
                >
                  Salvar metas
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================
          RODAPÉ
      ====================================================== */}

      <div className="pb-4 text-center">

        <p className="text-[10px] leading-relaxed text-slate-400">
          Os dados exibidos nesta tela representam o desempenho do prestador dentro do AurenService.
        </p>

      </div>

    </div>
  );
}

export default EstatisticasPrestador;
