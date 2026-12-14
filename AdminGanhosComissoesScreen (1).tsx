import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  DollarSign,
  Landmark,
  Percent,
  RefreshCcw,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";

export const AURENSERVICE_COMMISSION_RATE = 0.07;

export type AdminPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "disputed";

export type AdminTransferStatus =
  | "held"
  | "ready"
  | "processing"
  | "completed"
  | "failed";

export type AdminFinancialTransaction = {
  id: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  providerName: string;
  grossAmount: number;
  commissionAmount: number;
  providerAmount: number;
  paymentMethod: "pix" | "card";
  installments: number;
  paymentStatus: AdminPaymentStatus;
  transferStatus: AdminTransferStatus;
  paymentProviderId?: string;
  transferProviderId?: string;
  createdAt: string;
  paidAt?: string;
  transferredAt?: string;
};

type AdminGanhosComissoesScreenProps = {
  onBack: () => void;
  transactions?: AdminFinancialTransaction[];
  loading?: boolean;
  onRefresh?: () => void;
};

type FinanceTab =
  | "overview"
  | "payments"
  | "transfers"
  | "commissions"
  | "refunds";

const DEMO_TRANSACTIONS: AdminFinancialTransaction[] = [
  {
    id: "txn_1058",
    serviceId: "SRV-1058",
    serviceName: "Manutenção de ar-condicionado",
    customerName: "João Silva",
    providerName: "Carlos Mendes",
    grossAmount: 1000,
    commissionAmount: 70,
    providerAmount: 930,
    paymentMethod: "pix",
    installments: 1,
    paymentStatus: "paid",
    transferStatus: "completed",
    paymentProviderId: "pay_demo_1058",
    transferProviderId: "trf_demo_1058",
    createdAt: "2026-09-18T13:10:00-03:00",
    paidAt: "2026-09-18T13:12:00-03:00",
    transferredAt: "2026-09-19T09:20:00-03:00",
  },
  {
    id: "txn_1059",
    serviceId: "SRV-1059",
    serviceName: "Instalação elétrica",
    customerName: "Maria Oliveira",
    providerName: "Pedro Santos",
    grossAmount: 450,
    commissionAmount: 31.5,
    providerAmount: 418.5,
    paymentMethod: "card",
    installments: 3,
    paymentStatus: "paid",
    transferStatus: "held",
    paymentProviderId: "pay_demo_1059",
    createdAt: "2026-09-19T15:35:00-03:00",
    paidAt: "2026-09-19T15:36:00-03:00",
  },
  {
    id: "txn_1060",
    serviceId: "SRV-1060",
    serviceName: "Conserto de freezer",
    customerName: "Restaurante Central",
    providerName: "Lucas Ferreira",
    grossAmount: 780,
    commissionAmount: 54.6,
    providerAmount: 725.4,
    paymentMethod: "card",
    installments: 2,
    paymentStatus: "paid",
    transferStatus: "processing",
    paymentProviderId: "pay_demo_1060",
    transferProviderId: "trf_demo_1060",
    createdAt: "2026-09-20T10:05:00-03:00",
    paidAt: "2026-09-20T10:06:00-03:00",
  },
  {
    id: "txn_1061",
    serviceId: "SRV-1061",
    serviceName: "Limpeza residencial",
    customerName: "Ana Souza",
    providerName: "Fernanda Lima",
    grossAmount: 220,
    commissionAmount: 15.4,
    providerAmount: 204.6,
    paymentMethod: "pix",
    installments: 1,
    paymentStatus: "pending",
    transferStatus: "held",
    createdAt: "2026-09-21T08:20:00-03:00",
  },
  {
    id: "txn_1062",
    serviceId: "SRV-1062",
    serviceName: "Reparo hidráulico",
    customerName: "Bruno Martins",
    providerName: "Rafael Costa",
    grossAmount: 310,
    commissionAmount: 21.7,
    providerAmount: 288.3,
    paymentMethod: "card",
    installments: 1,
    paymentStatus: "refunded",
    transferStatus: "failed",
    paymentProviderId: "pay_demo_1062",
    createdAt: "2026-09-17T14:00:00-03:00",
    paidAt: "2026-09-17T14:01:00-03:00",
  },
];

const money = (value: number) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const dateTime = (value?: string) => {
  if (!value) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
};

const PAYMENT_LABEL: Record<AdminPaymentStatus, string> = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  failed: "Pagamento falhou",
  refunded: "Estornado",
  disputed: "Em disputa",
};

const TRANSFER_LABEL: Record<AdminTransferStatus, string> = {
  held: "Em garantia",
  ready: "Liberado",
  processing: "Repasse processando",
  completed: "Repassado",
  failed: "Repasse falhou",
};

function StatusBadge({
  kind,
  status,
}: {
  kind: "payment" | "transfer";
  status: AdminPaymentStatus | AdminTransferStatus;
}) {
  const success = status === "paid" || status === "completed";
  const danger =
    status === "failed" || status === "refunded" || status === "disputed";
  const label =
    kind === "payment"
      ? PAYMENT_LABEL[status as AdminPaymentStatus]
      : TRANSFER_LABEL[status as AdminTransferStatus];
  const Icon = success ? CheckCircle2 : danger ? XCircle : Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
        success
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          : danger
          ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
          : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
      }`}
    >
      <Icon size={11} aria-hidden="true" />
      {label}
    </span>
  );
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof DollarSign;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 truncate text-lg font-black text-foreground">{value}</p>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}>
          <Icon size={17} aria-hidden="true" />
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function AdminGanhosComissoesScreen({
  onBack,
  transactions,
  loading = false,
  onRefresh,
}: AdminGanhosComissoesScreenProps) {
  const [tab, setTab] = useState<FinanceTab>("overview");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const data = transactions ?? DEMO_TRANSACTIONS;
  const isDemo = transactions === undefined;

  const metrics = useMemo(() => {
    const paid = data.filter((item) => item.paymentStatus === "paid");
    const moved = paid.reduce((total, item) => total + item.grossAmount, 0);
    const commissions = paid.reduce(
      (total, item) => total + item.commissionAmount,
      0
    );
    const awaitingTransfer = paid
      .filter((item) => item.transferStatus !== "completed")
      .reduce((total, item) => total + item.providerAmount, 0);
    const transferred = paid
      .filter((item) => item.transferStatus === "completed")
      .reduce((total, item) => total + item.providerAmount, 0);
    const refunded = data
      .filter((item) => item.paymentStatus === "refunded")
      .reduce((total, item) => total + item.grossAmount, 0);

    return { moved, commissions, awaitingTransfer, transferred, refunded };
  }, [data]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return data.filter((item) => {
      const matchesQuery =
        !normalizedQuery ||
        [
          item.id,
          item.serviceId,
          item.serviceName,
          item.customerName,
          item.providerName,
          item.paymentProviderId,
          item.transferProviderId,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLocaleLowerCase("pt-BR").includes(normalizedQuery)
          );

      if (!matchesQuery) return false;
      if (tab === "payments") return true;
      if (tab === "transfers") return item.paymentStatus === "paid";
      if (tab === "commissions") return item.paymentStatus === "paid";
      if (tab === "refunds") {
        return item.paymentStatus === "refunded" || item.paymentStatus === "disputed";
      }
      return true;
    });
  }, [data, query, tab]);

  const tabs: { id: FinanceTab; label: string }[] = [
    { id: "overview", label: "Visão geral" },
    { id: "payments", label: "Pagamentos" },
    { id: "transfers", label: "Repasses" },
    { id: "commissions", label: "Comissões" },
    { id: "refunds", label: "Estornos" },
  ];

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-background">
      <header className="shrink-0 border-b border-border bg-background/95 px-4 pb-3 pt-12 backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted transition active:scale-95"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold text-foreground">
              Ganhos e comissões
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Controle financeiro administrativo
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={!onRefresh || loading}
            aria-label="Atualizar dados"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground transition active:scale-95 disabled:opacity-40"
          >
            <RefreshCcw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                tab === item.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {isDemo && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              Dados demonstrativos. Em produção, os status devem vir do backend e dos
              webhooks do provedor de pagamento.
            </p>
          </div>
        )}

        {tab === "overview" && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-blue-700 to-cyan-500 p-5 text-white shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-100">Movimentado no período</p>
                  <p className="mt-1 text-3xl font-black">{money(metrics.moved)}</p>
                  <p className="mt-1 text-[10px] text-blue-100">
                    Somente pagamentos confirmados pelo provedor
                  </p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <CircleDollarSign size={21} />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-white/10 p-3">
                  <p className="text-[9px] text-blue-100">Receita AurenService</p>
                  <p className="mt-1 text-sm font-extrabold">{money(metrics.commissions)}</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <p className="text-[9px] text-blue-100">Taxa atual</p>
                  <p className="mt-1 text-sm font-extrabold">
                    {(AURENSERVICE_COMMISSION_RATE * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-4 grid grid-cols-2 gap-3">
              <MetricCard
                label="A repassar"
                value={money(metrics.awaitingTransfer)}
                hint="Retido, liberado ou processando"
                icon={Clock3}
                color="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              />
              <MetricCard
                label="Já repassado"
                value={money(metrics.transferred)}
                hint="Confirmado pelo provedor"
                icon={Landmark}
                color="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              />
              <MetricCard
                label="Estornado"
                value={money(metrics.refunded)}
                hint="Pagamentos devolvidos"
                icon={RefreshCcw}
                color="bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
              />
              <MetricCard
                label="Transações"
                value={String(data.length)}
                hint="Todos os estados"
                icon={CreditCard}
                color="bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"
              />
            </section>
          </>
        )}

        <section className={tab === "overview" ? "mt-5" : ""}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                {tab === "overview" ? "Transações recentes" : tabs.find((item) => item.id === tab)?.label}
              </h2>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {filtered.length} registro{filtered.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <label className="mt-3 flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5">
            <Search size={16} className="shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar serviço, cliente, prestador ou ID"
              className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>

          <div className="mt-3 space-y-3">
            {filtered.map((item) => {
              const expanded = expandedId === item.id;
              const commissionPercent = item.grossAmount
                ? (item.commissionAmount / item.grossAmount) * 100
                : 0;

              return (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="w-full p-4 text-left transition hover:bg-muted/30"
                    aria-expanded={expanded}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {item.paymentMethod === "pix" ? <Wallet size={17} /> : <CreditCard size={17} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-foreground">{item.serviceName}</p>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                              {item.serviceId} · {dateTime(item.createdAt)}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-black text-foreground">
                              {tab === "commissions" ? money(item.commissionAmount) : money(item.grossAmount)}
                            </p>
                            <p className="mt-0.5 text-[9px] font-bold text-muted-foreground">
                              {tab === "commissions" ? `${commissionPercent.toFixed(0)}% de comissão` : item.paymentMethod === "pix" ? "PIX" : `${item.installments}x no cartão`}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <StatusBadge kind="payment" status={item.paymentStatus} />
                          {item.paymentStatus === "paid" && (
                            <StatusBadge kind="transfer" status={item.transferStatus} />
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                          <p className="truncate pr-2 text-[10px] text-muted-foreground">
                            {item.customerName} → {item.providerName}
                          </p>
                          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                        </div>
                      </div>
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-border bg-muted/25 p-4">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-[9px] font-bold uppercase text-muted-foreground">Cliente pagou</p>
                          <p className="mt-1 font-extrabold text-foreground">{money(item.grossAmount)}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase text-muted-foreground">Comissão AurenService</p>
                          <p className="mt-1 font-extrabold text-primary">{money(item.commissionAmount)}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase text-muted-foreground">Valor do prestador</p>
                          <p className="mt-1 font-extrabold text-foreground">{money(item.providerAmount)}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase text-muted-foreground">Pago em</p>
                          <p className="mt-1 font-semibold text-foreground">{dateTime(item.paidAt)}</p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 rounded-xl border border-border bg-background p-3 text-[10px]">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-muted-foreground">ID da transação</span>
                          <span className="break-all text-right font-mono font-bold text-foreground">{item.id}</span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-muted-foreground">ID do pagamento</span>
                          <span className="break-all text-right font-mono font-bold text-foreground">{item.paymentProviderId ?? "Aguardando provedor"}</span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-muted-foreground">ID do repasse</span>
                          <span className="break-all text-right font-mono font-bold text-foreground">{item.transferProviderId ?? "Ainda não criado"}</span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-muted-foreground">Repassado em</span>
                          <span className="text-right font-bold text-foreground">{dateTime(item.transferredAt)}</span>
                        </div>
                      </div>

                      {(item.paymentStatus === "disputed" || item.transferStatus === "failed") && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-red-700 dark:bg-red-950/30 dark:text-red-300">
                          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                          <p className="text-[10px] leading-relaxed">
                            Esta transação precisa de análise administrativa. A ação real deve ser feita no backend e confirmada pelo provedor.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {!loading && filtered.length === 0 && (
              <div className="rounded-3xl border border-dashed border-border p-8 text-center">
                <Search size={22} className="mx-auto text-muted-foreground" />
                <p className="mt-3 text-sm font-extrabold text-foreground">Nenhum registro encontrado</p>
                <p className="mt-1 text-xs text-muted-foreground">Tente outra busca ou filtro.</p>
              </div>
            )}

            {loading && (
              <div className="flex items-center justify-center gap-2 p-8 text-xs font-bold text-muted-foreground">
                <RefreshCcw size={15} className="animate-spin" />
                Atualizando dados financeiros…
              </div>
            )}
          </div>
        </section>

        <div className="mt-5 flex items-start gap-2 rounded-2xl border border-border bg-muted/40 p-3">
          <Percent size={15} className="mt-0.5 shrink-0 text-primary" />
          <p className="text-[10px] leading-relaxed text-muted-foreground">
            A comissão é calculada em 7% sobre o valor do serviço. Taxas do provedor de pagamento devem aparecer separadamente quando a integração real for definida.
          </p>
        </div>
      </main>
    </div>
  );
}
