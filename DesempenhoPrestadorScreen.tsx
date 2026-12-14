import { useMemo, useState } from "react";

import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Flame,
  Target,
  Trophy,
  Wrench,
} from "lucide-react";

type MetricType = "money" | "services";
type PeriodType = "monthly" | "yearly";

type MonthlyData = {
  month: string;
  value: number;
};

type YearlyData = {
  year: number;
  value: number;
};

type DesempenhoPrestadorScreenProps = {
  onBack: () => void;
};

/* ============================================================
   MESES
   ============================================================ */

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/* ============================================================
   DADOS MENSAIS
   ============================================================ */

const monthlyMoney: MonthlyData[] = [
  { month: "Jan", value: 0 },
  { month: "Fev", value: 0 },
  { month: "Mar", value: 3200 },
  { month: "Abr", value: 4500 },
  { month: "Mai", value: 4100 },
  { month: "Jun", value: 5700 },
  { month: "Jul", value: 6900 },
  { month: "Ago", value: 8100 },
  { month: "Set", value: 0 },
  { month: "Out", value: 0 },
  { month: "Nov", value: 0 },
  { month: "Dez", value: 0 },
];

const monthlyServices: MonthlyData[] = [
  { month: "Jan", value: 0 },
  { month: "Fev", value: 0 },
  { month: "Mar", value: 8 },
  { month: "Abr", value: 12 },
  { month: "Mai", value: 10 },
  { month: "Jun", value: 16 },
  { month: "Jul", value: 21 },
  { month: "Ago", value: 25 },
  { month: "Set", value: 0 },
  { month: "Out", value: 0 },
  { month: "Nov", value: 0 },
  { month: "Dez", value: 0 },
];

/* ============================================================
   DADOS ANUAIS
   ============================================================ */

const yearlyMoney: YearlyData[] = [
  {
    year: 2025,
    value: 44716,
  },
  {
    year: 2026,
    value: 32500,
  },
];

const yearlyServices: YearlyData[] = [
  {
    year: 2025,
    value: 81,
  },
  {
    year: 2026,
    value: 92,
  },
];

/* ============================================================
   ANO / MÊS ATUAIS
   ============================================================ */

const TODAY = new Date();
const CURRENT_YEAR = TODAY.getFullYear();
const CURRENT_MONTH = TODAY.getMonth();

/* ============================================================
   COMPONENTE
   ============================================================ */

export default function DesempenhoPrestadorScreen({
  onBack,
}: DesempenhoPrestadorScreenProps) {
  const [metric, setMetric] =
    useState<MetricType>("money");

  const [period, setPeriod] =
    useState<PeriodType>("monthly");

  const [selectedYear, setSelectedYear] =
    useState(CURRENT_YEAR);

  const [selectedMonth, setSelectedMonth] =
    useState(CURRENT_MONTH);

  /* ============================================================
     METAS
     ============================================================ */

  const monthlyMoneyGoal = 10000;
  const yearlyMoneyGoal = 120000;

  const monthlyServicesGoal = 30;
  const yearlyServicesGoal = 360;

  const isMoney = metric === "money";

  const goal =
    period === "monthly"
      ? isMoney
        ? monthlyMoneyGoal
        : monthlyServicesGoal
      : isMoney
        ? yearlyMoneyGoal
        : yearlyServicesGoal;

  /* ============================================================
     DADOS DO GRÁFICO
     ============================================================ */

  const chartData = useMemo(() => {
    if (period === "monthly") {
      const data = isMoney
        ? monthlyMoney
        : monthlyServices;

      /*
       * Os dados mensais atuais pertencem a 2026.
       * Para outros anos, mostramos valores zerados
       * para não misturar períodos.
       */

      if (selectedYear !== CURRENT_YEAR) {
        return data.map((item) => ({
          label: item.month,
          value: 0,
        }));
      }

      return data.map((item) => ({
        label: item.month,
        value: item.value,
      }));
    }

    const data = isMoney
      ? yearlyMoney
      : yearlyServices;

    return data.map((item) => ({
      label: String(item.year),
      value: item.value,
    }));
  }, [
    period,
    isMoney,
    selectedYear,
  ]);

  /* ============================================================
     VALOR ATUAL
     ============================================================ */

  const currentValue = useMemo(() => {
    if (period === "monthly") {
      if (selectedYear !== CURRENT_YEAR) {
        return 0;
      }

      const data = isMoney
        ? monthlyMoney
        : monthlyServices;

      return data[selectedMonth]?.value ?? 0;
    }

    const data = isMoney
      ? yearlyMoney
      : yearlyServices;

    return (
      data.find(
        (item) =>
          item.year === selectedYear
      )?.value ?? 0
    );
  }, [
    period,
    isMoney,
    selectedMonth,
    selectedYear,
  ]);

  /* ============================================================
     PROGRESSO
     ============================================================ */

  const progress =
    goal > 0
      ? Math.min(
          (currentValue / goal) * 100,
          100
        )
      : 0;

  const remaining = Math.max(
    goal - currentValue,
    0
  );

  /* ============================================================
     FORMATAÇÃO
     ============================================================ */

  const formatMoney = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });
  };

  const formatValue = (value: number) => {
    if (isMoney) {
      return formatMoney(value);
    }

    return value.toLocaleString("pt-BR");
  };

  /* ============================================================
     TÍTULO DO PERÍODO
     ============================================================ */

  const currentPeriodTitle =
    period === "monthly"
      ? `${MONTH_NAMES[selectedMonth]} ${selectedYear}`
      : `${selectedYear}`;

  /* ============================================================
     MUDAR MÊS
     ============================================================ */

  const changeMonth = (direction: number) => {
    let newMonth =
      selectedMonth + direction;

    let newYear = selectedYear;

    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    }

    if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }

    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  /* ============================================================
     MUDAR ANO
     ============================================================ */

  const changeYear = (direction: number) => {
    setSelectedYear(
      (year) => year + direction
    );
  };

  /* ============================================================
     ALTURA DAS BARRAS
     ============================================================ */

  const maxValue = Math.max(
    ...chartData.map(
      (item) => item.value
    ),
    goal
  );

  const getBarHeight = (
    value: number
  ) => {
    if (maxValue === 0) {
      return 0;
    }

    return Math.max(
      (value / maxValue) * 100,
      value > 0 ? 5 : 0
    );
  };

  /* ============================================================
     RENDER
     ============================================================ */

  return (
    <div className="h-full overflow-y-auto bg-background pb-24">

      {/* ========================================================
          CABEÇALHO
          ======================================================== */}

      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">

          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted transition active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-lg font-black text-foreground">
              Desempenho
            </h1>

            <p className="text-xs text-muted-foreground">
              Acompanhe seus resultados
            </p>
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-5 py-6">

        {/* ======================================================
            VALOR PRINCIPAL
            ====================================================== */}

        <section className="rounded-3xl bg-primary p-6 text-white shadow-lg">

          <div className="mb-4 flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              {isMoney ? (
                <CircleDollarSign size={27} />
              ) : (
                <Wrench size={27} />
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-white/70">
                {isMoney
                  ? "GANHOS ATUAIS"
                  : "SERVIÇOS ATUAIS"}
              </p>

              <p className="text-sm text-white/80">
                {currentPeriodTitle}
              </p>
            </div>

          </div>

          <div className="text-4xl font-black tracking-tight">
            {isMoney
              ? formatMoney(currentValue)
              : currentValue.toLocaleString(
                  "pt-BR"
                )}
          </div>

        </section>

        {/* ======================================================
            DINHEIRO / SERVIÇOS
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-4 shadow-sm">

          <p className="mb-3 px-1 text-sm font-bold text-foreground">
            O que você quer acompanhar?
          </p>

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() =>
                setMetric("money")
              }
              className={`flex min-h-[64px] items-center justify-center gap-2 rounded-2xl px-4 font-black transition ${
                isMoney
                  ? "bg-primary text-white shadow-md"
                  : "bg-muted text-foreground"
              }`}
            >
              <CircleDollarSign size={22} />
              DINHEIRO
            </button>

            <button
              type="button"
              onClick={() =>
                setMetric("services")
              }
              className={`flex min-h-[64px] items-center justify-center gap-2 rounded-2xl px-4 font-black transition ${
                !isMoney
                  ? "bg-primary text-white shadow-md"
                  : "bg-muted text-foreground"
              }`}
            >
              <Wrench size={22} />
              SERVIÇOS
            </button>

          </div>

        </section>

        {/* ======================================================
            MENSAL / ANUAL
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-4 shadow-sm">

          <p className="mb-3 px-1 text-sm font-bold text-foreground">
            Período
          </p>

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() =>
                setPeriod("monthly")
              }
              className={`flex min-h-[60px] items-center justify-center gap-2 rounded-2xl font-black transition ${
                period === "monthly"
                  ? "bg-primary text-white shadow-md"
                  : "bg-muted text-foreground"
              }`}
            >
              <CalendarDays size={21} />
              MENSAL
            </button>

            <button
              type="button"
              onClick={() =>
                setPeriod("yearly")
              }
              className={`flex min-h-[60px] items-center justify-center gap-2 rounded-2xl font-black transition ${
                period === "yearly"
                  ? "bg-primary text-white shadow-md"
                  : "bg-muted text-foreground"
              }`}
            >
              <BarChart3 size={21} />
              ANUAL
            </button>

          </div>

        </section>

        {/* ======================================================
            SELETOR DE MÊS / ANO
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-4 shadow-sm">

          <div className="flex items-center justify-between">

            <button
              type="button"
              onClick={() =>
                period === "monthly"
                  ? changeMonth(-1)
                  : changeYear(-1)
              }
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted transition active:scale-95"
            >
              <ChevronLeft size={24} />
            </button>

            <div className="text-center">

              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                PERÍODO
              </p>

              <p className="mt-1 text-xl font-black text-foreground">
                {currentPeriodTitle}
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                period === "monthly"
                  ? changeMonth(1)
                  : changeYear(1)
              }
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted transition active:scale-95"
            >
              <ChevronRight size={24} />
            </button>

          </div>

        </section>

        {/* ======================================================
            GRÁFICO
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">

          <div className="mb-6">

            <h2 className="text-lg font-black text-foreground">
              {isMoney
                ? "Seus ganhos"
                : "Seus serviços"}
            </h2>

            <p className="text-sm text-muted-foreground">
              {period === "monthly"
                ? "Veja seu resultado mês a mês"
                : "Veja seu resultado ano a ano"}
            </p>

          </div>

          <div className="relative h-64">

            {/* LINHAS */}

            <div className="absolute inset-0 flex flex-col justify-between">

              {[0, 1, 2, 3, 4].map(
                (line) => (
                  <div
                    key={line}
                    className="border-t border-dashed border-border"
                  />
                )
              )}

            </div>

            {/* BARRAS */}

            <div className="absolute inset-0 flex items-end justify-between gap-1 px-1">

              {chartData.map(
                (item, index) => {
                  const isSelected =
                    period === "monthly"
                      ? index ===
                        selectedMonth
                      : Number(
                          item.label
                        ) ===
                        selectedYear;

                  const value =
                    item.value;

                  const height =
                    getBarHeight(
                      value
                    );

                  return (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >

                      {isSelected &&
                        value > 0 && (
                          <span className="text-[10px] font-black text-primary">
                            {formatValue(
                              value
                            )}
                          </span>
                        )}

                      <div
                        className={`w-full max-w-[34px] rounded-t-xl transition-all ${
                          isSelected
                            ? "bg-primary shadow-md"
                            : "bg-primary/25"
                        }`}
                        style={{
                          height: `${height}%`,
                        }}
                      />

                      <span
                        className={`text-[10px] font-bold ${
                          isSelected
                            ? "text-primary"
                            : "text-muted-foreground"
                        }`}
                      >
                        {item.label}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        </section>

        {/* ======================================================
            META
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Target size={25} />
            </div>

            <div>

              <h2 className="text-lg font-black text-foreground">
                Minha meta
              </h2>

              <p className="text-sm text-muted-foreground">
                {period === "monthly"
                  ? "Meta do mês"
                  : "Meta do ano"}
              </p>

            </div>

          </div>

          {/* VALORES */}

          <div className="mb-3 flex items-end justify-between gap-3">

            <div>

              <p className="text-2xl font-black text-foreground">
                {isMoney
                  ? formatMoney(
                      currentValue
                    )
                  : currentValue}
              </p>

              <p className="text-xs font-bold text-muted-foreground">
                de{" "}
                {isMoney
                  ? formatMoney(
                      goal
                    )
                  : `${goal} serviços`}
              </p>

            </div>

            <p className="text-xl font-black text-primary">
              {Math.round(progress)}%
            </p>

          </div>

          {/* BARRA */}

          <div className="h-5 overflow-hidden rounded-full bg-muted">

            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

          {/* MENSAGEM */}

          <div className="mt-5 rounded-2xl bg-primary/10 p-4">

            {currentValue >= goal ? (

              <div className="flex items-center gap-3">

                <Trophy
                  size={28}
                  className="shrink-0 text-primary"
                />

                <div>

                  <p className="font-black text-primary">
                    {currentValue > goal
                      ? "META SUPERADA!"
                      : "META ATINGIDA!"}
                  </p>

                  <p className="text-sm font-semibold text-foreground">
                    {currentValue > goal
                      ? "Você passou da sua meta!"
                      : "Parabéns! Você conseguiu!"}
                  </p>

                </div>

              </div>

            ) : (

              <div className="flex items-center gap-3">

                <Flame
                  size={28}
                  className="shrink-0 text-primary"
                />

                <div>

                  <p className="font-black text-primary">
                    ESTÁ QUASE!
                  </p>

                  <p className="text-sm font-semibold text-foreground">

                    Faltam{" "}

                    <strong>
                      {isMoney
                        ? formatMoney(
                            remaining
                          )
                        : remaining}
                    </strong>{" "}

                    {isMoney
                      ? "para sua meta!"
                      : "serviços para sua meta!"}

                  </p>

                </div>

              </div>

            )}

          </div>

        </section>

        {/* ======================================================
            RESUMO
            ====================================================== */}

        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">

          <h2 className="mb-4 text-lg font-black text-foreground">
            Resumo
          </h2>

          <div className="grid grid-cols-2 gap-3">

            {/* ATUAL */}

            <div className="rounded-2xl bg-muted p-4">

              <div className="mb-2 flex items-center gap-2 text-primary">

                {isMoney ? (
                  <CircleDollarSign size={20} />
                ) : (
                  <Wrench size={20} />
                )}

              </div>

              <p className="text-2xl font-black text-foreground">
                {isMoney
                  ? formatMoney(
                      currentValue
                    )
                  : currentValue}
              </p>

              <p className="text-xs font-bold uppercase text-muted-foreground">
                {isMoney
                  ? "Arrecadado"
                  : "Serviços feitos"}
              </p>

            </div>

            {/* META */}

            <div className="rounded-2xl bg-muted p-4">

              <div className="mb-2 flex items-center gap-2 text-primary">
                <Target size={20} />
              </div>

              <p className="text-2xl font-black text-foreground">
                {isMoney
                  ? formatMoney(goal)
                  : goal}
              </p>

              <p className="text-xs font-bold uppercase text-muted-foreground">
                {isMoney
                  ? "Meta de dinheiro"
                  : "Meta de serviços"}
              </p>

            </div>

          </div>

        </section>

      </main>
    </div>
  );
}