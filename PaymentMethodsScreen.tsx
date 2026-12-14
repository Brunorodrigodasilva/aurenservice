import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  Check,
  CreditCard,
  Plus,
  Shield,
  Trash2,
  Wallet,
  X,
  Zap,
} from "lucide-react";

export type PaymentMethod = {
  id: string;
  type: "card" | "pix" | "wallet";
  title: string;
  description: string;
  lastFour?: string;
  holderName?: string;
  pixKey?: string;
  brand?: string;
};

interface PaymentMethodsScreenProps {
  onBack: () => void;
  methods: PaymentMethod[];
  walletBalance: number;
  onTopUpDemo: (amount: number) => void;
  onAddMethod: (method: PaymentMethod) => void;
  onRemoveMethod: (id: string) => void;
  onSelectMethod?: (method: PaymentMethod | null) => void;
}

type ModalType = "pix" | "card" | null;

const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

const validarLuhn = (numero: string) => {
  const digits = somenteDigitos(numero);
  if (digits.length < 13 || digits.length > 19) return false;

  let soma = 0;
  let dobrar = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (dobrar) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    soma += n;
    dobrar = !dobrar;
  }

  return soma % 10 === 0;
};

const detectarBandeira = (numero: string) => {
  const n = somenteDigitos(numero);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "American Express";
  if (/^6(?:011|5)/.test(n)) return "Discover";
  return "Cartão";
};

const formatarNumeroCartao = (valor: string) =>
  somenteDigitos(valor)
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatarValidade = (valor: string) => {
  const digits = somenteDigitos(valor).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const validadeEhValida = (valor: string) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(valor);
  if (!match) return false;

  const mes = Number(match[1]);
  const ano = 2000 + Number(match[2]);
  if (mes < 1 || mes > 12) return false;

  const hoje = new Date();
  const limite = new Date(ano, mes, 1);
  return limite > new Date(hoje.getFullYear(), hoje.getMonth(), 1);
};

export default function PaymentMethodsScreen({
  onBack,
  methods,
  walletBalance,
  onTopUpDemo,
  onAddMethod,
  onRemoveMethod,
  onSelectMethod,
}: PaymentMethodsScreenProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>(
    methods[0]?.id ?? ""
  );
  const [modal, setModal] = useState<ModalType>(null);
  const [methodToRemove, setMethodToRemove] = useState<PaymentMethod | null>(null);
  const [feedback, setFeedback] = useState("");
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpValue, setTopUpValue] = useState("");
  const [topUpError, setTopUpError] = useState("");

  const [pixKey, setPixKey] = useState("");
  const [pixHolder, setPixHolder] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const selected = useMemo(
    () => methods.find((method) => method.id === selectedMethod) ?? null,
    [methods, selectedMethod]
  );

  useEffect(() => {
    if (selectedMethod && methods.some((method) => method.id === selectedMethod)) {
      return;
    }
    setSelectedMethod(methods[0]?.id ?? "");
  }, [methods, selectedMethod]);

  useEffect(() => {
    onSelectMethod?.(selected);
  }, [selected, onSelectMethod]);

  const selecionarMetodo = (method: PaymentMethod) => {
    setSelectedMethod(method.id);
    setFeedback(`${method.title} selecionado.`);
  };

  const getIcon = (type: PaymentMethod["type"]) => {
    if (type === "pix") return <Zap size={20} className="text-green-600" />;
    if (type === "wallet") return <Wallet size={20} className="text-purple-600" />;
    return <CreditCard size={20} className="text-blue-600" />;
  };

  const abrirPix = () => {
    const existente = methods.find((method) => method.type === "pix");
    setPixKey(existente?.pixKey ?? "");
    setPixHolder(existente?.holderName ?? "");
    setFeedback("");
    setModal("pix");
  };

  const salvarPix = () => {
    const chave = pixKey.trim();
    const titular = pixHolder.trim();

    if (!chave || !titular) {
      setFeedback("Informe a chave Pix e o nome do titular.");
      return;
    }

    const existente = methods.find((method) => method.type === "pix");
    if (existente) onRemoveMethod(existente.id);

    const novoMetodo: PaymentMethod = {
      id: `pix-${Date.now()}`,
      type: "pix",
      title: "PIX",
      description: `Chave: ${chave}`,
      pixKey: chave,
      holderName: titular,
    };

    onAddMethod(novoMetodo);
    setSelectedMethod(novoMetodo.id);
    setModal(null);
    setFeedback("Chave Pix salva com sucesso.");
  };

  const abrirCartao = () => {
    setCardNumber("");
    setCardHolder("");
    setCardExpiry("");
    setCardCvv("");
    setFeedback("");
    setModal("card");
  };

  const salvarCartao = () => {
    const numero = somenteDigitos(cardNumber);
    const titular = cardHolder.trim();
    const cvv = somenteDigitos(cardCvv);

    if (!validarLuhn(numero)) {
      setFeedback("Informe um número de cartão válido.");
      return;
    }
    if (titular.length < 3) {
      setFeedback("Informe o nome do titular do cartão.");
      return;
    }
    if (!validadeEhValida(cardExpiry)) {
      setFeedback("Informe uma validade válida no formato MM/AA.");
      return;
    }
    if (cvv.length < 3 || cvv.length > 4) {
      setFeedback("Informe um CVV válido.");
      return;
    }

    const lastFour = numero.slice(-4);
    const brand = detectarBandeira(numero);
    const novoMetodo: PaymentMethod = {
      id: `card-${Date.now()}`,
      type: "card",
      title: `${brand} •••• ${lastFour}`,
      description: `${cardExpiry} • ${titular}`,
      lastFour,
      holderName: titular,
      brand,
    };

    // O número completo e o CVV não são armazenados no estado permanente.
    onAddMethod(novoMetodo);
    setSelectedMethod(novoMetodo.id);
    setModal(null);
    setCardNumber("");
    setCardCvv("");
    setFeedback("Cartão adicionado com sucesso.");
  };

  const adicionarCarteira = () => {
    const existente = methods.find((method) => method.type === "wallet");
    if (existente) {
      selecionarMetodo(existente);
      return;
    }

    const novoMetodo: PaymentMethod = {
      id: `wallet-${Date.now()}`,
      type: "wallet",
      title: "Carteira AurenService",
      description: "Saldo disponível: R$ 0,00",
    };

    onAddMethod(novoMetodo);
    setSelectedMethod(novoMetodo.id);
    setFeedback("Carteira AurenService ativada.");
  };

  const confirmarRecargaDemo = () => {
    const bruto = topUpValue.trim();
    const amount = Number(bruto.replace(",", "."));
    if (!/^\d{1,5}([,.]\d{1,2})?$/.test(bruto) || !Number.isFinite(amount) || amount < 1 || amount > 1000) {
      setTopUpError("Informe um valor entre R$ 1,00 e R$ 1.000,00.");
      return;
    }
    onTopUpDemo(Math.round(amount * 100) / 100);
    setTopUpOpen(false);
    setTopUpValue("");
    setTopUpError("");
    setFeedback(`Saldo de teste de ${amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} adicionado. Nenhum pagamento foi realizado.`);
  };

  const confirmarRemocao = () => {
    if (!methodToRemove) return;

    const id = methodToRemove.id;
    const index = methods.findIndex((method) => method.id === id);
    const proximo = methods[index + 1] ?? methods[index - 1] ?? null;

    onRemoveMethod(id);

    if (selectedMethod === id) {
      setSelectedMethod(proximo?.id ?? "");
    }

    setFeedback(`${methodToRemove.title} removido.`);
    setMethodToRemove(null);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
      <div className="flex items-center gap-3 px-4 pt-14 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-all"
          aria-label="Voltar"
        >
          <ArrowLeft size={18} className="text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-foreground">Formas de pagamento</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Gerencie seus métodos de pagamento</p>
        </div>
      </div>

      <div className="px-4 pb-10 space-y-5">
        {feedback && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs font-semibold text-foreground">
            {feedback}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest">Métodos cadastrados</p>
            <span className="text-[10px] text-muted-foreground">
              {methods.length} método{methods.length !== 1 ? "s" : ""}
            </span>
          </div>

          {methods.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
                <CreditCard size={20} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-bold text-foreground mt-3">Nenhum método cadastrado</p>
              <p className="text-xs text-muted-foreground mt-1">Adicione uma forma de pagamento para agilizar seus próximos pagamentos.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {methods.map((method) => {
                const isSelected = selectedMethod === method.id;
                return (
                  <div
                    key={method.id}
                    className={`bg-card rounded-3xl border-2 p-4 transition-all ${isSelected ? "border-primary" : "border-border"}`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => selecionarMetodo(method)}
                        className="flex flex-1 items-center gap-3 text-left min-w-0"
                      >
                        <div className="w-11 h-11 rounded-2xl bg-muted flex items-center justify-center flex-shrink-0">
                          {getIcon(method.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm text-foreground truncate">{method.title}</p>
                            {isSelected && (
                              <span className="text-[9px] font-extrabold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex-shrink-0">Selecionado</span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground break-words">
                            {method.type === "wallet"
                              ? `Saldo de teste: ${walletBalance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`
                              : method.description}
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? "border-primary bg-primary" : "border-border"}`}>
                          {isSelected && <Check size={11} className="text-white" />}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMethodToRemove(method)}
                        className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0 active:scale-95 transition-all"
                        aria-label={`Remover ${method.title}`}
                      >
                        <Trash2 size={15} className="text-red-500" />
                      </button>
                    </div>
                    {method.type === "wallet" && (
                      <button
                        type="button"
                        onClick={() => { setTopUpError(""); setTopUpOpen(true); }}
                        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground active:scale-95"
                      >
                        <Plus size={16} /> Adicionar saldo
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={abrirPix}
          className="w-full flex items-center gap-3 bg-card rounded-3xl border border-border p-4 text-left hover:bg-muted/40 active:scale-[0.99] transition-all"
        >
          <div className="w-11 h-11 rounded-2xl bg-green-100 flex items-center justify-center">
            <Zap size={20} className="text-green-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-foreground">PIX</p>
            <p className="text-xs text-muted-foreground">
              {methods.some((method) => method.type === "pix") ? "Editar chave Pix" : "Adicionar chave Pix"}
            </p>
          </div>
          <Plus size={18} className="text-primary" />
        </button>

        <button
          type="button"
          onClick={adicionarCarteira}
          className="w-full flex items-center gap-3 bg-card rounded-3xl border border-border p-4 text-left hover:bg-muted/40 active:scale-[0.99] transition-all"
        >
          <div className="w-11 h-11 rounded-2xl bg-purple-100 flex items-center justify-center">
            <Wallet size={20} className="text-purple-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-foreground">Carteira AurenService</p>
            <p className="text-xs text-muted-foreground">
              {methods.some((method) => method.type === "wallet") ? "Selecionar carteira" : "Ativar carteira"}
            </p>
          </div>
          <Plus size={18} className="text-primary" />
        </button>

        <button
          type="button"
          onClick={abrirCartao}
          className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-bold active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Adicionar cartão
        </button>

        <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-2xl p-3.5">
          <Shield size={14} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-blue-700">
            O frontend mantém apenas dados mascarados do cartão. Em produção, número e CVV devem ser tokenizados pelo provedor de pagamento e nunca salvos diretamente no AurenService.
          </p>
        </div>
      </div>

      {topUpOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 px-5" onClick={() => setTopUpOpen(false)}>
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-5 shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="wallet-topup-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="wallet-topup-title" className="text-lg font-extrabold text-foreground">Adicionar saldo</h2>
              <button type="button" onClick={() => setTopUpOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-muted" aria-label="Fechar"><X size={17} /></button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Escolha um valor para experimentar a carteira no protótipo.</p>
            <div className="mt-4 flex gap-2">
              {[20, 50, 100].map((valor) => (
                <button key={valor} type="button" onClick={() => { setTopUpValue(String(valor)); setTopUpError(""); }} className="flex-1 rounded-xl border border-border bg-muted/40 px-2 py-2 text-sm font-bold text-foreground">R$ {valor}</button>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-bold text-foreground">Valor (R$)</span>
              <input type="text" inputMode="decimal" value={topUpValue} onChange={(event) => { setTopUpValue(event.target.value); setTopUpError(""); }} placeholder="Ex.: 30,00" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
            </label>
            {topUpError && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{topUpError}</p>}
            <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">Simulação de frontend. Nenhum Pix ou cartão será cobrado. A recarga real depende da confirmação de pagamento pelo backend.</p>
            <button type="button" onClick={confirmarRecargaDemo} className="mt-4 w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground active:scale-[0.98]">Adicionar saldo de teste</button>
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center px-5" onClick={() => setModal(null)}>
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-foreground">{modal === "pix" ? "Cadastrar Pix" : "Adicionar cartão"}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Preencha os dados abaixo.</p>
              </div>
              <button type="button" onClick={() => setModal(null)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center" aria-label="Fechar">
                <X size={17} />
              </button>
            </div>

            {modal === "pix" ? (
              <div className="mt-5 space-y-3">
                <label className="block">
                  <span className="text-xs font-bold text-foreground">Chave Pix</span>
                  <input value={pixKey} onChange={(e) => setPixKey(e.target.value)} placeholder="CPF, e-mail, telefone ou chave aleatória" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-foreground">Titular</span>
                  <input value={pixHolder} onChange={(e) => setPixHolder(e.target.value)} placeholder="Nome do titular" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </label>
                <button type="button" onClick={salvarPix} className="w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground active:scale-[0.98]">Salvar Pix</button>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <label className="block">
                  <span className="text-xs font-bold text-foreground">Número do cartão</span>
                  <input inputMode="numeric" autoComplete="cc-number" value={cardNumber} onChange={(e) => setCardNumber(formatarNumeroCartao(e.target.value))} placeholder="0000 0000 0000 0000" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-foreground">Nome no cartão</span>
                  <input autoComplete="cc-name" value={cardHolder} onChange={(e) => setCardHolder(e.target.value)} placeholder="Nome do titular" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-bold text-foreground">Validade</span>
                    <input inputMode="numeric" autoComplete="cc-exp" value={cardExpiry} onChange={(e) => setCardExpiry(formatarValidade(e.target.value))} placeholder="MM/AA" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-foreground">CVV</span>
                    <input inputMode="numeric" autoComplete="cc-csc" value={cardCvv} onChange={(e) => setCardCvv(somenteDigitos(e.target.value).slice(0, 4))} placeholder="123" className="mt-1 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                  </label>
                </div>
                <button type="button" onClick={salvarCartao} className="w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground active:scale-[0.98]">Adicionar cartão</button>
              </div>
            )}
          </div>
        </div>
      )}

      {methodToRemove && (
        <div className="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center px-5" onClick={() => setMethodToRemove(null)}>
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <h2 className="text-lg font-extrabold text-foreground">Remover método?</h2>
            <p className="mt-2 text-sm text-muted-foreground">{methodToRemove.title} será removido das suas formas de pagamento.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setMethodToRemove(null)} className="rounded-2xl bg-muted py-3 text-sm font-bold text-foreground">Cancelar</button>
              <button type="button" onClick={confirmarRemocao} className="rounded-2xl bg-red-600 py-3 text-sm font-bold text-white">Remover</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
