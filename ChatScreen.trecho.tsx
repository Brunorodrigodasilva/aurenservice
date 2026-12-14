import type { PedidoPagamento } from "./figma/pagamentoOrcamento(1)";
import {
  validarCondicoes,
  parcelasEmCentavos,
} from "./figma/pagamentoOrcamento(1)";
import { useState } from "react";
import { ArrowLeft, Camera, CheckCircle2, Clock3, FileText, MapPinned, Search, Send, ShieldCheck, Star, X } from "lucide-react";
import {
  canClientComplete,
  createServiceKey,
  markClientCompleted,
  type ServiceCompletionMap,
  type ServiceCompletionPayload,
} from "./figma/serviceCompletion";
import {
  canClientSeeProvider,
  createTrackingKey,
  type ServiceTrackingMap,
} from "./figma/serviceTracking";

function ChatScreen({
  proId,
  professional,
  onBack,
  onPay,
  completionRecords,
  onClientComplete,
  onSubmitRating,
  trackingRecords,
  onOpenTracking,
}: {
  proId: number;
  professional?: {
    id: number;
    name: string;
    photo: string;
  };
  onBack: () => void;
  onPay: (data: PedidoPagamento) => void;
  completionRecords?: ServiceCompletionMap;
  onClientComplete?: (payload: ServiceCompletionPayload) => void;
  onSubmitRating?: (payload: {
    providerId: number;
    serviceName: string;
    rating: number;
  }) => void;
  trackingRecords?: ServiceTrackingMap;
  onOpenTracking?: (serviceName: string) => void;
}) {
  const pro = professional?.id === proId ? professional : undefined;

  type OrcamentoStatus =
    | "aguardando_aprovacao"
    | "aprovado"
    | "recusado"
    | "substituido";

  type Orcamento = {
    id: number;
    versao: number;
    servico: string;
    descricao: string;
    materiais: number;
    maoDeObra: number;
    desconto: number;
    valorTotal: number;
    prazo: string;
    formaPagamento: string;
    parcelamento: string;
    parcelas?: number;
    entrada?: number;
    pix?: { chave: string; titular: string; demonstracao?: boolean };
    observacoes: string;
    status: OrcamentoStatus;
    dataEnvio: string;
    dataAgendada?: string;
    horarioAgendado?: string;
    enderecoServico?: string;
    localizacaoServico?: { lat: number; lng: number };
  };

  type Message = {
    id: number;
    from: "pro" | "user";
    text: string;
    time: string;
  };

  const [msgs, setMsgs] = useState<Message[]>([
    {
      id: 1,
      from: "pro",
      text: "Olá! Vi seu pedido. Posso ir amanhã às 14h?",
      time: "14:22",
    },
    {
      id: 2,
      from: "user",
      text: "Sim, às 14h está ótimo.",
      time: "14:25",
    },
    {
      id: 3,
      from: "pro",
      text: "São 3 tomadas e troca do disjuntor, certo?",
      time: "14:26",
    },
    {
      id: 4,
      from: "user",
      text: "Isso mesmo.",
      time: "14:28",
    },
    {
      id: 5,
      from: "pro",
      text: "Preparei o orçamento para o serviço.",
      time: "14:30",
    },
  ]);

  const [text, setText] = useState("");
  const [erroPagamento, setErroPagamento] = useState("");

  const [orcamentos, setOrcamentos] =
    useState<Orcamento[]>([
      {
        id: 1,
        versao: 1,
        servico: "Instalação elétrica",
        descricao:
          "Instalação de 3 tomadas e troca do disjuntor.",
        materiais: 150,
        maoDeObra: 130,
        desconto: 0,
        valorTotal: 280,
        prazo: "1 dia",
        formaPagamento:
          "Cartão de crédito",
        parcelamento: "3x no cartão",
        parcelas: 3,
        entrada: 0,
        observacoes:
          "Material incluso no valor.",
        status: "aguardando_aprovacao",
        dataEnvio: "14:30",
        dataAgendada: [
          new Date().getFullYear(),
          String(new Date().getMonth() + 1).padStart(2, "0"),
          String(new Date().getDate()).padStart(2, "0"),
        ].join("-"),
        horarioAgendado: "14:00",
        enderecoServico: "Rua das Flores, 120",
        localizacaoServico: { lat: -27.5954, lng: -48.548 },
      },
    ]);

  const [notificacaoOrcamento, setNotificacaoOrcamento] =
    useState(true);

  const [localCompletionRecords, setLocalCompletionRecords] =
    useState<ServiceCompletionMap>({});

  const [avaliacaoPendente, setAvaliacaoPendente] = useState<{
    serviceKey: string;
    serviceName: string;
  } | null>(null);

  const [avaliacoesEnviadas, setAvaliacoesEnviadas] =
    useState<Record<string, number>>({});

  const completionState = completionRecords ?? localCompletionRecords;

  /* =====================================================
     PROFISSIONAL INVÁLIDO
  ===================================================== */

  if (!pro) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background px-6 text-center">

        <div className="w-16 h-16 rounded-3xl bg-muted flex items-center justify-center">
          <Search
            size={24}
            className="text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-4 text-base font-extrabold text-foreground">
          Profissional não encontrado
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Não foi possível carregar esta conversa.
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 bg-primary text-primary-foreground px-5 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-all"
        >
          Voltar
        </button>

      </div>
    );
  }

  /* =====================================================
     ENVIAR MENSAGEM
  ===================================================== */

  const enviarMensagem = () => {
    const mensagem = text.trim();

    if (!mensagem) {
      return;
    }

    setMsgs((anterior) => [
      ...anterior,
      {
        id: Date.now(),
        from: "user",
        text: mensagem,
        time: new Date().toLocaleTimeString(
          "pt-BR",
          {
            hour: "2-digit",
            minute: "2-digit",
          }
        ),
      },
    ]);

    setText("");
  };

  /* =====================================================
     APROVAR ORÇAMENTO
     
     Aprovação:
     1. altera status;
     2. registra mensagem;
     3. abre pagamento.
  ===================================================== */

  const aprovarOrcamento = (id: number) => {
    const orcamento =
      orcamentos.find(
        (item) => item.id === id
      );

    if (
      !orcamento ||
      orcamento.status !==
        "aguardando_aprovacao"
    ) {
      return;
    }

    const condicoesPagamento = {
      metodo: orcamento.formaPagamento === "Pix" ? "pix" as const : "card" as const,
      parcelas: orcamento.parcelas ?? 1,
      entrada: orcamento.entrada ?? 0,
      pix: orcamento.pix,
    };
    if (!["Pix", "Cartão de crédito"].includes(orcamento.formaPagamento)) {
      setErroPagamento("Peça ao prestador para definir a forma de pagamento."); return;
    }
    const erro = validarCondicoes(orcamento.valorTotal, condicoesPagamento);
    if (erro) { setErroPagamento(erro); return; }
    setErroPagamento("");

    setOrcamentos((anterior) =>
      anterior.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "aprovado",
            }
          : item
      )
    );

    setNotificacaoOrcamento(false);

    setMsgs((anterior) => [
      ...anterior,
      {
        id: Date.now(),
        from: "user",
        text: "Aprovado! Podemos prosseguir com o serviço.",
        time: new Date().toLocaleTimeString(
          "pt-BR",
          {
            hour: "2-digit",
            minute: "2-digit",
          }
        ),
      },
    ]);

    onPay({
      proId: pro.id,
      serviceName: orcamento.servico,
      serviceAmount: orcamento.valorTotal,
      condicoesPagamento,
      serviceAddress: orcamento.enderecoServico,
      serviceLocation: orcamento.localizacaoServico,
      scheduledDate: orcamento.dataAgendada,
      scheduledTime: orcamento.horarioAgendado,
    });
  };

  /* =====================================================
     RECUSAR ORÇAMENTO
  ===================================================== */

  const recusarOrcamento = (id: number) => {
    const orcamento =
      orcamentos.find(
        (item) => item.id === id
      );

    if (
      !orcamento ||
      orcamento.status !==
        "aguardando_aprovacao"
    ) {
      return;
    }

    setOrcamentos((anterior) =>
      anterior.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "recusado",
            }
          : item
      )
    );

    setNotificacaoOrcamento(false);

    setMsgs((anterior) => [
      ...anterior,
      {
        id: Date.now(),
        from: "user",
        text:
          "Não aprovei o orçamento. Podemos conversar sobre o serviço.",
        time: new Date().toLocaleTimeString(
          "pt-BR",
          {
            hour: "2-digit",
            minute: "2-digit",
          }
        ),
      },
    ]);
  };

  /* =====================================================
     CLIENTE CONFIRMA A CONCLUSÃO

     A confirmação não marca o repasse como concluído.
     Ela envia a liberação para aprovação do backend.
  ===================================================== */

  const confirmarServicoConcluido = (id: number) => {
    const orcamento = orcamentos.find((item) => item.id === id);

    if (!orcamento) {
      return;
    }

    const serviceKey = createServiceKey(pro.id, orcamento.servico);
    const registroAtual = completionState[serviceKey];

    if (
      (orcamento.status !== "aprovado" && !registroAtual) ||
      !canClientComplete(registroAtual?.status)
    ) {
      return;
    }

    const payload: ServiceCompletionPayload = {
      providerId: pro.id,
      serviceName: orcamento.servico,
      amount: orcamento.valorTotal,
    };

    if (onClientComplete) {
      onClientComplete(payload);
    } else {
      setLocalCompletionRecords((anterior) => ({
        ...anterior,
        [serviceKey]: markClientCompleted(anterior[serviceKey], payload),
      }));
    }

    setMsgs((anterior) => [
      ...anterior,
      {
        id: Date.now(),
        from: "user",
        text: "Confirmei que o serviço foi concluído. O repasse foi enviado para aprovação.",
        time: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    if (!avaliacoesEnviadas[serviceKey]) {
      setAvaliacaoPendente({
        serviceKey,
        serviceName: orcamento.servico,
      });
    }
  };

  const enviarAvaliacao = (rating: number) => {
    if (!avaliacaoPendente) {
      return;
    }

    onSubmitRating?.({
      providerId: pro.id,
      serviceName: avaliacaoPendente.serviceName,
      rating,
    });

    setAvaliacoesEnviadas((anterior) => ({
      ...anterior,
      [avaliacaoPendente.serviceKey]: rating,
    }));

    setAvaliacaoPendente(null);
  };

  /* =====================================================
     FORMATAÇÃO
  ===================================================== */

  const formatarValor = (
    valor: number
  ) => {
    return valor.toLocaleString(
      "pt-BR",
      {
        style: "currency",
        currency: "BRL",
      }
    );
  };

  /* =====================================================
     STATUS
  ===================================================== */

  const statusOrcamento = (
    status: OrcamentoStatus
  ) => {
    switch (status) {
      case "aguardando_aprovacao":
        return {
          texto: "Aguardando aprovação",
          classe:
            "bg-yellow-100 text-yellow-700",
        };

      case "aprovado":
        return {
          texto: "Aprovado",
          classe:
            "bg-green-100 text-green-700",
        };

      case "recusado":
        return {
          texto: "Recusado",
          classe:
            "bg-red-100 text-red-600",
        };

      case "substituido":
        return {
          texto: "Substituído",
          classe:
            "bg-muted text-muted-foreground",
        };

      default:
        return {
          texto: "Desconhecido",
          classe:
            "bg-muted text-muted-foreground",
        };
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-3 bg-card border-b border-border">

        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-all"
          aria-label="Voltar"
        >
          <ArrowLeft
            size={16}
            className="text-foreground"
            aria-hidden="true"
          />
        </button>

        <div className="relative">

          <img
            src={pro.photo}
            alt={`Foto de ${pro.name}`}
            className="w-10 h-10 rounded-2xl object-cover"
          />

          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card" />

        </div>

        <div className="flex-1 min-w-0">

          <p className="font-bold text-sm text-foreground truncate">
            {pro.name}
          </p>

          <p className="text-xs text-green-500 font-medium">
            Online agora
          </p>

        </div>

      </div>

      {/* =====================================================
          NOTIFICAÇÃO
      ===================================================== */}

      {notificacaoOrcamento && (
        <div className="px-4 pt-3">

          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">

            <div className="flex items-start gap-3">

              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText
                  size={17}
                  className="text-primary"
                  aria-hidden="true"
                />
              </div>

              <div className="flex-1 min-w-0">

                <p className="text-xs font-extrabold text-foreground">
                  Novo orçamento recebido
                </p>

                <p className="text-[11px] text-muted-foreground mt-0.5">
                  O prestador enviou um orçamento para você analisar.
                </p>

              </div>

            </div>

          </div>

        </div>
      )}

      {orcamentos.some((orcamento) => {
        const registro =
          completionState[createServiceKey(pro.id, orcamento.servico)];
        return registro?.status === "awaiting_client_confirmation";
      }) && (
        <div className="px-4 pt-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                <Clock3 size={17} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-foreground">
                  Confirmação de conclusão pendente
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                  O prestador informou que concluiu o serviço. Confirme no orçamento para enviar a liberação do valor para aprovação.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {orcamentos.some((orcamento) =>
        canClientSeeProvider(
          trackingRecords?.[
            createTrackingKey(pro.id, orcamento.servico)
          ]
        )
      ) && (
        <div className="px-4 pt-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                <MapPinned size={17} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-emerald-800">
                  Prestador a caminho
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-700">
                  O atendimento foi iniciado e o GPS em tempo real está disponível.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          CONVERSA
      ===================================================== */}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">

        <div className="text-center">
          <span className="text-[10px] text-muted-foreground bg-muted px-3 py-1 rounded-full">
            Hoje
          </span>
        </div>

        {msgs.map((msg) => {

          const isUser =
            msg.from === "user";

          return (
            <div
              key={msg.id}
              className={`flex ${
                isUser
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              {!isUser && (
                <img
                  src={pro.photo}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover mr-2 flex-shrink-0 self-end"
                />
              )}

              <div
                className={`max-w-[75%] ${
                  isUser
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground"
                } rounded-3xl px-4 py-2.5`}
              >

                <p className="text-sm leading-relaxed">
                  {msg.text}
                </p>

                <p
                  className={`text-[10px] mt-0.5 ${
                    isUser
                      ? "text-blue-200"
                      : "text-muted-foreground"
                  } text-right`}
                >
                  {msg.time}
                </p>

              </div>

            </div>
          );
        })}

        {/* ===================================================
            ORÇAMENTOS
        =================================================== */}

        {orcamentos.map((orcamento) => {

          const completionRecord =
            completionState[
              createServiceKey(pro.id, orcamento.servico)
            ];

          const trackingRecord =
            trackingRecords?.[
              createTrackingKey(pro.id, orcamento.servico)
            ];

          const gpsDisponivel =
            canClientSeeProvider(trackingRecord);

          const orcamentoPago = Boolean(completionRecord);

          const status =
            statusOrcamento(
              orcamentoPago ? "aprovado" : orcamento.status
            );

          const podeAprovar =
            orcamento.status ===
              "aguardando_aprovacao" &&
            !orcamentoPago;

          const podeConfirmarConclusao =
            (orcamento.status === "aprovado" || orcamentoPago) &&
            canClientComplete(completionRecord?.status);

          return (
            <div
              key={orcamento.id}
              className="w-full rounded-3xl border border-border bg-card p-4 shadow-sm"
            >

                {/* CABEÇALHO */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={16} className="text-primary shrink-0" />
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Proposta de serviço</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full ${status.classe}`}>{status.texto}</span>
                </div>
                <p className="mt-3 text-[10px] text-muted-foreground">Versão {orcamento.versao} • {orcamento.dataEnvio}</p>
                <h3 className="mt-1 text-lg font-extrabold leading-snug text-foreground break-words">{orcamento.servico}</h3>
                <p className="mt-1 text-xs text-muted-foreground break-words">Enviado por <span className="font-semibold text-foreground">{pro.name}</span></p>

                <div className="mt-4 rounded-2xl bg-primary/10 border border-primary/15 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Total a pagar</p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-primary break-words">{formatarValor(orcamento.valorTotal)}</p>
                  <div className="mt-3 border-t border-primary/15 pt-3 flex items-start justify-between gap-3">
                    <span className="text-xs text-muted-foreground">Prazo de execução</span>
                    <span className="text-xs font-bold text-foreground text-right break-words min-w-0">{orcamento.prazo || "Não informado"}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">O que será realizado</p>
                  <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{orcamento.descricao}</p>
                </div>

                {/* COMPOSIÇÃO DO VALOR */}
                <div className="mt-4 rounded-2xl border border-border overflow-hidden">
                  <p className="px-3 py-3 bg-muted/60 text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Composição do valor</p>
                  <dl className="p-3 space-y-3 text-xs">
                    <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Materiais</dt><dd className="font-bold text-foreground tabular-nums">{formatarValor(orcamento.materiais)}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Mão de obra</dt><dd className="font-bold text-foreground tabular-nums">{formatarValor(orcamento.maoDeObra)}</dd></div>
                    {orcamento.desconto > 0 && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Desconto</dt><dd className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">− {formatarValor(orcamento.desconto)}</dd></div>}
                    <div className="flex justify-between gap-3 border-t border-border pt-3"><dt className="font-bold text-foreground">Total</dt><dd className="font-extrabold text-primary tabular-nums">{formatarValor(orcamento.valorTotal)}</dd></div>
                  </dl>
                </div>

                <div className="mt-4 rounded-2xl bg-muted/60 p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Condições de pagamento</p>
                  <p className="mt-2 text-xs font-bold text-foreground break-words">{orcamento.formaPagamento || "Não informada"}</p>
                  {(orcamento.entrada ?? 0) > 0 && <div className="mt-2 space-y-1 text-xs font-bold text-foreground"><p>Entrada via Pix: {formatarValor(orcamento.entrada ?? 0)}</p><p>Saldo no cartão: {formatarValor((Math.round(orcamento.valorTotal * 100) - Math.round((orcamento.entrada ?? 0) * 100)) / 100)}</p></div>}
                  {orcamento.formaPagamento === "Cartão de crédito" && <details className="mt-2 text-xs"><summary className="cursor-pointer font-bold text-primary">Divisão do saldo no cartão</summary>{parcelasEmCentavos(orcamento.valorTotal, orcamento.entrada ?? 0, orcamento.parcelas ?? 1).map((v, i) => <p key={i} className="mt-1 text-muted-foreground">{i + 1}ª parcela: {formatarValor(v / 100)}</p>)}<p className="mt-1 text-muted-foreground">Divisão demonstrativa, sem simulação de juros.</p></details>}
                  {orcamento.parcelamento && <p className="mt-1 text-xs text-muted-foreground break-words">{orcamento.parcelamento}</p>}
                </div>
                {orcamento.observacoes && <div className="mt-4 border-l-2 border-primary/30 pl-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Observações e condições</p>
                  <p className="mt-2 text-xs leading-relaxed text-foreground whitespace-pre-wrap break-words">{orcamento.observacoes}</p>
                </div>}

              {erroPagamento && <p role="alert" className="mt-3 text-xs text-red-600">{erroPagamento}</p>}
              {/* AÇÕES */}

              {podeAprovar && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">Ao aprovar, você seguirá para a tela de pagamento.</p>
                  <div className="flex gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      aprovarOrcamento(
                        orcamento.id
                      )
                    }
                    className="flex-1 min-w-0 rounded-xl bg-primary px-2 py-3 text-xs font-extrabold text-primary-foreground transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    ✓ Aprovar e pagar
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      recusarOrcamento(
                        orcamento.id
                      )
                    }
                    className="rounded-xl border border-border bg-background px-4 py-3 text-xs font-bold text-muted-foreground transition hover:text-red-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Recusar
                  </button>

                  </div>
                </div>
              )}

              {/* APROVADO */}

              {(orcamento.status === "aprovado" || orcamentoPago) && (
                <div className="mt-4 rounded-2xl bg-green-50 border border-green-200 p-3">

                  <p className="text-xs font-extrabold text-green-700">
                    ✓ Orçamento aprovado
                  </p>

                  <p className="mt-1 text-[11px] text-green-600 leading-relaxed">
                    O orçamento foi aprovado e o pagamento foi iniciado.
                  </p>

                </div>
              )}

              {(orcamento.status === "aprovado" || orcamentoPago) && (
                <div className={`mt-3 rounded-2xl border p-3 ${
                  gpsDisponivel
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-slate-200 bg-slate-50"
                }`}>
                  <p className={`text-xs font-extrabold ${
                    gpsDisponivel ? "text-emerald-800" : "text-slate-700"
                  }`}>
                    {gpsDisponivel
                      ? "GPS em tempo real liberado"
                      : "GPS ainda não liberado"}
                  </p>
                  <p className={`mt-1 text-[11px] leading-relaxed ${
                    gpsDisponivel ? "text-emerald-700" : "text-slate-500"
                  }`}>
                    {gpsDisponivel
                      ? "Você já pode acompanhar onde o prestador está."
                      : "A localização aparecerá somente quando o prestador iniciar o atendimento no dia agendado."}
                  </p>
                  {gpsDisponivel && onOpenTracking && (
                    <button
                      type="button"
                      onClick={() => onOpenTracking(orcamento.servico)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                    >
                      <MapPinned size={15} />
                      Acompanhar prestador
                    </button>
                  )}
                </div>
              )}

              {podeConfirmarConclusao && (
                <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-blue-700 dark:text-blue-300" />
                    <div>
                      <p className="text-xs font-extrabold text-blue-800 dark:text-blue-200">
                        O valor permanece retido
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-blue-700 dark:text-blue-300">
                        Confirme somente depois de verificar que o serviço foi realmente concluído.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => confirmarServicoConcluido(orcamento.id)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                  >
                    <CheckCircle2 size={15} />
                    Serviço concluído
                  </button>
                </div>
              )}

              {completionRecord?.status === "release_requested" && (
                <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    ✓ Liberação enviada para aprovação
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-600 dark:text-emerald-400">
                    O serviço foi confirmado. O valor ainda não foi repassado e aguarda processamento seguro.
                  </p>
                </div>
              )}

              {completionRecord?.status === "release_processing" && (
                <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
                  <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                    Repasse em processamento
                  </p>
                </div>
              )}

              {completionRecord?.status === "released" && (
                <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    ✓ Repasse confirmado
                  </p>
                </div>
              )}

              {/* RECUSADO */}

              {orcamento.status ===
                "recusado" && (
                <div className="mt-4 rounded-2xl bg-red-50 border border-red-200 p-3">

                  <p className="text-xs font-extrabold text-red-600">
                    Orçamento recusado
                  </p>

                  <p className="mt-1 text-[11px] text-red-500 leading-relaxed">
                    Converse com o prestador para ajustar os detalhes do serviço.
                  </p>

                </div>
              )}

              {/* SUBSTITUÍDO */}

              {orcamento.status ===
                "substituido" && (
                <div className="mt-4 rounded-2xl bg-muted border border-border p-3">

                  <p className="text-xs font-extrabold text-foreground">
                    Orçamento substituído
                  </p>

                  <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                    Este orçamento foi substituído por uma nova versão.
                  </p>

                </div>
              )}

            </div>
          );
        })}

      </div>

      {/* =====================================================
          CAMPO DE MENSAGEM
      ===================================================== */}

      <div className="px-4 py-3 bg-card border-t border-border">

        <div className="flex items-center gap-2">

          <button
            type="button"
            className="w-9 h-9 rounded-2xl bg-muted flex items-center justify-center flex-shrink-0"
            aria-label="Enviar foto"
          >
            <Camera
              size={14}
              className="text-muted-foreground"
              aria-hidden="true"
            />
          </button>

          <input
            value={text}
            onChange={(e) =>
              setText(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                enviarMensagem();
              }
            }}
            placeholder="Mensagem..."
            className="flex-1 bg-muted rounded-2xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
          />

          <button
            type="button"
            onClick={enviarMensagem}
            disabled={!text.trim()}
            className="w-9 h-9 rounded-2xl bg-primary flex items-center justify-center flex-shrink-0 disabled:opacity-50 active:scale-95 transition-all"
            aria-label="Enviar mensagem"
          >
            <Send
              size={14}
              className="text-white"
              aria-hidden="true"
            />
          </button>

        </div>

      </div>

      {avaliacaoPendente && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-avaliacao"
        >
          <div className="relative w-full max-w-sm rounded-3xl border border-border bg-card px-6 py-7 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setAvaliacaoPendente(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition active:scale-95"
              aria-label="Fechar avaliação"
            >
              <X size={17} />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <Star size={28} fill="currentColor" />
            </div>

            <h2
              id="titulo-avaliacao"
              className="mt-4 text-lg font-extrabold text-foreground"
            >
              Deseja deixar a sua avaliação?
            </h2>

            <div className="mt-6 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((estrela) => (
                <button
                  key={estrela}
                  type="button"
                  onClick={() => enviarAvaliacao(estrela)}
                  className="rounded-xl p-1.5 text-amber-400 transition hover:scale-110 active:scale-95"
                  aria-label={`Avaliar com ${estrela} ${estrela === 1 ? "estrela" : "estrelas"}`}
                >
                  <Star size={34} fill="currentColor" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ChatScreen;
