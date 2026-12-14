/* =========================================================
   GANHOS DO PRESTADOR
   ========================================================= */

import { useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, DollarSign, Percent, Wallet } from "lucide-react";

type WithdrawalRequest = {
  amountInCents: number;
};

type WithdrawalDestination = {
  bank: string;
  accountEnding: string;
  accountType: "corrente" | "poupanca";
};

type ProviderEarningsScreenProps = {
  onBack: () => void;
  receivingAccount: WithdrawalDestination | null;
  onOpenReceivingMethods: () => void;
  demoWithdrawnCents: number;
  onDemoWithdrawal: (amountInCents: number) => void;
  /** Saldo real liberado pelo backend, em centavos; sem ele a tela usa o exemplo. */
  availableBalanceCents?: number;
  /** O servidor deve associar o saque à conta cadastrada do prestador autenticado. */
  onRequestWithdrawal?: (request: WithdrawalRequest) => Promise<void> | void;
};

type StatusPagamento =
  | "recebido"
  | "a_receber"
  | "atrasado";

type ServicoPago = {
  id: number;
  service: string;
  client: string;
  date: string;
  gross: number;
  paymentMethod: "pix";
  status: "concluido";
};

type Parcelamento = {
  id: number;
  service: string;
  client: string; 
  valorBruto: number;
  quantidadeParcelas: number;
  parcelasPagas: number;
  valorParcelaBruta: number;
  datasRecebimento: string[];
  status: StatusPagamento[];
};

/* =========================================================
   COMPONENTE
   ========================================================= */

function ProviderEarningsScreen({
  onBack,
  receivingAccount,
  onOpenReceivingMethods,
  demoWithdrawnCents,
  onDemoWithdrawal,
  availableBalanceCents,
  onRequestWithdrawal,
}: ProviderEarningsScreenProps) {
  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false);
  const [withdrawalSubmitted, setWithdrawalSubmitted] = useState(false);
  const [withdrawalMessage, setWithdrawalMessage] = useState("");
  /* =======================================================
     CONFIGURAÇÃO
     ======================================================= */

  const TAXA_COMISSAO = 0.07;

  /* =======================================================
     FORMATAR MOEDA
     ======================================================= */

  const formatarValor = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  /* =======================================================
     FORMATAR DATA
     ======================================================= */

  const formatarData = (data: string) => {
    const [dia, mes, ano] = data.split("/");

    if (!dia || !mes || !ano) {
      return data;
    }

    return `${dia}/${mes}/${ano}`;
  };

  /* =======================================================
     COMISSÃO
     ======================================================= */

  const calcularComissao = (valorBruto: number) => {
    return Number((valorBruto * TAXA_COMISSAO).toFixed(2));
  };

  /* =======================================================
     VALOR LÍQUIDO
     ======================================================= */

  const calcularLiquido = (valorBruto: number) => {
    return Number(
      (
        valorBruto -
        calcularComissao(valorBruto)
      ).toFixed(2)
    );
  };

  /* =======================================================
     SERVIÇOS PAGOS / CONCLUÍDOS
     =======================================================

     Mock temporário.
     Depois substituir pelos dados reais do backend.
  ======================================================= */

  const servicos: ServicoPago[] = [
    {
      id: 1,
      service: "Instalação elétrica",
      client: "João Silva",
      date: "26/08/2026",
      gross: 200,
      paymentMethod: "pix",
      status: "concluido",
    },
    {
      id: 2,
      service: "Manutenção de freezer",
      client: "Restaurante Silva",
      date: "26/08/2026",
      gross: 277.78,
      paymentMethod: "pix",
      status: "concluido",
    },
    {
      id: 3,
      service: "Instalação de tomada",
      client: "Maria Oliveira",
      date: "24/08/2026",
      gross: 150,
      paymentMethod: "pix",
      status: "concluido",
    },
    {
      id: 4,
      service: "Reparo elétrico",
      client: "Carlos Santos",
      date: "21/08/2026",
      gross: 320,
      paymentMethod: "pix",
      status: "concluido",
    },
  ];

  /* =======================================================
     PARCELAMENTOS
     =======================================================

     Cada parcela já possui sua própria data de recebimento.

     A comissão continua sendo descontada somente
     do valor do serviço do prestador.
  ======================================================= */

  const parcelamentos: Parcelamento[] = [
    {
      id: 1,
      service: "Instalação elétrica completa",
      client: "Empresa Alfa",
      valorBruto: 1200,
      quantidadeParcelas: 4,
      parcelasPagas: 2,
      valorParcelaBruta: 300,
      datasRecebimento: [
        "10/08/2026",
        "10/09/2026",
        "10/10/2026",
        "10/11/2026",
      ],
      status: [
        "recebido",
        "recebido",
        "a_receber",
        "a_receber",
      ],
    },
    {
      id: 2,
      service: "Manutenção de equipamentos",
      client: "Restaurante Silva",
      valorBruto: 900,
      quantidadeParcelas: 3,
      parcelasPagas: 1,
      valorParcelaBruta: 300,
      datasRecebimento: [
        "15/08/2026",
        "15/09/2026",
        "15/10/2026",
      ],
      status: [
        "recebido",
        "a_receber",
        "a_receber",
      ],
    },
    {
      id: 3,
      service: "Reforma elétrica",
      client: "Carlos Santos",
      valorBruto: 1600,
      quantidadeParcelas: 4,
      parcelasPagas: 0,
      valorParcelaBruta: 400,
      datasRecebimento: [
        "05/09/2026",
        "05/10/2026",
        "05/11/2026",
        "05/12/2026",
      ],
      status: [
        "a_receber",
        "a_receber",
        "a_receber",
        "a_receber",
      ],
    },
  ];

  /* =======================================================
     SERVIÇOS CONCLUÍDOS
  ======================================================= */

  const servicosConcluidos = servicos.filter(
    (service) => service.status === "concluido"
  );

  /* =======================================================
     TOTALIZADORES DOS SERVIÇOS PAGOS
  ======================================================= */

  const totalBruto = servicosConcluidos.reduce(
    (total, service) => total + service.gross,
    0
  );

  const totalComissao = servicosConcluidos.reduce(
    (total, service) =>
      total + calcularComissao(service.gross),
    0
  );

  const totalLiquido = servicosConcluidos.reduce(
    (total, service) =>
      total + calcularLiquido(service.gross),
    0
  );

  const quantidadeServicos = servicosConcluidos.length;

  /* =======================================================
     PARCELAS
  ======================================================= */

  const totalParceladoBruto = parcelamentos.reduce(
    (total, item) => total + item.valorBruto,
    0
  );

  const totalParceladoLiquido = parcelamentos.reduce(
    (total, item) =>
      total + calcularLiquido(item.valorBruto),
    0
  );

  // Cada parcela entra no saldo somente após constar como recebida.
  // Calculamos em centavos para não acumular erros de ponto flutuante.
  const parcelasRecebidasLiquidoCentavos = parcelamentos.reduce(
    (total, item) =>
      total + item.status.reduce(
        (subtotal, status) =>
          subtotal +
          (status === "recebido"
            ? Math.round(calcularLiquido(item.valorParcelaBruta) * 100)
            : 0),
        0
      ),
    0
  );
  const totalRecebidoParcelamentos =
    parcelasRecebidasLiquidoCentavos / 100;

  const pixRecebidosLiquidoCentavos = servicosConcluidos
    .filter((service) => service.paymentMethod === "pix")
    .reduce(
      (total, service) =>
        total + Math.round(calcularLiquido(service.gross) * 100),
      0
    );

  // No exemplo, Pix e parcelas recebidas já estão liberados.
  // Na produção, o backend informa o saldo realmente liberado
  // após retenções, saques anteriores e confirmações de pagamento.
  const demoBalanceCents =
    pixRecebidosLiquidoCentavos + parcelasRecebidasLiquidoCentavos;
  const usingDemoBalance = availableBalanceCents === undefined;
  const balanceCents = usingDemoBalance
    ? Math.max(0, demoBalanceCents - demoWithdrawnCents)
    : availableBalanceCents !== undefined &&
      Number.isSafeInteger(availableBalanceCents) &&
      availableBalanceCents > 0
      ? availableBalanceCents
      : 0;
  const normalizedAmount = withdrawalAmount.trim().replace(",", ".");
  const amountCents = /^\d+(?:\.\d{1,2})?$/.test(normalizedAmount)
    ? Math.round(Number(normalizedAmount) * 100)
    : 0;
  const validWithdrawal =
    Number.isSafeInteger(amountCents) &&
    amountCents > 0 &&
    amountCents <= balanceCents &&
    Boolean(receivingAccount);

  const requestWithdrawal = async () => {
    if (!validWithdrawal || !receivingAccount || submittingWithdrawal || withdrawalSubmitted) {
      return;
    }

    setSubmittingWithdrawal(true);
    setWithdrawalMessage("");
    try {
      if (usingDemoBalance) {
        onDemoWithdrawal(amountCents);
        setWithdrawalMessage(
          `Saque simulado para ${receivingAccount.bank} (conta final ${receivingAccount.accountEnding}). Nenhum dinheiro foi transferido.`
        );
      } else {
        if (!onRequestWithdrawal) {
          return;
        }
        await onRequestWithdrawal({
          amountInCents: amountCents,
        });
        setWithdrawalSubmitted(true);
        setWithdrawalMessage(
          `Solicitação de saque para ${receivingAccount.bank} enviada. Acompanhe a confirmação.`
        );
      }
      setShowWithdrawalForm(false);
      setWithdrawalAmount("");
    } catch {
      setWithdrawalMessage(
        "Não foi possível solicitar o saque. Confira os dados e tente novamente."
      );
    } finally {
      setSubmittingWithdrawal(false);
    }
  };

  const totalAReceberParcelamentos = Number(
    (
      totalParceladoLiquido -
      totalRecebidoParcelamentos
    ).toFixed(2)
  );

  const quantidadeParcelasPendentes =
    parcelamentos.reduce(
      (total, item) =>
        total +
        (item.quantidadeParcelas -
          item.parcelasPagas),
      0
    );

  /* =======================================================
     PRÓXIMOS RECEBIMENTOS
  ======================================================= */

  const proximosRecebimentos = parcelamentos.flatMap(
    (item) => {
      const parcelaLiquida = calcularLiquido(
        item.valorParcelaBruta
      );

      return item.datasRecebimento
        .map((data, index) => ({
          id: `${item.id}-${index}`,
          date: data,
          service: item.service,
          client: item.client,
          parcelaAtual: index + 1,
          totalParcelas: item.quantidadeParcelas,
          valor: parcelaLiquida,
          status: item.status[index],
        }))
        .filter(
          (parcela) =>
            parcela.status === "a_receber" ||
            parcela.status === "atrasado"
        );
    }
  );

  const recebimentosOrdenados =
    [...proximosRecebimentos].sort(
      (a, b) => {
        const [diaA, mesA, anoA] =
          a.date.split("/").map(Number);

        const [diaB, mesB, anoB] =
          b.date.split("/").map(Number);

        return (
          new Date(
            anoA,
            mesA - 1,
            diaA
          ).getTime() -
          new Date(
            anoB,
            mesB - 1,
            diaB
          ).getTime()
        );
      }
    );

  const proximoRecebimento =
    recebimentosOrdenados[0];

  /* =======================================================
     STATUS DA PARCELA
  ======================================================= */

  const renderStatusParcela = (
    status: StatusPagamento
  ) => {
    if (status === "recebido") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-100 dark:bg-green-950/30 px-2 py-1 rounded-full">
          <CheckCircle2 size={11} />
          Recebido
        </span>
      );
    }

    if (status === "atrasado") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 dark:bg-red-950/30 px-2 py-1 rounded-full">
          <Clock3 size={11} />
          Atrasado
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-100 dark:bg-blue-950/30 px-2 py-1 rounded-full">
        <Clock3 size={11} />
        A receber
      </span>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">

      {/* ===================================================
          CABEÇALHO
      =================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-4 flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition"
        >
          <ArrowLeft
            size={18}
            className="text-foreground"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0">
          <h1
            className="text-lg font-extrabold text-foreground"
            style={{
              fontFamily:
                "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Ganhos e comissões
          </h1>

          <p className="text-xs text-muted-foreground mt-0.5">
            Acompanhe seus recebimentos e valores
          </p>
        </div>

      </div>

      {/* ===================================================
          CONTEÚDO
      =================================================== */}

      <div className="px-4 pb-10 space-y-5">

        {/* =================================================
            RESUMO PRINCIPAL
        ================================================= */}

        <div className="rounded-3xl p-5 bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg">

          <div className="flex items-start justify-between gap-3">

            <div>
              <p className="text-blue-100 text-xs font-semibold">
                Ganhos líquidos em agosto
              </p>

              <p className="text-3xl font-black mt-1">
                {formatarValor(totalLiquido)}
              </p>

              <p className="text-[10px] text-blue-100 mt-1">
                Valor líquido após comissão
              </p>
            </div>

            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <Wallet
                size={20}
                aria-hidden="true"
              />
            </div>

          </div>

          <div className="grid grid-cols-3 gap-2 mt-5">

            <div className="rounded-2xl bg-white/10 p-3">
              <p className="text-[9px] text-blue-100">
                Bruto
              </p>

              <p className="text-sm font-extrabold mt-1">
                {formatarValor(totalBruto)}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-3">
              <p className="text-[9px] text-blue-100">
                Comissão
              </p>

              <p className="text-sm font-extrabold mt-1">
                {formatarValor(totalComissao)}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-3">
              <p className="text-[9px] text-blue-100">
                Serviços
              </p>

              <p className="text-sm font-extrabold mt-1">
                {quantidadeServicos}
              </p>
            </div>

          </div>

        </div>

        {/* =================================================
            SAQUE DO SALDO LIBERADO
        ================================================= */}

        <section className="bg-card border border-border rounded-3xl p-5" aria-labelledby="withdrawal-title">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-950/30 flex items-center justify-center flex-shrink-0">
              <Wallet size={19} className="text-green-700 dark:text-green-400" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="withdrawal-title" className="text-sm font-extrabold text-foreground">
                Saldo disponível para saque
              </h2>
              <p className="text-2xl font-black text-green-700 dark:text-green-400 mt-1">
                {formatarValor(balanceCents / 100)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                Pix recebidos e parcelas pagas, já com os 7% de comissão descontados.
                Parcelas futuras não entram neste saldo.
              </p>
            </div>
          </div>

          {usingDemoBalance && (
            <div className="mt-4 space-y-2 rounded-2xl bg-muted/50 p-3 text-xs">
              <div className="flex justify-between gap-3 text-muted-foreground">
                <span>Pix recebidos (líquido)</span>
                <strong className="text-foreground">
                  {formatarValor(pixRecebidosLiquidoCentavos / 100)}
                </strong>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <span>Parcelas pagas (líquido)</span>
                <strong className="text-foreground">
                  {formatarValor(parcelasRecebidasLiquidoCentavos / 100)}
                </strong>
              </div>
              {demoWithdrawnCents > 0 && (
                <div className="flex justify-between gap-3 border-t border-border pt-2 text-muted-foreground">
                  <span>Saques simulados</span>
                  <strong className="text-foreground">
                    - {formatarValor(demoWithdrawnCents / 100)}
                  </strong>
                </div>
              )}
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                Exemplo demonstrativo: nenhum pagamento ou saque real é feito nesta tela.
              </p>
            </div>
          )}

          {receivingAccount ? (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border p-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-muted-foreground">Conta de destino</p>
                <p className="mt-1 truncate text-xs font-bold text-foreground">
                  {receivingAccount.bank} · Conta ••••{receivingAccount.accountEnding}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {receivingAccount.accountType === "corrente" ? "Conta corrente" : "Poupança"}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenReceivingMethods}
                className="shrink-0 text-xs font-bold text-primary"
              >
                Alterar
              </button>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-blue-50 p-3 text-xs text-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
              Cadastre sua conta em Formas de recebimento para sacar o saldo.
            </p>
          )}

          {withdrawalMessage && (
            <p role="status" className="text-xs text-foreground mt-4 rounded-xl bg-muted p-3">
              {withdrawalMessage}
            </p>
          )}

          {!showWithdrawalForm ? (
            <>
              <button
                type="button"
                disabled={Boolean(receivingAccount) && (balanceCents === 0 || withdrawalSubmitted)}
                onClick={() => {
                  if (!receivingAccount) {
                    onOpenReceivingMethods();
                    return;
                  }
                  setWithdrawalMessage("");
                  setWithdrawalAmount((balanceCents / 100).toFixed(2).replace(".", ","));
                  setShowWithdrawalForm(true);
                }}
                className="w-full mt-4 py-3.5 rounded-2xl bg-primary text-primary-foreground text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition"
              >
                {!receivingAccount
                  ? "Cadastrar conta bancária"
                  : usingDemoBalance
                    ? "Simular saque"
                    : "Solicitar saque"}
              </button>
              {balanceCents === 0 && receivingAccount && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Quando houver saldo liberado, você poderá solicitar o saque aqui.
                </p>
              )}
              {withdrawalSubmitted && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Aguarde a atualização do saldo antes de solicitar outro saque.
                </p>
              )}
            </>
          ) : (
            <div className="mt-5 pt-4 border-t border-border space-y-4">
              <div>
                <label htmlFor="withdrawal-amount" className="block text-xs font-bold text-foreground mb-1.5">
                  Valor do saque (R$)
                </label>
                <input
                  id="withdrawal-amount"
                  type="text"
                  inputMode="decimal"
                  value={withdrawalAmount}
                  onChange={(event) => setWithdrawalAmount(event.target.value)}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {withdrawalAmount.trim() !== "" && (amountCents === 0 || amountCents > balanceCents) && (
                  <p className="text-xs text-red-600 mt-1">
                    Informe um valor maior que zero e até {formatarValor(balanceCents / 100)}.
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-muted/60 p-3 flex justify-between gap-3 text-xs">
                <span className="text-muted-foreground">Valor solicitado</span>
                <strong className="text-foreground">{formatarValor(amountCents / 100)}</strong>
              </div>

              <p className="text-xs text-muted-foreground">
                Destino: <strong className="text-foreground">
                  {receivingAccount?.bank} · Conta ••••{receivingAccount?.accountEnding}
                </strong>
              </p>

              {!usingDemoBalance && !onRequestWithdrawal && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  A solicitação de saque estará disponível quando o processamento financeiro for conectado.
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowWithdrawalForm(false);
                    setWithdrawalMessage("");
                  }}
                  disabled={submittingWithdrawal}
                  className="flex-1 py-3 rounded-xl border border-border text-foreground text-xs font-bold disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={requestWithdrawal}
                  disabled={!validWithdrawal || (!usingDemoBalance && !onRequestWithdrawal) || submittingWithdrawal}
                  className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingWithdrawal
                    ? "Enviando..."
                    : usingDemoBalance
                      ? "Confirmar simulação"
                      : "Confirmar saque"}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* =================================================
            VISÃO GERAL DOS PARCELAMENTOS
        ================================================= */}

        <div className="grid grid-cols-2 gap-3">

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="w-9 h-9 rounded-xl bg-green-100 dark:bg-green-950/30 flex items-center justify-center mb-3">
              <CheckCircle2
                size={17}
                className="text-green-600"
              />
            </div>

            <p className="text-[10px] text-muted-foreground">
              Parcelas pagas pelos clientes
            </p>

            <p className="text-base font-black text-foreground mt-1">
              {formatarValor(
                totalRecebidoParcelamentos
              )}
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center mb-3">
              <Clock3
                size={17}
                className="text-blue-600"
              />
            </div>

            <p className="text-[10px] text-muted-foreground">
              Ainda a receber
            </p>

            <p className="text-base font-black text-blue-600 mt-1">
              {formatarValor(
                totalAReceberParcelamentos
              )}
            </p>
          </div>

        </div>

        {/* =================================================
            PRÓXIMO RECEBIMENTO
        ================================================= */}

        {proximoRecebimento && (
          <div className="rounded-3xl border border-blue-200 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-950/20 p-5">

            <div className="flex items-start justify-between gap-3">

              <div>
                <p className="text-[10px] text-blue-700 dark:text-blue-300 font-bold uppercase tracking-wide">
                  Próximo recebimento
                </p>

                <p className="text-xl font-black text-blue-950 dark:text-blue-100 mt-1">
                  {formatarValor(
                    proximoRecebimento.valor
                  )}
                </p>

                <p className="text-xs font-bold text-blue-900 dark:text-blue-100 mt-2">
                  {proximoRecebimento.service}
                </p>

                <p className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5">
                  {proximoRecebimento.client}
                </p>
              </div>

              <div className="w-11 h-11 rounded-2xl bg-white dark:bg-blue-900/30 flex items-center justify-center">
                <CalendarDays
                  size={20}
                  className="text-blue-600"
                />
              </div>

            </div>

            <div className="mt-4 pt-4 border-t border-blue-200 dark:border-blue-900/40 flex items-center justify-between">

              <span className="text-xs text-blue-700 dark:text-blue-300">
                Data
              </span>

              <span className="text-sm font-extrabold text-blue-950 dark:text-blue-100">
                {formatarData(
                  proximoRecebimento.date
                )}
              </span>

            </div>

          </div>
        )}

        {/* =================================================
            LEVANTAMENTO FINANCEIRO
        ================================================= */}

        <div className="bg-card rounded-3xl border border-border p-5">

          <div className="flex items-center gap-2 mb-4">

            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/30 flex items-center justify-center">
              <DollarSign
                size={17}
                className="text-purple-600"
              />
            </div>

            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                Levantamento financeiro
              </h2>

              <p className="text-[10px] text-muted-foreground mt-0.5">
                Seus valores parcelados
              </p>
            </div>

          </div>

          <div className="space-y-0">

            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-xs text-muted-foreground">
                Total dos parcelamentos
              </span>

              <span className="text-xs font-extrabold text-foreground">
                {formatarValor(
                  totalParceladoBruto
                )}
              </span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-xs text-muted-foreground">
                Valor líquido dos parcelamentos
              </span>

              <span className="text-xs font-extrabold text-foreground">
                {formatarValor(
                  totalParceladoLiquido
                )}
              </span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-xs text-muted-foreground">
                Parcelas recebidas
              </span>

              <span className="text-xs font-extrabold text-green-600">
                {formatarValor(
                  totalRecebidoParcelamentos
                )}
              </span>
            </div>

            <div className="flex items-center justify-between py-3">

              <div>
                <span className="text-xs text-muted-foreground">
                  Parcelas restantes
                </span>

                <p className="text-[9px] text-muted-foreground mt-0.5">
                  Ainda não recebidas
                </p>
              </div>

              <span className="text-base font-black text-blue-600">
                {quantidadeParcelasPendentes}
              </span>

            </div>

          </div>

        </div>

        {/* =================================================
            PRÓXIMOS RECEBIMENTOS
        ================================================= */}

        <div>

          <div className="flex items-center justify-between mb-3">

            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                Próximos recebimentos
              </h2>

              <p className="text-[10px] text-muted-foreground mt-0.5">
                Datas e valores das parcelas
              </p>
            </div>

            <span className="text-[10px] font-bold text-primary">
              {recebimentosOrdenados.length}{" "}
              {recebimentosOrdenados.length === 1
                ? "parcela"
                : "parcelas"}
            </span>

          </div>

          {recebimentosOrdenados.length === 0 ? (

            <div className="bg-card rounded-2xl border border-border p-6 text-center">
              <CheckCircle2
                size={24}
                className="mx-auto text-green-500"
              />

              <p className="text-sm font-bold text-foreground mt-3">
                Tudo em dia
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                Não há parcelas pendentes no momento.
              </p>
            </div>

          ) : (

            <div className="space-y-3">

              {recebimentosOrdenados.map(
                (recebimento) => (
                  <div
                    key={recebimento.id}
                    className="bg-card rounded-2xl border border-border p-4 shadow-sm"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0">

                        <p className="text-sm font-bold text-foreground truncate">
                          {recebimento.service}
                        </p>

                        <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                          {recebimento.client}
                        </p>

                      </div>

                      {renderStatusParcela(
                        recebimento.status
                      )}

                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">

                      <div>
                        <p className="text-[9px] text-muted-foreground">
                          Data do recebimento
                        </p>

                        <p className="text-xs font-extrabold text-foreground mt-1">
                          {formatarData(
                            recebimento.date
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] text-muted-foreground">
                          Parcela
                        </p>

                        <p className="text-xs font-extrabold text-foreground mt-1">
                          {recebimento.parcelaAtual}/
                          {recebimento.totalParcelas}
                        </p>
                      </div>

                    </div>

                    <div className="border-t border-border mt-4 pt-3 flex items-center justify-between">

                      <span className="text-xs text-muted-foreground">
                        Você receberá
                      </span>

                      <span className="text-sm font-black text-green-600">
                        {formatarValor(
                          recebimento.valor
                        )}
                      </span>

                    </div>

                  </div>
                )
              )}

            </div>

          )}

        </div>

        {/* =================================================
            PARCELAMENTOS COMPLETOS
        ================================================= */}

        <div>

          <div className="mb-3">

            <h2 className="text-sm font-extrabold text-foreground">
              Parcelamentos
            </h2>

            <p className="text-[10px] text-muted-foreground mt-0.5">
              Acompanhe cada serviço parcelado
            </p>

          </div>

          <div className="space-y-4">

            {parcelamentos.map((parcelamento) => {

              const valorParcelaLiquido =
                calcularLiquido(
                  parcelamento.valorParcelaBruta
                );

              const percentualPago =
                parcelamento.quantidadeParcelas > 0
                  ? (
                      parcelamento.parcelasPagas /
                      parcelamento.quantidadeParcelas
                    ) * 100
                  : 0;

              return (
                <div
                  key={parcelamento.id}
                  className="bg-card rounded-3xl border border-border p-5 shadow-sm"
                >

                  {/* CABEÇALHO */}

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p className="text-sm font-bold text-foreground">
                        {parcelamento.service}
                      </p>

                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {parcelamento.client}
                      </p>

                    </div>

                    <span className="text-[10px] font-bold text-blue-600 bg-blue-100 dark:bg-blue-950/30 px-2 py-1 rounded-full flex-shrink-0">
                      {parcelamento.parcelasPagas}/
                      {parcelamento.quantidadeParcelas} pagas
                    </span>

                  </div>

                  {/* VALORES */}

                  <div className="grid grid-cols-2 gap-3 mt-4">

                    <div className="rounded-2xl bg-muted/50 p-3">
                      <p className="text-[9px] text-muted-foreground">
                        Valor do serviço
                      </p>

                      <p className="text-sm font-black text-foreground mt-1">
                        {formatarValor(
                          parcelamento.valorBruto
                        )}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-green-50 dark:bg-green-950/20 p-3">
                      <p className="text-[9px] text-muted-foreground">
                        Cada parcela líquida
                      </p>

                      <p className="text-sm font-black text-green-600 mt-1">
                        {formatarValor(
                          valorParcelaLiquido
                        )}
                      </p>
                    </div>

                  </div>

                  {/* PROGRESSO */}

                  <div className="mt-4">

                    <div className="flex items-center justify-between mb-1.5">

                      <span className="text-[9px] text-muted-foreground">
                        Progresso do pagamento
                      </span>

                      <span className="text-[9px] font-bold text-foreground">
                        {Math.round(percentualPago)}%
                      </span>

                    </div>

                    <div className="h-2 rounded-full bg-muted overflow-hidden">

                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width: `${Math.min(
                            percentualPago,
                            100
                          )}%`,
                        }}
                      />

                    </div>

                  </div>

                  {/* DATAS DE TODAS AS PARCELAS */}

                  <div className="mt-5">

                    <p className="text-xs font-extrabold text-foreground mb-3">
                      Datas de recebimento
                    </p>

                    <div className="space-y-2">

                      {parcelamento.datasRecebimento.map(
                        (data, index) => {

                          const status =
                            parcelamento.status[index];

                          return (
                            <div
                              key={`${parcelamento.id}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-2xl bg-muted/40 p-3"
                            >

                              <div className="flex items-center gap-3 min-w-0">

                                <div className="w-8 h-8 rounded-xl bg-background border border-border flex items-center justify-center flex-shrink-0">
                                  <CalendarDays
                                    size={14}
                                    className="text-primary"
                                  />
                                </div>

                                <div className="min-w-0">

                                  <p className="text-xs font-bold text-foreground">
                                    {formatarData(data)}
                                  </p>

                                  <p className="text-[9px] text-muted-foreground mt-0.5">
                                    Parcela {index + 1} de{" "}
                                    {
                                      parcelamento.quantidadeParcelas
                                    }
                                  </p>

                                </div>

                              </div>

                              <div className="text-right flex-shrink-0">

                                <p className="text-xs font-black text-foreground">
                                  {formatarValor(
                                    valorParcelaLiquido
                                  )}
                                </p>

                                <div className="mt-1">
                                  {renderStatusParcela(status)}
                                </div>

                              </div>

                            </div>
                          );
                        }
                      )}

                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* =================================================
            COMO FUNCIONA A COMISSÃO
        ================================================= */}

        <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-3xl p-5">

          <h2 className="font-extrabold text-base text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">

            <Percent
              size={16}
              aria-hidden="true"
            />

            Como funciona a comissão

          </h2>

          <div className="space-y-3">

            <div className="flex items-start gap-2.5">

              <span className="text-base">
                🆓
              </span>

              <div>

                <p className="text-xs text-blue-900 dark:text-blue-100 font-bold">
                  Receber pedidos
                </p>

                <p className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5">
                  Gratuito.
                </p>

              </div>

            </div>

            <div className="flex items-start gap-2.5">

              <span className="text-base">
                🆓
              </span>

              <div>

                <p className="text-xs text-blue-900 dark:text-blue-100 font-bold">
                  Conversar com clientes
                </p>

                <p className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5">
                  Gratuito.
                </p>

              </div>

            </div>

            <div className="flex items-start gap-2.5">

              <span className="text-base">
                🆓
              </span>

              <div>

                <p className="text-xs text-blue-900 dark:text-blue-100 font-bold">
                  Enviar orçamentos
                </p>

                <p className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5">
                  Gratuito.
                </p>

              </div>

            </div>

            <div className="flex items-start gap-2.5">

              <span className="text-base">
                💰
              </span>

              <div>

                <p className="text-xs text-blue-900 dark:text-blue-100 font-bold">
                  Serviço pago dentro da plataforma
                </p>

                <p className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5 leading-relaxed">
                  O AurenService desconta 7% do valor
                  cobrado pelo prestador como comissão
                  da plataforma. O cliente não paga
                  uma taxa extra de 7%.
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            SERVIÇOS PAGOS
        ================================================= */}

        <div>

          <div className="flex items-center justify-between mb-3">

            <div>

              <h2 className="text-sm font-extrabold text-foreground">
                Serviços pagos
              </h2>

              <p className="text-[10px] text-muted-foreground mt-0.5">
                Agosto 2026
              </p>

            </div>

            <span className="text-[10px] font-bold text-primary">
              {quantidadeServicos}{" "}
              {quantidadeServicos === 1
                ? "serviço"
                : "serviços"}
            </span>

          </div>

          {servicosConcluidos.length === 0 ? (

            <div className="bg-card rounded-2xl border border-border p-6 text-center">

              <DollarSign
                size={24}
                className="mx-auto text-muted-foreground"
                aria-hidden="true"
              />

              <p className="text-sm font-bold text-foreground mt-3">
                Nenhum serviço pago
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                Seus ganhos aparecerão aqui quando
                os serviços forem pagos.
              </p>

            </div>

          ) : (

            <div className="space-y-3">

              {servicosConcluidos.map(
                (service) => {

                  const comissao =
                    calcularComissao(
                      service.gross
                    );

                  const liquido =
                    calcularLiquido(
                      service.gross
                    );

                  return (
                    <div
                      key={service.id}
                      className="bg-card rounded-2xl border border-border p-4 shadow-sm"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">

                          <p className="text-sm font-bold text-foreground truncate">
                            {service.service}
                          </p>

                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {service.client}
                          </p>

                        </div>

                        <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full flex-shrink-0">
                          Concluído
                        </span>

                      </div>

                      <p className="text-[10px] text-muted-foreground mt-2">
                        {service.date}
                      </p>

                      <div className="mt-3 space-y-2">

                        <div className="flex items-center justify-between gap-3">

                          <span className="text-xs text-muted-foreground">
                            Valor do serviço
                          </span>

                          <span className="text-xs font-bold text-foreground">
                            {formatarValor(
                              service.gross
                            )}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-3">

                          <span className="text-xs text-muted-foreground">
                            Comissão AurenService (7%)
                          </span>

                          <span className="text-xs font-bold text-red-500">
                            -{" "}
                            {formatarValor(
                              comissao
                            )}
                          </span>

                        </div>

                        <div className="border-t border-border pt-2 flex items-center justify-between gap-3">

                          <span className="text-xs font-extrabold text-foreground">
                            Você recebe
                          </span>

                          <span className="text-sm font-black text-green-600">
                            {formatarValor(
                              liquido
                            )}
                          </span>

                        </div>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </div>

        {/* =================================================
            RESUMO DO MÊS
        ================================================= */}

        <div className="bg-card rounded-3xl border border-border p-5">

          <div className="flex items-center justify-between mb-4">

            <div>

              <h2 className="text-sm font-extrabold text-foreground">
                Resumo do mês
              </h2>

              <p className="text-[10px] text-muted-foreground mt-0.5">
                Agosto 2026
              </p>

            </div>

            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-950/30 flex items-center justify-center">

              <CheckCircle2
                size={18}
                className="text-green-600 dark:text-green-400"
                aria-hidden="true"
              />

            </div>

          </div>

          <div>

            <div className="flex items-center justify-between py-3 border-b border-border">

              <span className="text-xs text-muted-foreground">
                Serviços concluídos
              </span>

              <span className="text-xs font-extrabold text-foreground">
                {quantidadeServicos}
              </span>

            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">

              <span className="text-xs text-muted-foreground">
                Total bruto
              </span>

              <span className="text-xs font-extrabold text-foreground">
                {formatarValor(totalBruto)}
              </span>

            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">

              <span className="text-xs text-muted-foreground">
                Comissão (7%)
              </span>

              <span className="text-xs font-extrabold text-red-500">
                -{" "}
                {formatarValor(
                  totalComissao
                )}
              </span>

            </div>

            <div className="flex items-center justify-between pt-3">

              <span className="text-sm font-extrabold text-foreground">
                Total líquido
              </span>

              <span className="text-lg font-black text-green-600">
                {formatarValor(totalLiquido)}
              </span>

            </div>

          </div>

        </div>

        {/* =================================================
            AVISO
        ================================================= */}

        <div className="rounded-2xl border border-border bg-muted/50 p-3">

          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            Os valores exibidos são demonstrativos.
            No sistema real, os ganhos, parcelamentos
            e datas de recebimento serão calculados
            automaticamente a partir dos pagamentos
            confirmados dentro do AurenService.
          </p>

        </div>

      </div>
    </div>
  );
}

export default ProviderEarningsScreen;
