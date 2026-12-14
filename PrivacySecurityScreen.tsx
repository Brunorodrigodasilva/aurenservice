import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Database,
  Download,
  FileText,
  KeyRound,
  Lock,
  LockKeyhole,
  LogOut,
  ShieldCheck,
  Smartphone,
  UserX,
  X,
} from "lucide-react";

type PrivacySecurityScreenProps = {
  onBack: () => void;
  onChangePassword?: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => void | Promise<void>;
  onDeleteAccount?: () => void | Promise<void>;
  onDownloadData?: () => unknown | Promise<unknown>;
  onLogoutDevice?: (deviceId: string) => void | Promise<void>;
  accountData?: {
    name?: string;
    email?: string;
    phone?: string;
    accountType?: string;
  };
  activityData?: {
    completedServices?: number;
    interactions?: number;
    lastAccess?: string;
  };
  connectedDevices?: {
    id: string;
    name: string;
    details?: string;
    current?: boolean;
  }[];
};

type PrivacySection =
  | "main"
  | "password"
  | "changePassword"
  | "devices"
  | "verification"
  | "securityReview"
  | "data"
  | "personalData"
  | "activity"
  | "download";

export default function PrivacySecurityScreen({
  onBack,
  onChangePassword,
  onDeleteAccount,
  onDownloadData,
  onLogoutDevice,
  accountData,
  activityData,
  connectedDevices,
}: PrivacySecurityScreenProps) {
  const [activeSection, setActiveSection] = useState<PrivacySection>("main");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const defaultDevice = useMemo(
    () => [
      {
        id: "current-browser",
        name: "Navegador atual",
        details:
          typeof navigator !== "undefined"
            ? navigator.userAgent
            : "Sessão atual",
        current: true,
      },
    ],
    []
  );

  const [devices, setDevices] = useState(connectedDevices ?? defaultDevice);

  useEffect(() => {
    if (connectedDevices) setDevices(connectedDevices);
  }, [connectedDevices]);

  const sectionTitle: Record<PrivacySection, [string, string]> = {
    main: ["Privacidade e segurança", "Controle seus dados e sua conta"],
    password: ["Senha e acesso", "Gerencie a proteção da sua conta"],
    changePassword: ["Alterar senha", "Atualize sua credencial de acesso"],
    devices: ["Dispositivos conectados", "Gerencie as sessões da sua conta"],
    verification: ["Verificação de segurança", "Confira a proteção da sua conta"],
    securityReview: ["Revisão de segurança", "Confira os principais pontos da conta"],
    data: ["Seus dados", "Informações associadas à sua conta"],
    personalData: ["Dados pessoais", "Informações básicas da conta"],
    activity: ["Atividade", "Serviços, interações e acessos"],
    download: ["Baixar meus dados", "Solicite uma cópia das suas informações"],
  };

  const voltarSecao = () => {
    setFeedback("");
    if (["changePassword", "devices"].includes(activeSection)) {
      setActiveSection("password");
      return;
    }
    if (activeSection === "securityReview") {
      setActiveSection("verification");
      return;
    }
    if (["personalData", "activity"].includes(activeSection)) {
      setActiveSection("data");
      return;
    }
    setActiveSection("main");
  };

  const renderHeader = () => {
    const [title, description] = sectionTitle[activeSection];
    const isMain = activeSection === "main";

    return (
      <div className="flex items-center gap-3 px-4 pt-14 pb-4">
        <button
          type="button"
          onClick={isMain ? onBack : voltarSecao}
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center hover:bg-muted/80 active:scale-95 transition-all"
          aria-label="Voltar"
        >
          <ArrowLeft size={18} className="text-foreground" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-foreground">{title}</h1>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
    );
  };

  const executarTrocaSenha = async () => {
    setFeedback("");

    if (!currentPassword.trim()) {
      setFeedback("Informe sua senha atual.");
      return;
    }
    if (newPassword.length < 8) {
      setFeedback("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setFeedback("Use pelo menos uma letra e um número na nova senha.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback("A confirmação da nova senha não confere.");
      return;
    }

    if (!onChangePassword) {
      setFeedback("O formulário está pronto, mas a troca real de senha precisa ser ligada ao sistema de autenticação do backend.");
      return;
    }

    try {
      setBusy(true);
      await onChangePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback("Senha atualizada com sucesso.");
    } catch {
      setFeedback("Não foi possível alterar a senha. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  const encerrarSessao = async (deviceId: string) => {
    if (!onLogoutDevice) {
      setFeedback("A tela de dispositivos está pronta, mas encerrar uma sessão real precisa ser ligado ao backend/autenticação.");
      return;
    }

    try {
      setBusy(true);
      await onLogoutDevice(deviceId);
      setDevices((prev) => prev.filter((device) => device.id !== deviceId));
      setFeedback("Sessão encerrada.");
    } catch {
      setFeedback("Não foi possível encerrar essa sessão.");
    } finally {
      setBusy(false);
    }
  };

  const baixarDados = async () => {
    try {
      setBusy(true);
      const externalData = onDownloadData ? await onDownloadData() : undefined;
      const payload =
        externalData ??
        {
          exportedAt: new Date().toISOString(),
          account: accountData ?? {},
          activity: activityData ?? {},
          note: "Exportação local do frontend. Dados completos dependem do backend.",
        };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `aurenservice-dados-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setFeedback("Arquivo de dados gerado.");
    } catch {
      setFeedback("Não foi possível gerar o arquivo de dados.");
    } finally {
      setBusy(false);
    }
  };

  const excluirConta = async () => {
    if (!onDeleteAccount) {
      setShowDeleteModal(false);
      setFeedback("A tela está pronta, mas a exclusão real da conta precisa ser ligada ao backend/autenticação.");
      return;
    }

    try {
      setBusy(true);
      await onDeleteAccount();
      setShowDeleteModal(false);
      setFeedback("Solicitação de exclusão concluída.");
    } catch {
      setFeedback("Não foi possível excluir a conta.");
    } finally {
      setBusy(false);
    }
  };

  const CardButton = ({
    icon,
    title,
    description,
    onClick,
  }: {
    icon: ReactNode;
    title: string;
    description: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left hover:bg-muted/40 active:scale-[0.99] transition-all"
    >
      <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <ChevronRight size={16} className="text-muted-foreground" />
    </button>
  );

  const feedbackBox = feedback ? (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3 text-xs font-semibold text-foreground">
      {feedback}
    </div>
  ) : null;

  if (activeSection === "changePassword") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          {feedbackBox}
          <label className="block">
            <span className="text-xs font-bold text-foreground">Senha atual</span>
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-foreground">Nova senha</span>
            <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-foreground">Confirmar nova senha</span>
            <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </label>
          <button type="button" onClick={executarTrocaSenha} disabled={busy} className="w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">Salvar nova senha</button>
        </div>
      </div>
    );
  }

  if (activeSection === "devices") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          {feedbackBox}
          {devices.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">Nenhum dispositivo conectado.</div>
          ) : (
            devices.map((device) => (
              <div key={device.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  <Smartphone size={18} className="mt-0.5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{device.name}</p>
                      {device.current && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary">Atual</span>}
                    </div>
                    {device.details && <p className="mt-1 break-words text-xs text-muted-foreground">{device.details}</p>}
                  </div>
                </div>
                <button type="button" onClick={() => encerrarSessao(device.id)} disabled={busy} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 py-3 text-xs font-bold text-red-600 disabled:opacity-50">
                  <LogOut size={15} /> Encerrar sessão
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (activeSection === "password") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          {feedbackBox}
          <CardButton icon={<KeyRound size={18} />} title="Alterar senha" description="Atualize sua senha para manter sua conta protegida." onClick={() => setActiveSection("changePassword")} />
          <CardButton icon={<Smartphone size={18} />} title="Dispositivos conectados" description="Veja e encerre sessões associadas à sua conta." onClick={() => setActiveSection("devices")} />
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
            <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-300">Nunca compartilhe sua senha com outras pessoas.</p>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === "securityReview") {
    const checks = [
      ["Integração de alteração de senha", Boolean(onChangePassword)],
      ["Integração de exclusão de conta", Boolean(onDeleteAccount)],
    ] as const;

    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          {checks.map(([label, ok]) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <ShieldCheck size={18} className={ok ? "text-emerald-600" : "text-amber-500"} />
              <div className="flex-1"><p className="text-sm font-bold text-foreground">{label}</p><p className="text-xs text-muted-foreground">{ok ? "OK" : "Integração pendente"}</p></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSection === "verification") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400" />
              <div><p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Verificação disponível</p><p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">Confira os itens abaixo para identificar integrações pendentes.</p></div>
            </div>
          </div>
          <CardButton icon={<LockKeyhole size={18} />} title="Revisão de segurança" description="Verifique suas configurações de acesso e privacidade." onClick={() => setActiveSection("securityReview")} />
        </div>
      </div>
    );
  }

  if (activeSection === "personalData") {
    const rows = [
      ["Nome", accountData?.name ?? "Não informado"],
      ["E-mail", accountData?.email ?? "Não informado"],
      ["Telefone", accountData?.phone ?? "Não informado"],
      ["Tipo de conta", accountData?.accountType ?? "Não informado"],
    ];

    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
              <p className="mt-1 break-words text-sm font-semibold text-foreground">{value}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSection === "activity") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="grid grid-cols-2 gap-3 px-4 pb-24">
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-2xl font-extrabold text-foreground">{activityData?.completedServices ?? 0}</p><p className="mt-1 text-xs text-muted-foreground">Serviços concluídos</p></div>
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-2xl font-extrabold text-foreground">{activityData?.interactions ?? 0}</p><p className="mt-1 text-xs text-muted-foreground">Interações</p></div>
          <div className="col-span-2 rounded-2xl border border-border bg-card p-4"><p className="text-xs font-bold text-foreground">Último acesso</p><p className="mt-1 text-xs text-muted-foreground">{activityData?.lastAccess ?? "Não informado"}</p></div>
        </div>
      </div>
    );
  }

  if (activeSection === "data") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          <CardButton icon={<Database size={18} />} title="Dados pessoais" description="Nome, e-mail e informações da sua conta." onClick={() => setActiveSection("personalData")} />
          <CardButton icon={<FileText size={18} />} title="Atividade" description="Serviços, interações e histórico da conta." onClick={() => setActiveSection("activity")} />
        </div>
      </div>
    );
  }

  if (activeSection === "download") {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
        {renderHeader()}
        <div className="px-4 pb-24 space-y-3">
          {feedbackBox}
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center"><Download size={18} className="text-primary" /></div>
              <div className="flex-1"><p className="text-sm font-bold text-foreground">Solicitar meus dados</p><p className="mt-0.5 text-xs text-muted-foreground">Gere uma cópia das informações disponíveis.</p></div>
            </div>
            <button type="button" onClick={baixarDados} disabled={busy} className="mt-4 w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">Gerar arquivo</button>
          </div>
          <div className="rounded-2xl bg-muted/50 p-4"><p className="text-xs leading-relaxed text-muted-foreground">Sem backend, o arquivo contém apenas dados disponíveis no frontend. Quando a API estiver conectada, use <strong>onDownloadData</strong> para incluir todo o histórico da conta.</p></div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
      {renderHeader()}
      <div className="px-4 pb-24 space-y-2">
        {feedbackBox}

        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center"><ShieldCheck size={18} className="text-primary" /></div>
            <div><p className="text-sm font-bold text-foreground">Segurança da conta</p><p className="text-xs text-muted-foreground">Proteja o acesso à sua conta</p></div>
          </div>
          <button type="button" onClick={() => setActiveSection("password")} className="w-full flex items-center gap-3 rounded-2xl bg-muted/50 p-3 text-left hover:bg-muted active:scale-[0.99] transition-all">
            <Lock size={17} className="text-primary" /><div className="flex-1"><p className="text-sm font-semibold text-foreground">Senha e acesso</p><p className="text-xs text-muted-foreground">Gerencie senha e sessões</p></div><ChevronRight size={15} className="text-muted-foreground" />
          </button>
          <button type="button" onClick={() => setActiveSection("verification")} className="mt-2 w-full flex items-center gap-3 rounded-2xl bg-muted/50 p-3 text-left hover:bg-muted active:scale-[0.99] transition-all">
            <LockKeyhole size={17} className="text-primary" /><div className="flex-1"><p className="text-sm font-semibold text-foreground">Verificação de segurança</p><p className="text-xs text-muted-foreground">Revise as configurações importantes</p></div><ChevronRight size={15} className="text-muted-foreground" />
          </button>
        </div>

        <CardButton icon={<Database size={17} />} title="Seus dados" description="Consulte os dados associados à sua conta" onClick={() => setActiveSection("data")} />
        <CardButton icon={<Download size={17} />} title="Baixar meus dados" description="Gere uma cópia das suas informações" onClick={() => setActiveSection("download")} />

        <button type="button" onClick={() => setShowDeleteModal(true)} className="w-full flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-left hover:bg-red-100 active:scale-[0.99] transition-all dark:border-red-900/50 dark:bg-red-950/20 dark:hover:bg-red-950/40">
          <div className="w-10 h-10 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center"><UserX size={17} className="text-red-600" /></div><div className="flex-1"><p className="text-sm font-bold text-red-600">Excluir minha conta</p><p className="mt-0.5 text-xs text-red-400">Essa ação requer confirmação</p></div><ChevronRight size={15} className="text-red-300" />
        </button>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center px-5" onClick={() => setShowDeleteModal(false)}>
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-2xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center"><AlertTriangle size={20} className="text-red-600" /></div><div><h2 className="text-lg font-extrabold text-foreground">Excluir conta?</h2><p className="mt-0.5 text-xs text-muted-foreground">Essa ação precisa da sua confirmação.</p></div></div>
              <button type="button" onClick={() => setShowDeleteModal(false)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center" aria-label="Fechar"><X size={17} className="text-muted-foreground" /></button>
            </div>
            <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4 dark:border-red-900/40 dark:bg-red-950/20"><p className="text-sm font-bold text-red-700 dark:text-red-300">Tem certeza que deseja excluir sua conta?</p><p className="mt-2 text-xs leading-relaxed text-red-600/80 dark:text-red-300/80">A exclusão definitiva deve remover dados e encerrar sessões no backend.</p></div>
            <div className="mt-5 flex gap-3"><button type="button" onClick={() => setShowDeleteModal(false)} className="flex-1 rounded-2xl bg-muted py-3 text-sm font-bold text-foreground">Cancelar</button><button type="button" onClick={excluirConta} disabled={busy} className="flex-1 rounded-2xl bg-red-600 py-3 text-sm font-bold text-white disabled:opacity-50">Excluir conta</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
