import type { ElementType } from "react";
import {
  ArrowRight,
  Camera,
  CircleCheck,
  MessageCircle,
  ReceiptText,
  Sparkles,
  UserRound,
} from "lucide-react";

type ProviderProgressPanelProps = {
  paymentsAwaitingConfirmation: number;
  quotesAwaitingReply: number;
  invoicesToIssue: number;
  onOpenPayments?: () => void;
  onOpenQuotes?: () => void;
  onOpenInvoices?: () => void;
  onEditProfile?: () => void;
  onCreatePost?: () => void;
  onOpenCommunity?: () => void;
};

type PanelItem = {
  id: string;
  icon: ElementType;
  title: string;
  description: string;
  quantity?: number;
  onClick?: () => void;
  color: string;
  background: string;
};

function count(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function plural(n: number, singular: string, pluralText: string) {
  return n === 1 ? `1 ${singular}` : `${n} ${pluralText}`;
}

export default function ProviderProgressPanel({
  paymentsAwaitingConfirmation,
  quotesAwaitingReply,
  invoicesToIssue,
  onOpenPayments,
  onOpenQuotes,
  onOpenInvoices,
  onEditProfile,
  onCreatePost,
  onOpenCommunity,
}: ProviderProgressPanelProps) {
  const payments = count(paymentsAwaitingConfirmation);
  const quotes = count(quotesAwaitingReply);
  const invoices = count(invoicesToIssue);
  const hasActivity = payments + quotes + invoices > 0;

  const activityItems: PanelItem[] = [
    {
      id: "payments",
      icon: CircleCheck,
      title: "Contratações em andamento",
      description: plural(
        payments,
        "pagamento aguardando confirmação do cliente",
        "pagamentos aguardando confirmação dos clientes"
      ),
      quantity: payments,
      onClick: onOpenPayments,
      color: "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      id: "quotes",
      icon: MessageCircle,
      title: "Conversas com clientes",
      description: plural(
        quotes,
        "orçamento aguardando resposta do cliente",
        "orçamentos aguardando resposta dos clientes"
      ),
      quantity: quotes,
      onClick: onOpenQuotes,
      color: "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      id: "invoices",
      icon: ReceiptText,
      title: "Serviços para finalizar",
      description: plural(
        invoices,
        "serviço pronto para emitir nota fiscal",
        "serviços prontos para emitir nota fiscal"
      ),
      quantity: invoices,
      onClick: onOpenInvoices,
      color: "text-indigo-600 dark:text-indigo-400",
      background: "bg-indigo-500/10",
    },
  ].filter((item) => (item.quantity ?? 0) > 0);

  const startItems: PanelItem[] = [
    {
      id: "profile",
      icon: UserRound,
      title: "Mostre seus diferenciais",
      description: "Complete seu perfil e apresente seus serviços.",
      onClick: onEditProfile,
      color: "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      id: "post",
      icon: Camera,
      title: "Divulgue seu trabalho",
      description: "Publique fotos ou vídeos na sua vitrine.",
      onClick: onCreatePost,
      color: "text-violet-600 dark:text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      id: "community",
      icon: MessageCircle,
      title: "Aprenda com a comunidade",
      description: "Troque dúvidas com outros prestadores.",
      onClick: onOpenCommunity,
      color: "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  const items = hasActivity ? activityItems : startItems;

  return (
    <section aria-labelledby="provider-progress-heading" className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-primary" aria-hidden="true" />
        <div>
          <h2
            id="provider-progress-heading"
            className="text-base font-extrabold text-foreground"
          >
            {hasActivity ? "Seu trabalho em movimento" : "Seu espaço para crescer"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {hasActivity
              ? "Acompanhe as próximas etapas dos seus atendimentos."
              : "Prepare sua vitrine para quando os clientes chegarem."}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const Icon = item.icon;

          const content = (
            <>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background">
                <Icon size={19} className={item.color} aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1 text-left">
                <span className="block text-sm font-bold text-foreground">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {item.description}
                </span>
              </span>

              {item.quantity !== undefined && (
                <span
                  className={`flex h-7 min-w-7 items-center justify-center rounded-full bg-background px-1 text-xs font-bold ${item.color}`}
                  aria-hidden="true"
                >
                  {item.quantity}
                </span>
              )}

              {item.onClick && (
                <ArrowRight size={18} className={item.color} aria-hidden="true" />
              )}
            </>
          );

          const cardClass = `flex w-full items-center gap-3 rounded-[1.25rem] p-3.5 ${item.background}`;

          return item.onClick ? (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`${cardClass} text-left transition-colors hover:brightness-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary`}
            >
              {content}
            </button>
          ) : (
            <div key={item.id} className={cardClass}>
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}
