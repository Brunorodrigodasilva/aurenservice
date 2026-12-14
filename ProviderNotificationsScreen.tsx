import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  ChevronRight,
  Clock,
  CreditCard,
  MessageCircle,
  Star,
  Wrench,
  XCircle,
} from "lucide-react";

export type NotificationItem = {
  id: number;
  type: "request" | "message" | "review" | "payment" | "schedule" | "cancelled";
  title: string;
  description: string;
  time: string;
  unread: boolean;
};

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  { id: 1, type: "request", title: "Novo pedido de serviço", description: "João Silva solicitou uma instalação elétrica.", time: "Há 10 min", unread: true },
  { id: 2, type: "message", title: "Nova mensagem", description: "Restaurante Silva enviou uma nova mensagem.", time: "Há 25 min", unread: true },
  { id: 3, type: "review", title: "Nova avaliação", description: "Você recebeu uma avaliação de 5 estrelas.", time: "Há 1 h", unread: true },
  { id: 4, type: "payment", title: "Pagamento recebido", description: "Você recebeu R$ 250,00 por um serviço concluído.", time: "Há 2 h", unread: true },
  { id: 5, type: "schedule", title: "Serviço próximo", description: "Seu serviço de manutenção começa às 16:30.", time: "Há 3 h", unread: true },
  { id: 6, type: "cancelled", title: "Serviço cancelado", description: "Um cliente cancelou uma solicitação de serviço.", time: "Ontem", unread: false },
];

const ICONS: Record<NotificationItem["type"], ReactNode> = {
  request: <Wrench size={19} aria-hidden="true" />,
  message: <MessageCircle size={19} aria-hidden="true" />,
  review: <Star size={19} aria-hidden="true" />,
  payment: <CreditCard size={19} aria-hidden="true" />,
  schedule: <Clock size={19} aria-hidden="true" />,
  cancelled: <XCircle size={19} aria-hidden="true" />,
};

const ICON_STYLES: Record<NotificationItem["type"], string> = {
  request: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  message: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  review: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  payment: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  schedule: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  cancelled: "bg-red-500/15 text-red-600 dark:text-red-400",
};

type Props = {
  onBack: () => void;
  /** Lista real vinda do backend. Sem ela, mostra dados de demonstração. */
  notifications?: NotificationItem[];
  onMarkAllRead?: () => void;
  onOpenNotification?: (notification: NotificationItem) => void;
};

export default function ProviderNotificationsScreen({
  onBack,
  notifications,
  onMarkAllRead,
  onOpenNotification,
}: Props) {
  const [items, setItems] = useState<NotificationItem[]>(
    notifications ?? DEMO_NOTIFICATIONS
  );

  useEffect(() => {
    if (notifications) setItems(notifications);
  }, [notifications]);

  const unreadCount = items.filter((item) => item.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
    onMarkAllRead?.();
  };

  const open = (notification: NotificationItem) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, unread: false } : item
      )
    );
    onOpenNotification?.(notification);
  };

  return (
    <div
      className="absolute inset-0 overflow-y-auto bg-background"
      style={{ paddingBottom: "90px", scrollbarWidth: "none" }}
    >
      {/* CABEÇALHO */}
      <div className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-primary/20 via-primary/15 to-primary/5 px-5 pb-6 pt-12">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/30 dark:bg-white/5" />
        <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-white/20 dark:bg-white/5" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card shadow-md transition-all active:scale-95"
              aria-label="Voltar"
            >
              <ArrowLeft size={20} className="text-primary" aria-hidden="true" />
            </button>

            <div className="flex-1">
              <p className="text-xs font-bold text-primary">Central de avisos</p>

              <h1
                className="mt-0.5 text-2xl font-extrabold text-foreground"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Notificações
              </h1>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card shadow-md">
              <Bell size={20} className="text-primary" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-card/80 px-4 py-3 backdrop-blur-sm">
            <div>
              <p className="text-sm font-extrabold text-foreground" aria-live="polite">
                {unreadCount}{" "}
                {unreadCount === 1 ? "notificação não lida" : "notificações não lidas"}
              </p>

              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Confira as novidades da sua conta
              </p>
            </div>

            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-1.5 text-[10px] font-extrabold text-primary disabled:opacity-40"
            >
              <CheckCheck size={14} aria-hidden="true" />
              Marcar todas
            </button>
          </div>
        </div>
      </div>

      {/* CONTEÚDO */}
      <div className="px-4 pt-5">
        {items.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-border bg-card px-6 py-12 text-center">
            <Bell size={24} className="mx-auto text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-extrabold text-foreground">
              Nenhuma notificação
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Pedidos, mensagens e pagamentos aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
            {items.map((notification, index) => (
              <button
                type="button"
                key={notification.id}
                onClick={() => open(notification)}
                className={`flex w-full items-start gap-3 p-4 text-left transition-colors active:bg-primary/10 ${
                  index !== items.length - 1 ? "border-b border-border" : ""
                } ${notification.unread ? "bg-primary/5" : "bg-card"}`}
              >
                <div
                  className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl ${ICON_STYLES[notification.type]}`}
                >
                  {ICONS[notification.type]}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-extrabold text-foreground">
                      {notification.title}
                    </p>

                    {notification.unread && (
                      <>
                        <span
                          className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Não lida</span>
                      </>
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {notification.description}
                  </p>

                  <p className="mt-2 text-[10px] font-semibold text-muted-foreground/80">
                    {notification.time}
                  </p>
                </div>

                <ChevronRight
                  size={16}
                  className="mt-2 flex-shrink-0 text-muted-foreground/50"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        )}

        {items.length > 0 && unreadCount === 0 && (
          <div className="flex items-center justify-center gap-2 py-6">
            <Bell size={14} className="text-muted-foreground/60" aria-hidden="true" />
            <p className="text-[10px] font-semibold text-muted-foreground">
              Você está em dia com suas notificações
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
