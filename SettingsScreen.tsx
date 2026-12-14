import { useState, type ElementType } from "react";
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  LogOut,
  Moon,
  Repeat2,
  ShieldCheck,
} from "lucide-react";

/** Telas que as Configurações sabem abrir. O `Screen` do App aceita estes valores. */
export type SettingsNavTarget = "paymentMethods" | "privacySecurity";

type SettingsRowProps = {
  icon: ElementType;
  title: string;
  description: string;
  onClick: () => void;
};

function SettingsRow({ icon: Icon, title, description, onClick }: SettingsRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4 transition-all active:scale-[0.99]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Icon size={19} className="text-primary" aria-hidden="true" />
        </div>

        <div className="min-w-0 text-left">
          <p className="text-sm font-bold text-foreground">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>

      <ChevronRight
        size={18}
        className="flex-shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </button>
  );
}

function SettingsScreen({
  onBack,
  dark,
  onToggleDark,
  onLogout,
  onModeSwitch,
  onNav,
  version = "1.0.0",
}: {
  onBack: () => void;
  dark: boolean;
  onToggleDark: () => void;
  onLogout: () => void;
  onModeSwitch: () => void;
  onNav: (screen: SettingsNavTarget) => void;
  version?: string;
}) {
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  return (
    <div className="absolute inset-0 overflow-y-auto bg-background">
      <div className="px-4 pb-10 pt-14">
        {/* HEADER */}
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted transition-all active:scale-95"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} className="text-foreground" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg font-extrabold text-foreground">Configurações</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Gerencie sua conta e preferências
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* MODO ESCURO */}
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            onClick={onToggleDark}
            className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4 transition-all active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Moon size={19} className="text-primary" aria-hidden="true" />
              </div>

              <div className="min-w-0 text-left">
                <p className="text-sm font-bold text-foreground">Modo escuro</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {dark ? "O modo escuro está ativado" : "O modo escuro está desativado"}
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className={`relative h-6 w-12 flex-shrink-0 rounded-full border transition-colors ${
                dark ? "border-primary bg-primary" : "border-border bg-muted-foreground/30"
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  dark ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </div>
          </button>

          <SettingsRow
            icon={CreditCard}
            title="Métodos de pagamento"
            description="Gerencie seus cartões e formas de pagamento"
            onClick={() => onNav("paymentMethods")}
          />

          <SettingsRow
            icon={ShieldCheck}
            title="Privacidade e segurança"
            description="Proteção, senha e dados da sua conta"
            onClick={() => onNav("privacySecurity")}
          />

          <SettingsRow
            icon={Repeat2}
            title="Trocar modo"
            description="Alternar entre Cliente e Prestador"
            onClick={onModeSwitch}
          />
        </div>

        {/* SAIR */}
        <div className="mt-6">
          {confirmingLogout ? (
            <div
              role="alertdialog"
              aria-label="Confirmar saída"
              className="rounded-2xl border border-red-100 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20"
            >
              <p className="text-sm font-bold text-red-600 dark:text-red-400">
                Deseja sair da conta?
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingLogout(false)}
                  className="rounded-xl border border-border bg-card py-3 text-sm font-bold text-foreground"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-xl bg-red-600 py-3 text-sm font-bold text-white"
                >
                  Sair
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingLogout(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-bold text-red-600 transition-all active:scale-[0.98] dark:border-red-900 dark:bg-red-950/20 dark:text-red-400"
            >
              <LogOut size={18} aria-hidden="true" />
              Sair da conta
            </button>
          )}
        </div>

        <p className="mt-6 text-center text-[10px] text-muted-foreground">
          AurenService • Versão {version}
        </p>
      </div>
    </div>
  );
}

export default SettingsScreen;
