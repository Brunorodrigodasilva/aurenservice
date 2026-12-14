
import { useState } from "react";

import {
  ArrowLeft,
  Bell,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Map,
  MapPin,
  MessageCircle,
  Pencil,
  PlayCircle,
  Radio,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import {
  parcelasEmCentavos,
  validarCondicoes,
} from "./figma/pagamentoOrcamento(1)";

import {
  canProviderComplete,
  createServiceKey,
  markProviderCompleted,
  type ServiceCompletionMap,
  type ServiceCompletionPayload,
} from "./figma/serviceCompletion";

import {
  createTrackingKey,
  isScheduledForToday,
  type ServiceTrackingMap,
  type ServiceTrackingPayload,
} from "./figma/serviceTracking";

// ─── Prestador screens ────────────────────────────────────────────────────────

function ProviderMessagesScreen({
  onBack,
  pixCadastrado,
  maxParcelasCartao = 12,
  providerId = 1,
  completionRecords,
  onProviderComplete,
  trackingRecords,
  onProviderStartService,
}: {
  onBack: () => void;
  pixCadastrado?: { chave: string; titular: string };
  maxParcelasCartao?: number;
  providerId?: number;
  completionRecords?: ServiceCompletionMap;
  onProviderComplete?: (payload: ServiceCompletionPayload) => void;
  trackingRecords?: ServiceTrackingMap;
  onProviderStartService?: (payload: ServiceTrackingPayload) => void;
}) {
  /* =====================================================
     TIPOS
  ===================================================== */

  type ChatStatus =
    | "conversa"
    | "aguardando"
    | "aprovado"
    | "recusado";

  type OrcamentoStatus =
    | "rascunho"
    | "aguardando_aprovacao"
    | "aprovado"
    | "recusado"
    | "substituido";

  type LocalizacaoServico = {
    endereco: string;
    latitude: number;
    longitude: number;
    distanciaKm: number;
    valorPorKm: number;
    valorDeslocamento: number;
  };

  type Orcamento = {
    id: number;
    versao: number;
    servico: string;
    descricao: string;
    materiais: number;
    maoDeObra: number;
    desconto: number;
    valorDeslocamento: number;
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
    localizacao?: LocalizacaoServico;
  };

  type Message = {
    id: number;
    from: "client" | "provider";
    text: string;
    time: string;
  };

  type Client = {
    id: number;
    name: string;
    photo: string;
    online: boolean;
    preview: string;
    time: string;
    unread: number;
    status: ChatStatus;

    /* ===================================================
       LOCALIZAÇÃO DO CLIENTE
    =================================================== */

    endereco: string;
    latitude: number;
    longitude: number;
  };

  /* =====================================================
     CLIENTES
  ===================================================== */

  const [clients, setClients] = useState<Client[]>([
    {
      id: 1,
      name: "João Silva",
      photo:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
      online: true,
      preview: "Preciso de um orçamento para o serviço.",
      time: "10:42",
      unread: 2,
      status: "conversa",

      endereco: "Rua Example, 123 — São José/SC",
      latitude: -27.6131,
      longitude: -48.6368,
    },
    {
      id: 2,
      name: "Maria Oliveira",
      photo:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      online: false,
      preview: "Obrigado pelo orçamento!",
      time: "09:18",
      unread: 0,
      status: "aprovado",

      endereco: "Avenida Central, 250 — Palhoça/SC",
      latitude: -27.6455,
      longitude: -48.6697,
    },
    {
      id: 3,
      name: "Carlos Santos",
      photo:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      online: false,
      preview: "Vou analisar o orçamento.",
      time: "Ontem",
      unread: 1,
      status: "aguardando",

      endereco: "Rua das Flores, 80 — Florianópolis/SC",
      latitude: -27.5954,
      longitude: -48.548,
    },
    {
      id: 4,
      name: "Ana Costa",
      photo:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
      online: true,
      preview: "Não vou conseguir fechar agora.",
      time: "Ontem",
      unread: 0,
      status: "recusado",

      endereco: "Rua do Comércio, 410 — São José/SC",
      latitude: -27.5969,
      longitude: -48.6317,
    },
  ]);

  /* =====================================================
     FILTRO
  ===================================================== */

  const [filtroChat, setFiltroChat] =
    useState<"todos" | ChatStatus>("todos");

  const clientsFiltrados =
    filtroChat === "todos"
      ? clients
      : clients.filter(
          (client) => client.status === filtroChat
        );

  /* =====================================================
     ESTADOS
  ===================================================== */

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  const [text, setText] = useState("");

  const [notificacao, setNotificacao] =
    useState<string | null>(null);

  const [localCompletionRecords, setLocalCompletionRecords] =
    useState<ServiceCompletionMap>({});

  const completionState = completionRecords ?? localCompletionRecords;

  /* =====================================================
     MENSAGENS
  ===================================================== */

  const [messagesByClient, setMessagesByClient] =
    useState<Record<number, Message[]>>({
      1: [
        {
          id: 1,
          from: "client",
          text:
            "Olá! Preciso de um orçamento para instalar 3 tomadas e trocar o disjuntor.",
          time: "10:35",
        },
        {
          id: 2,
          from: "provider",
          text:
            "Olá! Claro. Vou analisar o serviço e preparar um orçamento para você.",
          time: "10:38",
        },
        {
          id: 3,
          from: "client",
          text: "Perfeito, fico aguardando.",
          time: "10:40",
        },
      ],
      2: [
        {
          id: 201,
          from: "client",
          text: "Obrigado pelo orçamento!",
          time: "09:15",
        },
      ],
      3: [
        {
          id: 301,
          from: "client",
          text: "Vou analisar o orçamento.",
          time: "Ontem",
        },
      ],
      4: [
        {
          id: 401,
          from: "client",
          text: "Não vou conseguir fechar agora.",
          time: "Ontem",
        },
      ],
    });

  /* =====================================================
     ORÇAMENTOS
  ===================================================== */

  const [orcamentosByClient, setOrcamentosByClient] =
    useState<Record<number, Orcamento[]>>({
      2: [
        {
          id: 2,
          versao: 1,
          servico: "Instalação elétrica",
          descricao: "Instalação de 3 tomadas e troca do disjuntor.",
          materiais: 150,
          maoDeObra: 130,
          desconto: 0,
          valorDeslocamento: 0,
          valorTotal: 280,
          prazo: "1 dia",
          formaPagamento: "Cartão de crédito",
          parcelamento: "3x no cartão",
          parcelas: 3,
          entrada: 0,
          observacoes: "Material incluso no valor.",
          status: "aprovado",
          dataEnvio: "09:10",
        },
      ],
    });

  /* =====================================================
     FORMULÁRIO
  ===================================================== */

  const [mostrarFormulario, setMostrarFormulario] =
    useState(false);

  const [orcamentoEditando, setOrcamentoEditando] =
    useState<Orcamento | null>(null);

  const [orcamentoExcluindo, setOrcamentoExcluindo] =
    useState<Orcamento | null>(null);

  const [servico, setServico] =
    useState("Instalação elétrica");

  const [descricao, setDescricao] = useState(
    "Instalação de 3 tomadas e troca do disjuntor."
  );

  const [materiais, setMateriais] = useState("150");

  const [maoDeObra, setMaoDeObra] = useState("130");

  const [desconto, setDesconto] = useState("0");

  const [valorPorKm, setValorPorKm] =
    useState("2.00");

  const [prazo, setPrazo] = useState("1 dia");

  const [formaPagamento, setFormaPagamento] = useState("Cartão de crédito");
  const [parcelas, setParcelas] = useState(1);
  const [cobrarEntrada, setCobrarEntrada] = useState(false);
  const [valorEntrada, setValorEntrada] = useState("");
  const [origemPix, setOrigemPix] = useState<"cadastro" | "informar" | "demonstracao">("demonstracao");
  const [chavePix, setChavePix] = useState("");
  const [titularPix, setTitularPix] = useState("");
  const [erroPagamento, setErroPagamento] = useState("");
  // Limite de proposta. Em produção deve vir do provedor de pagamento.
  const limiteParcelas = Number.isFinite(maxParcelasCartao)
    ? Math.min(12, Math.max(1, Math.floor(maxParcelasCartao))) : 1;
  const ehPix = formaPagamento === "Pix";

  const parseValorMonetario = (valor: string) => {
    const texto = valor.trim();

    if (!texto) {
      return 0;
    }

    const normalizado = texto.includes(",")
      ? texto.replace(/\./g, "").replace(",", ".")
      : texto;

    const numero = Number(normalizado);

    return Number.isFinite(numero) ? numero : 0;
  };

  const entrada =
    !ehPix && cobrarEntrada
      ? parseValorMonetario(valorEntrada)
      : 0;

  const parcelamento = ehPix
    ? "À vista"
    : parcelas === 1
      ? "1x no cartão"
      : `${parcelas}x no cartão`;

  const pixAtual = origemPix === "demonstracao"
    ? { chave: "xxxxxxxxx", titular: "Prestador de demonstração" }
    : origemPix === "cadastro"
      ? pixCadastrado
      : { chave: chavePix.trim(), titular: titularPix.trim() };

  const trocarPagamento = (forma: string) => {
    setFormaPagamento(forma);
    if (forma === "Pix") { setCobrarEntrada(false); setValorEntrada(""); }
    setParcelas(1);
    setErroPagamento("");
  };
  const validarPagamento = () => {
    if (!["Pix", "Cartão de crédito"].includes(formaPagamento)) {
      setErroPagamento("Selecione a forma de pagamento."); return false;
    }
    if ((ehPix || cobrarEntrada) && (!pixAtual?.chave.trim() || !pixAtual?.titular.trim())) {
      setErroPagamento("Informe uma chave Pix cadastrada no banco e o nome do titular."); return false;
    }
    if (!ehPix && (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > limiteParcelas)) {
      setErroPagamento("Selecione um número de parcelas disponível."); return false;
    }
    if (cobrarEntrada && !ehPix && (!valorEntrada.trim() || entrada <= 0)) {
      setErroPagamento("Informe uma entrada maior que zero."); return false;
    }
    const erro = validarCondicoes(calcularTotal(), {
      metodo: ehPix ? "pix" : "card", parcelas: ehPix ? 1 : parcelas,
      entrada, pix: ehPix || cobrarEntrada ? pixAtual : undefined,
    });
    if (erro) { setErroPagamento(erro); return false; }
    setErroPagamento(""); return true;
  };

  const [observacoes, setObservacoes] =
    useState("Material incluso no valor.");

  /* =====================================================
     CLIENTE ATUAL
  ===================================================== */

  const client =
    selectedId !== null
      ? clients.find(
          (item) => item.id === selectedId
        )
      : null;

  const currentMessages =
    selectedId !== null
      ? messagesByClient[selectedId] ?? []
      : [];

  const currentOrcamentos =
    selectedId !== null
      ? orcamentosByClient[selectedId] ?? []
      : [];

  /* =====================================================
     HORA ATUAL
  ===================================================== */

  const getHoraAtual = () =>
    new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });

  /* =====================================================
     FORMATAÇÃO
  ===================================================== */

  const formatarValor = (valor: number) =>
    valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  /* =====================================================
     DESLOCAMENTO
  ===================================================== */

  const calcularDeslocamento = () => {
    if (!client) {
      return 0;
    }

    const valorKm = Math.max(
      0,
      parseValorMonetario(valorPorKm)
    );

    /*
      Nesta versão o valor da distância é demonstrativo.
      No backend/Google Maps, ele será substituído
      pela distância real entre prestador e cliente.
    */

    const distanciaDemonstrativa = 8.4;

    return Number(
      (
        distanciaDemonstrativa *
        valorKm
      ).toFixed(2)
    );
  };

  const calcularDistanciaKm = () => {
    return 8.4;
  };

  /* =====================================================
     TOTAL
  ===================================================== */

  const calcularTotal = () => {
    const materiaisNumero = Math.max(
      0,
      parseValorMonetario(materiais)
    );

    const maoDeObraNumero = Math.max(
      0,
      parseValorMonetario(maoDeObra)
    );

    const descontoNumero = Math.min(
      Math.max(0, parseValorMonetario(desconto)),
      materiaisNumero + maoDeObraNumero
    );

    const deslocamento =
      calcularDeslocamento();

    return Math.max(
      0,
      materiaisNumero +
        maoDeObraNumero +
        deslocamento -
        descontoNumero
    );
  };

  /* =====================================================
     LIMPAR FORMULÁRIO
  ===================================================== */

  const limparFormulario = () => {
    setOrcamentoEditando(null);

    setServico("Instalação elétrica");

    setDescricao(
      "Instalação de 3 tomadas e troca do disjuntor."
    );

    setMateriais("150");
    setMaoDeObra("130");
    setDesconto("0");
    setValorPorKm("2.00");

    setPrazo("1 dia");

    setFormaPagamento("Cartão de crédito");
    setParcelas(1);
    setCobrarEntrada(false);
    setValorEntrada("");
    setOrigemPix(pixCadastrado?.chave ? "cadastro" : "demonstracao");
    setChavePix("");
    setTitularPix("");
    setErroPagamento("");

    setObservacoes(
      "Material incluso no valor."
    );
  };

  /* =====================================================
     FECHAR FORMULÁRIO
  ===================================================== */

  const fecharFormulario = () => {
    setMostrarFormulario(false);
    setOrcamentoEditando(null);
  };

  /* =====================================================
     SELECIONAR CLIENTE
  ===================================================== */

  const selecionarCliente = (id: number) => {
    setSelectedId(id);
    setText("");
    setNotificacao(null);

    setClients((anterior) =>
      anterior.map((clientItem) =>
        clientItem.id === id
          ? {
              ...clientItem,
              unread: 0,
            }
          : clientItem
      )
    );
  };

  /* =====================================================
     ENVIAR MENSAGEM
  ===================================================== */

  const enviarMensagem = () => {
    if (selectedId === null) {
      return;
    }

    const mensagem = text.trim();

    if (!mensagem) {
      return;
    }

    const hora = getHoraAtual();

    const novaMensagem: Message = {
      id: Date.now(),
      from: "provider",
      text: mensagem,
      time: hora,
    };

    setMessagesByClient((anterior) => ({
      ...anterior,
      [selectedId]: [
        ...(anterior[selectedId] ?? []),
        novaMensagem,
      ],
    }));

    setClients((anterior) =>
      anterior.map((clientItem) =>
        clientItem.id === selectedId
          ? {
              ...clientItem,
              preview: mensagem,
              time: hora,
            }
          : clientItem
      )
    );

    setText("");
  };

  /* =====================================================
     NOVO ORÇAMENTO
  ===================================================== */

  const abrirNovoOrcamento = () => {
    if (selectedId === null || !client) {
      return;
    }

    limparFormulario();
    setNotificacao(null);
    setMostrarFormulario(true);
  };

  /* =====================================================
     EDITAR ORÇAMENTO
  ===================================================== */

  const editarOrcamento = (
    orcamento: Orcamento
  ) => {
    if (
      orcamento.status === "aprovado" ||
      orcamento.status === "recusado" ||
      orcamento.status === "substituido"
    ) {
      setNotificacao(
        "Este orçamento não pode mais ser editado."
      );
      return;
    }

    setOrcamentoEditando(orcamento);

    setServico(orcamento.servico);
    setDescricao(orcamento.descricao);
    setMateriais(String(orcamento.materiais));
    setMaoDeObra(String(orcamento.maoDeObra));
    setDesconto(String(orcamento.desconto));

    setValorPorKm(
      orcamento.localizacao
        ? String(
            orcamento.localizacao.valorPorKm
          )
        : "2.00"
    );

    setPrazo(orcamento.prazo);

    setFormaPagamento(orcamento.formaPagamento === "Pix" ? "Pix" : "Cartão de crédito");
    setParcelas(orcamento.parcelas ?? Math.min(limiteParcelas, Math.max(1, parseInt(orcamento.parcelamento, 10) || 1)));
    setCobrarEntrada(orcamento.formaPagamento !== "Pix" && (orcamento.entrada ?? 0) > 0);
    setValorEntrada(String(orcamento.entrada ?? ""));
    // Preserva a chave do orçamento já enviado, mesmo se o cadastro mudar.
    setOrigemPix(orcamento.pix?.demonstracao ? "demonstracao" : orcamento.pix ? "informar" : pixCadastrado?.chave ? "cadastro" : "demonstracao");
    setChavePix(orcamento.pix?.chave ?? "");
    setTitularPix(orcamento.pix?.titular ?? "");
    setErroPagamento("");

    setObservacoes(
      orcamento.observacoes
    );

    setNotificacao(null);
    setMostrarFormulario(true);
  };

  /* =====================================================
     EXCLUIR ORÇAMENTO
  ===================================================== */

  const excluirOrcamento = (id: number) => {
    if (selectedId === null) {
      return;
    }

    const orcamentos =
      orcamentosByClient[selectedId] ?? [];

    const orcamento = orcamentos.find(
      (item) => item.id === id
    );

    if (!orcamento) {
      return;
    }

    if (
      orcamento.status === "aprovado" ||
      orcamento.status === "recusado" ||
      orcamento.status === "substituido"
    ) {
      setNotificacao(
        "Este orçamento não pode mais ser excluído."
      );
      return;
    }

    setOrcamentoExcluindo(orcamento);
  };

  /* =====================================================
     CONFIRMAR EXCLUSÃO
  ===================================================== */

  const confirmarExclusaoOrcamento = () => {
    if (
      !orcamentoExcluindo ||
      selectedId === null
    ) {
      return;
    }

    const id = orcamentoExcluindo.id;

    setOrcamentosByClient((anterior) => ({
      ...anterior,
      [selectedId]: (
        anterior[selectedId] ?? []
      ).filter(
        (item) => item.id !== id
      ),
    }));

    setOrcamentoExcluindo(null);

    setNotificacao(
      "Orçamento excluído com sucesso."
    );
  };

  /* =====================================================
     PRESTADOR INFORMA QUE O SERVIÇO FOI CONCLUÍDO

     Esta ação não libera dinheiro. Ela solicita ao cliente
     a confirmação e mantém o valor retido.
  ===================================================== */

  const informarServicoConcluido = (orcamento: Orcamento) => {
    if (
      orcamento.status !== "aprovado" ||
      !client
    ) {
      return;
    }

    const serviceKey = createServiceKey(providerId, orcamento.servico);
    const registroAtual = completionState[serviceKey];

    if (
      registroAtual &&
      !canProviderComplete(registroAtual.status)
    ) {
      return;
    }

    const payload: ServiceCompletionPayload = {
      providerId,
      serviceName: orcamento.servico,
      clientName: client.name,
      amount: orcamento.valorTotal,
    };

    if (onProviderComplete) {
      onProviderComplete(payload);
    } else {
      setLocalCompletionRecords((anterior) => ({
        ...anterior,
        [serviceKey]: markProviderCompleted(anterior[serviceKey], payload),
      }));
    }

    const hora = getHoraAtual();

    setMessagesByClient((anterior) => ({
      ...anterior,
      [client.id]: [
        ...(anterior[client.id] ?? []),
        {
          id: Date.now(),
          from: "provider",
          text: "Marquei o serviço como concluído. Confirme a conclusão para enviar o repasse para aprovação.",
          time: hora,
        },
      ],
    }));

    setClients((anterior) =>
      anterior.map((item) =>
        item.id === client.id
          ? {
              ...item,
              preview: "Aguardando confirmação da conclusão",
              time: hora,
            }
          : item
      )
    );

    setNotificacao(
      "Solicitação enviada ao cliente. O valor continua retido até a confirmação."
    );
  };

  /* =====================================================
     PRESTADOR INICIA O SERVIÇO PELA CONVERSA

     O botão só aparece para um serviço pago e agendado
     para hoje. A localização é obtida e mantida pelo App.
  ===================================================== */

  const iniciarServicoPelaConversa = (orcamento: Orcamento) => {
    if (!client || !onProviderStartService) {
      return;
    }

    const trackingRecord =
      trackingRecords?.[
        createTrackingKey(providerId, orcamento.servico)
      ];

    if (
      !trackingRecord ||
      !isScheduledForToday(trackingRecord.scheduledDate)
    ) {
      window.alert(
        "O atendimento só pode ser iniciado no dia agendado."
      );
      return;
    }

    onProviderStartService({
      providerId,
      serviceName: orcamento.servico,
      clientName: client.name,
      serviceAddress:
        trackingRecord.serviceAddress ||
        orcamento.localizacao?.endereco ||
        client.endereco,
      serviceLocation:
        trackingRecord.serviceLocation ??
        (orcamento.localizacao
          ? {
              lat: orcamento.localizacao.latitude,
              lng: orcamento.localizacao.longitude,
            }
          : {
              lat: client.latitude,
              lng: client.longitude,
            }),
      scheduledDate: trackingRecord.scheduledDate,
      scheduledTime: trackingRecord.scheduledTime,
    });

    const hora = getHoraAtual();

    setMessagesByClient((anterior) => ({
      ...anterior,
      [client.id]: [
        ...(anterior[client.id] ?? []),
        {
          id: Date.now(),
          from: "provider",
          text: "Iniciei o atendimento. Minha localização em tempo real foi liberada para você.",
          time: hora,
        },
      ],
    }));
  };

  /* =====================================================
     SALVAR EDIÇÃO
  ===================================================== */

  const salvarEdicaoOrcamento = () => {
    if (
      !orcamentoEditando ||
      selectedId === null ||
      !client
    ) {
      return;
    }

    if (
      !servico.trim() ||
      !descricao.trim()
    ) {
      setNotificacao(
        "Preencha o serviço e a descrição."
      );
      return;
    }

    if (!validarPagamento()) return;

    const total = calcularTotal();

    if (total <= 0) {
      setNotificacao(
        "O valor do orçamento precisa ser maior que R$ 0,00."
      );
      return;
    }

    const materiaisNumero = Math.max(
      0,
      parseValorMonetario(materiais)
    );

    const maoDeObraNumero = Math.max(
      0,
      parseValorMonetario(maoDeObra)
    );

    const descontoNumero = Math.min(
      Math.max(0, parseValorMonetario(desconto)),
      materiaisNumero + maoDeObraNumero
    );

    const distancia = calcularDistanciaKm();
    const deslocamento =
      calcularDeslocamento();

    setOrcamentosByClient((anterior) => ({
      ...anterior,

      [selectedId]: (
        anterior[selectedId] ?? []
      ).map((orcamento) =>
        orcamento.id ===
        orcamentoEditando.id
          ? {
              ...orcamento,

              servico:
                servico.trim(),

              descricao:
                descricao.trim(),

              materiais:
                materiaisNumero,

              maoDeObra:
                maoDeObraNumero,

              desconto:
                descontoNumero,

              valorDeslocamento:
                deslocamento,

              valorTotal:
                total,

              prazo:
                prazo.trim() ||
                "A combinar",

              formaPagamento,
              parcelamento,
              parcelas: ehPix ? 1 : parcelas,
              entrada,
              pix: (ehPix || cobrarEntrada) && pixAtual ? { chave: pixAtual.chave.trim(), titular: pixAtual.titular.trim(), demonstracao: origemPix === "demonstracao" } : undefined,

              observacoes:
                observacoes.trim(),

              localizacao: {
                endereco:
                  client.endereco,

                latitude:
                  client.latitude,

                longitude:
                  client.longitude,

                distanciaKm:
                  distancia,

                valorPorKm:
                  parseValorMonetario(valorPorKm),

                valorDeslocamento:
                  deslocamento,
              },
            }
          : orcamento
      ),
    }));

    setOrcamentoEditando(null);
    setMostrarFormulario(false);

    setNotificacao(
      "Orçamento atualizado com sucesso."
    );
  };

  /* =====================================================
     CRIAR ORÇAMENTO
  ===================================================== */

  const criarOrcamento = () => {
    if (
      selectedId === null ||
      !client
    ) {
      return;
    }

    if (
      !servico.trim() ||
      !descricao.trim()
    ) {
      setNotificacao(
        "Preencha o serviço e a descrição antes de enviar."
      );
      return;
    }

    if (!validarPagamento()) return;

    const total = calcularTotal();

    if (total <= 0) {
      setNotificacao(
        "O valor do orçamento precisa ser maior que R$ 0,00."
      );
      return;
    }

    const materiaisNumero = Math.max(
      0,
      parseValorMonetario(materiais)
    );

    const maoDeObraNumero = Math.max(
      0,
      parseValorMonetario(maoDeObra)
    );

    const descontoNumero = Math.min(
      Math.max(0, parseValorMonetario(desconto)),
      materiaisNumero + maoDeObraNumero
    );

    const distancia =
      calcularDistanciaKm();

    const deslocamento =
      calcularDeslocamento();

    const hora = getHoraAtual();

    const orcamentosAtuais =
      orcamentosByClient[selectedId] ?? [];

    const maiorVersao =
      orcamentosAtuais.reduce(
        (maior, item) =>
          Math.max(
            maior,
            item.versao
          ),
        0
      );

    const novaVersao =
      maiorVersao + 1;

    const orcamentosAtualizados =
      orcamentosAtuais.map(
        (orcamento) =>
          orcamento.status ===
          "aguardando_aprovacao"
            ? {
                ...orcamento,
                status:
                  "substituido" as const,
              }
            : orcamento
      );

    const novoOrcamento: Orcamento = {
      id: Date.now(),

      versao:
        novaVersao,

      servico:
        servico.trim(),

      descricao:
        descricao.trim(),

      materiais:
        materiaisNumero,

      maoDeObra:
        maoDeObraNumero,

      desconto:
        descontoNumero,

      valorDeslocamento:
        deslocamento,

      valorTotal:
        total,

      prazo:
        prazo.trim() ||
        "A combinar",

      formaPagamento,
              parcelamento,
              parcelas: ehPix ? 1 : parcelas,
              entrada,
              pix: (ehPix || cobrarEntrada) && pixAtual ? { chave: pixAtual.chave.trim(), titular: pixAtual.titular.trim(), demonstracao: origemPix === "demonstracao" } : undefined,

      observacoes:
        observacoes.trim(),

      status:
        "aguardando_aprovacao",

      dataEnvio:
        hora,

      localizacao: {
        endereco:
          client.endereco,

        latitude:
          client.latitude,

        longitude:
          client.longitude,

        distanciaKm:
          distancia,

        valorPorKm:
          parseValorMonetario(valorPorKm),

        valorDeslocamento:
          deslocamento,
      },
    };

    setOrcamentosByClient(
      (anterior) => ({
        ...anterior,

        [selectedId]: [
          ...orcamentosAtualizados,
          novoOrcamento,
        ],
      })
    );

    const mensagemOrcamento: Message = {
      id:
        Date.now() + 1,

      from:
        "provider",

      text:
        `Enviei um orçamento de ${formatarValor(
          novoOrcamento.valorTotal
        )} para o serviço de ${novoOrcamento.servico}.`,

      time:
        hora,
    };

    setMessagesByClient(
      (anterior) => ({
        ...anterior,

        [selectedId]: [
          ...(anterior[selectedId] ?? []),
          mensagemOrcamento,
        ],
      })
    );

    setClients((anterior) =>
      anterior.map((clientItem) =>
        clientItem.id === selectedId
          ? {
              ...clientItem,
              preview:
                "Novo orçamento enviado.",
              time:
                hora,
              status:
                "aguardando",
            }
          : clientItem
      )
    );

    setMostrarFormulario(false);

    setNotificacao(
      "Orçamento enviado. Aguardando aprovação do cliente."
    );
  };

  /* =====================================================
     STATUS DO ORÇAMENTO
  ===================================================== */

  const statusOrcamento = (
    status: OrcamentoStatus
  ) => {
    switch (status) {
      case "aguardando_aprovacao":
        return {
          texto:
            "Aguardando aprovação",
          classe:
            "bg-yellow-100 text-yellow-700 border border-yellow-200",
        };

      case "aprovado":
        return {
          texto:
            "Aprovado",
          classe:
            "bg-green-100 text-green-700 border border-green-200",
        };

      case "recusado":
        return {
          texto:
            "Recusado",
          classe:
            "bg-red-100 text-red-600 border border-red-200",
        };

      case "substituido":
        return {
          texto:
            "Substituído",
          classe:
            "bg-muted text-muted-foreground border border-border",
        };

      default:
        return {
          texto:
            "Rascunho",
          classe:
            "bg-muted text-muted-foreground border border-border",
        };
    }
  };

  /* =====================================================
     STATUS DA CONVERSA
  ===================================================== */

  const getChatStatusColor = (
    status: ChatStatus
  ) => {
    switch (status) {
      case "aprovado":
        return "bg-green-500";

      case "recusado":
        return "bg-red-500";

      case "aguardando":
        return "bg-yellow-500";

      default:
        return "bg-blue-500";
    }
  };

  const getChatStatusLabel = (
    status: ChatStatus
  ) => {
    switch (status) {
      case "aprovado":
        return "Orçamento aprovado";

      case "recusado":
        return "Orçamento recusado";

      case "aguardando":
        return "Aguardando aprovação";

      default:
        return "Conversa normal";
    }
  };

  /* =====================================================
     SEM CLIENTE SELECIONADO
  ===================================================== */

  if (selectedId === null) {
    return (
      <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

        <div className="px-4 pt-14 pb-4 bg-card border-b border-border flex-shrink-0">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-3 min-w-0">

              <button
                type="button"
                onClick={onBack}
                className="w-10 h-10 rounded-2xl bg-muted hover:bg-muted/70 flex items-center justify-center flex-shrink-0 transition active:scale-95"
                aria-label="Voltar"
              >
                <ArrowLeft
                  size={17}
                  className="text-foreground"
                />
              </button>

              <div className="min-w-0">

                <h1 className="text-xl font-extrabold text-foreground">
                  Conversas
                </h1>

                <p className="text-[11px] text-muted-foreground">
                  Clientes e orçamentos
                </p>

              </div>

            </div>

            <div className="relative">

              <select
                value={filtroChat}
                onChange={(e) =>
                  setFiltroChat(
                    e.target.value as
                      | "todos"
                      | ChatStatus
                  )
                }
                className="appearance-none bg-muted border border-border rounded-2xl pl-3 pr-8 py-2.5 text-xs font-bold text-foreground focus:outline-none focus:border-primary cursor-pointer"
                aria-label="Filtrar conversas"
              >
                <option value="todos">
                  Todos
                </option>

                <option value="aguardando">
                  Aguardando
                </option>

                <option value="aprovado">
                  Aprovados
                </option>

                <option value="recusado">
                  Recusados
                </option>

                <option value="conversa">
                  Conversas
                </option>
              </select>

              <SlidersHorizontal
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
              />

            </div>

          </div>

        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">

          {clientsFiltrados.length > 0 ? (
            clientsFiltrados.map(
              (item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    selecionarCliente(item.id)
                  }
                  className="w-full text-left px-4 py-4 border-b border-border bg-card hover:bg-muted/40 active:bg-muted transition"
                >

                  <div className="flex items-center gap-3">

                    <div className="relative flex-shrink-0">

                      <img
                        src={item.photo}
                        alt={`Foto de ${item.name}`}
                        className="w-12 h-12 rounded-2xl object-cover"
                      />

                      {item.online && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card" />
                      )}

                    </div>

                    <div className="flex-1 min-w-0">

                      <div className="flex items-center justify-between gap-2">

                        <div className="flex items-center gap-2 min-w-0">

                          <p className="text-sm font-extrabold text-foreground truncate">
                            {item.name}
                          </p>

                          <span
                            title={getChatStatusLabel(
                              item.status
                            )}
                            className={`w-3 h-3 rounded-full flex-shrink-0 ${getChatStatusColor(
                              item.status
                            )}`}
                          />

                        </div>

                        <span className="text-[10px] text-muted-foreground flex-shrink-0">
                          {item.time}
                        </span>

                      </div>

                      <div className="flex items-center gap-2 mt-1">

                        <p className="text-xs text-muted-foreground truncate flex-1">
                          {item.preview}
                        </p>

                        {item.unread > 0 && (
                          <span className="min-w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                            {item.unread > 9
                              ? "9+"
                              : item.unread}
                          </span>
                        )}

                      </div>

                    </div>

                    <ChevronRight
                      size={15}
                      className="text-muted-foreground flex-shrink-0"
                    />

                  </div>

                </button>
              )
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">

              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">

                <MessageCircle
                  size={24}
                  className="text-muted-foreground"
                />

              </div>

              <p className="text-sm font-extrabold text-foreground">
                Nenhuma conversa encontrada
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                Não existem conversas com este filtro.
              </p>

            </div>
          )}

        </div>
      </div>
    );
  }

  /* =====================================================
     CLIENTE SELECIONADO
  ===================================================== */

  if (!client) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background px-6 text-center">

        <p className="text-base font-extrabold text-foreground">
          Cliente não encontrado
        </p>

        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="mt-5 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
        >
          Voltar
        </button>

      </div>
    );
  }

  /* =====================================================
     TELA DA CONVERSA
  ===================================================== */

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

      {/* HEADER */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-3 bg-card border-b border-border flex-shrink-0">

        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setText("");
            setNotificacao(null);
            setMostrarFormulario(false);
            setOrcamentoEditando(null);
            setOrcamentoExcluindo(null);
          }}
          className="w-10 h-10 rounded-2xl bg-muted hover:bg-muted/70 flex items-center justify-center flex-shrink-0 transition active:scale-95"
          aria-label="Voltar para conversas"
        >
          <ArrowLeft
            size={17}
            className="text-foreground"
          />
        </button>

        <div className="relative flex-shrink-0">

          <img
            src={client.photo}
            alt={`Foto de ${client.name}`}
            className="w-10 h-10 rounded-2xl object-cover"
          />

          {client.online && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card" />
          )}

        </div>

        <div className="flex-1 min-w-0">

          <div className="flex items-center gap-2">

            <p className="font-bold text-sm text-foreground truncate">
              {client.name}
            </p>

            <span
              className={`w-3 h-3 rounded-full flex-shrink-0 ${getChatStatusColor(
                client.status
              )}`}
            />

          </div>

          <p className="text-xs text-muted-foreground">
            {getChatStatusLabel(client.status)}
          </p>

        </div>

        <button
          type="button"
          onClick={abrirNovoOrcamento}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-primary text-primary-foreground text-xs font-extrabold flex-shrink-0 shadow-sm active:scale-95 transition"
        >
          <FileText
            size={14}
          />

          <span className="hidden sm:inline">
            Orçamento
          </span>
        </button>

      </div>

      {/* NOTIFICAÇÃO */}

      {notificacao && (
        <div className="px-4 pt-3 flex-shrink-0">

          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">

            <div className="flex items-start gap-3">

              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">

                <Bell
                  size={17}
                  className="text-primary"
                />

              </div>

              <div className="flex-1 min-w-0">

                <p className="text-xs font-extrabold text-foreground">
                  Notificação
                </p>

                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                  {notificacao}
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setNotificacao(null)
                }
                className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-lg text-muted-foreground transition"
                aria-label="Fechar notificação"
              >
                ×
              </button>

            </div>

          </div>

        </div>
      )}

      {/* MENSAGENS E ORÇAMENTOS */}

      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3">

        {currentMessages.length > 0 ? (
          currentMessages.map((msg) => {

            const isProvider =
              msg.from === "provider";

            return (
              <div
                key={`message-${msg.id}`}
                className={`flex ${
                  isProvider
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                {!isProvider && (
                  <img
                    src={client.photo}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover mr-2 flex-shrink-0 self-end"
                  />
                )}

                <div
                  className={`max-w-[80%] ${
                    isProvider
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-foreground"
                  } rounded-3xl px-4 py-2.5 shadow-sm`}
                >

                  <p className="text-sm leading-relaxed break-words">
                    {msg.text}
                  </p>

                  <p
                    className={`text-[10px] mt-1 text-right ${
                      isProvider
                        ? "text-blue-200"
                        : "text-muted-foreground"
                    }`}
                  >
                    {msg.time}
                  </p>

                </div>

              </div>
            );
          })
        ) : (
          <div className="text-center py-10">

            <MessageCircle
              size={24}
              className="mx-auto text-muted-foreground"
            />

            <p className="text-xs text-muted-foreground mt-2">
              Nenhuma mensagem nesta conversa.
            </p>

          </div>
        )}

        {/* ORÇAMENTOS */}

        {currentOrcamentos.map(
          (orcamento) => {

            const status =
              statusOrcamento(
                orcamento.status
              );

            const podeEditarOuExcluir =
              orcamento.status !==
                "aprovado" &&
              orcamento.status !==
                "recusado" &&
              orcamento.status !==
                "substituido";

            const completionRecord =
              completionState[
                createServiceKey(providerId, orcamento.servico)
              ];

            const trackingRecord =
              trackingRecords?.[
                createTrackingKey(providerId, orcamento.servico)
              ];

            const podeIniciarServico =
              Boolean(completionRecord) &&
              trackingRecord?.status === "scheduled" &&
              isScheduledForToday(trackingRecord.scheduledDate);

            const gpsAtivo =
              trackingRecord?.status === "sharing";

            const podeInformarConclusao =
              orcamento.status === "aprovado" &&
              (
                !completionRecord ||
                canProviderComplete(completionRecord.status)
              );

            return (
              <div
                key={`orcamento-${orcamento.id}`}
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
                <p className="mt-1 text-xs text-muted-foreground break-words">Preparado para <span className="font-semibold text-foreground">{client.name}</span></p>

                <div className="mt-4 rounded-2xl bg-primary/10 border border-primary/15 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Total do orçamento</p>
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

                {/* LOCALIZAÇÃO */}

                {orcamento.localizacao && (
                  <div className="mt-4 rounded-2xl bg-primary/5 border border-primary/10 p-3">

                    <div className="flex items-start gap-3">

                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">

                        <MapPin
                          size={16}
                          className="text-primary"
                        />

                      </div>

                      <div className="flex-1 min-w-0">

                        <p className="text-[10px] text-muted-foreground">
                          Local do serviço
                        </p>

                        <p className="text-xs font-bold text-foreground mt-1">
                          {orcamento.localizacao.endereco}
                        </p>

                        <div className="flex items-center justify-between gap-3 mt-2">

                          <span className="text-[10px] text-muted-foreground">
                            {orcamento.localizacao.distanciaKm.toFixed(
                              1
                            )}{" "}
                            km
                          </span>

                          <span className="text-xs font-extrabold text-primary">
                            Deslocamento{" "}
                            {formatarValor(
                              orcamento.localizacao.valorDeslocamento
                            )}
                          </span>

                        </div>

                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        window.open(
                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            orcamento.localizacao?.endereco ??
                              ""
                          )}`,
                          "_blank"
                        );
                      }}
                      className="w-full mt-3 rounded-xl bg-background border border-border py-2.5 text-xs font-extrabold text-foreground flex items-center justify-center gap-2"
                    >
                      <Map size={14} />
                      Ver no Google Maps
                    </button>

                  </div>
                )}

                {/* COMPOSIÇÃO DO VALOR */}
                <div className="mt-4 rounded-2xl border border-border overflow-hidden">
                  <p className="px-3 py-3 bg-muted/60 text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Composição do valor</p>
                  <dl className="p-3 space-y-3 text-xs">
                    <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Materiais</dt><dd className="font-bold text-foreground tabular-nums">{formatarValor(orcamento.materiais)}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Mão de obra</dt><dd className="font-bold text-foreground tabular-nums">{formatarValor(orcamento.maoDeObra)}</dd></div>
                    {orcamento.valorDeslocamento > 0 && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Deslocamento</dt><dd className="font-bold text-foreground tabular-nums">{formatarValor(orcamento.valorDeslocamento)}</dd></div>}
                    {orcamento.desconto > 0 && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Desconto</dt><dd className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">− {formatarValor(orcamento.desconto)}</dd></div>}
                    <div className="flex justify-between gap-3 border-t border-border pt-3"><dt className="font-bold text-foreground">Total</dt><dd className="font-extrabold text-primary tabular-nums">{formatarValor(orcamento.valorTotal)}</dd></div>
                  </dl>
                </div>

                <div className="mt-4 rounded-2xl bg-muted/60 p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Condições de pagamento</p>
                  <p className="mt-2 text-xs font-bold text-foreground break-words">{orcamento.formaPagamento || "Não informada"}</p>
                  {(orcamento.entrada ?? 0) > 0 && <div className="mt-2 text-xs font-bold text-foreground space-y-1"><p>Entrada no Pix: {formatarValor(orcamento.entrada ?? 0)}</p><p>Saldo no cartão: {formatarValor((Math.round(orcamento.valorTotal * 100) - Math.round((orcamento.entrada ?? 0) * 100)) / 100)}</p></div>}
                  {orcamento.parcelamento && <p className="mt-1 text-xs text-muted-foreground break-words">{orcamento.parcelamento}</p>}
                  {(orcamento.formaPagamento === "Pix" || (orcamento.entrada ?? 0) > 0) && orcamento.pix && <div className="mt-3 border-t border-border pt-3 text-xs space-y-1"><p className="font-bold text-foreground break-words">Titular: {orcamento.pix.titular}</p><p className="text-muted-foreground break-all">Chave Pix: {orcamento.pix.chave}</p>{orcamento.pix.demonstracao && <p className="text-[11px] text-primary font-semibold">Demonstração — chave inválida, sem pagamento real.</p>}</div>}
                </div>
                {orcamento.observacoes && <div className="mt-4 border-l-2 border-primary/30 pl-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Observações e condições</p>
                  <p className="mt-2 text-xs leading-relaxed text-foreground whitespace-pre-wrap break-words">{orcamento.observacoes}</p>
                </div>}

                {/* STATUS */}

                {orcamento.status ===
                  "aguardando_aprovacao" && (
                  <div className="mt-4 rounded-2xl bg-yellow-50 border border-yellow-200 p-3">

                    <p className="text-xs font-extrabold text-yellow-700">
                      ⏳ Aguardando aprovação
                    </p>

                    <p className="mt-1 text-[11px] text-yellow-600 leading-relaxed">
                      O cliente precisa analisar este orçamento.
                    </p>

                  </div>
                )}

                {gpsAtivo && (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">
                    <Radio size={16} className="animate-pulse" />
                    <div>
                      <p className="text-xs font-extrabold">
                        Atendimento iniciado
                      </p>
                      <p className="mt-0.5 text-[11px]">
                        O cliente já consegue acompanhar sua localização em tempo real.
                      </p>
                    </div>
                  </div>
                )}

                {podeIniciarServico && (
                  <button
                    type="button"
                    onClick={() => iniciarServicoPelaConversa(orcamento)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                  >
                    <PlayCircle size={16} />
                    Iniciar serviço e liberar GPS
                  </button>
                )}

                {orcamento.status ===
                  "aprovado" && (
                  <div className="mt-4 rounded-2xl bg-green-50 border border-green-200 p-3">

                    <p className="text-xs font-extrabold text-green-700">
                      ✓ Orçamento aprovado
                    </p>

                    <p className="mt-1 text-[11px] text-green-600 leading-relaxed">
                      O cliente aprovou esta proposta.
                    </p>

                  </div>
                )}

                {podeInformarConclusao && (
                  <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                    <div className="flex items-start gap-2">
                      <ShieldCheck size={16} className="mt-0.5 shrink-0 text-blue-700 dark:text-blue-300" />
                      <div>
                        <p className="text-xs font-extrabold text-blue-800 dark:text-blue-200">
                          Pagamento retido com segurança
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-blue-700 dark:text-blue-300">
                          Ao concluir, o cliente será notificado. O valor só seguirá para aprovação depois da confirmação dele.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => informarServicoConcluido(orcamento)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                    >
                      <CheckCircle2 size={15} />
                      Serviço concluído
                    </button>
                  </div>
                )}

                {completionRecord?.status === "awaiting_client_confirmation" && (
                  <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
                    <div className="flex items-start gap-2">
                      <Clock3 size={15} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" />
                      <div>
                        <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                          Aguardando confirmação do cliente
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-amber-600 dark:text-amber-400">
                          A notificação foi enviada e o valor permanece retido no provedor de pagamento.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {completionRecord?.status === "release_requested" && (
                  <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                    <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      ✓ Cliente confirmou a conclusão
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-emerald-600 dark:text-emerald-400">
                      A liberação foi enviada para aprovação. O repasse ainda não foi confirmado.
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
                      ✓ Valor repassado
                    </p>
                  </div>
                )}

                {orcamento.status ===
                  "recusado" && (
                  <div className="mt-4 rounded-2xl bg-red-50 border border-red-200 p-3">

                    <p className="text-xs font-extrabold text-red-600">
                      Orçamento recusado
                    </p>

                    <p className="mt-1 text-[11px] text-red-500 leading-relaxed">
                      Você pode conversar com o cliente e enviar uma nova versão.
                    </p>

                  </div>
                )}

                {orcamento.status ===
                  "substituido" && (
                  <div className="mt-4 rounded-2xl bg-muted border border-border p-3">

                    <p className="text-xs font-extrabold text-foreground">
                      Orçamento substituído
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Uma nova versão foi enviada.
                    </p>

                  </div>
                )}
                {/* AÇÕES */}

                {podeEditarOuExcluir && (
                  <div className="mt-3 flex gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        editarOrcamento(
                          orcamento
                        )
                      }
                      className="flex-1 h-9 rounded-xl bg-muted hover:bg-primary/10 text-foreground text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Pencil size={14} />
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        excluirOrcamento(
                          orcamento.id
                        )
                      }
                      className="flex-1 h-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Trash2 size={14} />
                      Excluir
                    </button>

                  </div>
                )}


              </div>
            );
          }
        )}

      </div>

      {/* CAMPO DE MENSAGEM */}

      <div
        className="flex-shrink-0 px-4 py-3 bg-card border-t border-border"
        style={{
          paddingBottom:
            "max(0.75rem, env(safe-area-inset-bottom))",
        }}
      >

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() =>
              setNotificacao(
                "Envio de fotos será conectado junto ao armazenamento de arquivos."
              )
            }
            className="w-10 h-10 rounded-2xl bg-muted hover:bg-muted/70 flex items-center justify-center flex-shrink-0 transition"
            aria-label="Enviar foto"
          >
            <Camera
              size={15}
              className="text-muted-foreground"
            />
          </button>

          <input
            value={text}
            onChange={(e) =>
              setText(e.target.value)
            }
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey
              ) {
                e.preventDefault();
                enviarMensagem();
              }
            }}
            placeholder="Digite uma mensagem..."
            className="flex-1 min-w-0 bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
          />

          <button
            type="button"
            onClick={enviarMensagem}
            disabled={!text.trim()}
            className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center flex-shrink-0 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Enviar mensagem"
          >
            <Send
              size={15}
              className="text-white"
            />
          </button>

        </div>

      </div>

      {/* =====================================================
          MODAL — CRIAR / EDITAR ORÇAMENTO
      ===================================================== */}

      {mostrarFormulario && (
        <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-[2px] flex items-end md:items-center justify-center">

          <div className="w-full md:max-w-lg max-h-[90vh] overflow-y-auto bg-background rounded-t-3xl md:rounded-3xl shadow-2xl">

            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 py-4">

              <div className="flex items-center justify-between gap-3">

                <div>

                  <div className="flex items-center gap-2">

                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">

                      <FileText
                        size={17}
                        className="text-primary"
                      />

                    </div>

                    <h2 className="text-lg font-extrabold text-foreground">
                      {orcamentoEditando
                        ? "Editar orçamento"
                        : "Criar orçamento"}
                    </h2>

                  </div>

                  <p className="text-xs text-muted-foreground mt-2">
                    {orcamentoEditando
                      ? `Atualize o orçamento para ${client.name}`
                      : `Envie uma proposta para ${client.name}`}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={fecharFormulario}
                  className="w-9 h-9 rounded-2xl bg-muted hover:bg-muted/70 flex items-center justify-center text-lg text-muted-foreground transition"
                  aria-label="Fechar formulário"
                >
                  ×
                </button>

              </div>

            </div>

            <div className="p-5 space-y-4">

              <div className="flex items-start gap-3 pt-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-extrabold text-primary">01</span>
                <div><h3 className="text-sm font-extrabold text-foreground">Defina o serviço</h3><p className="mt-0.5 text-[11px] text-muted-foreground">Explique ao cliente o que está incluído.</p></div>
              </div>

              {/* SERVIÇO */}

              <div>

                <label htmlFor="orcamento-servico" className="text-xs font-bold text-foreground">Nome do serviço</label>

                <input id="orcamento-servico" value={servico}
                  onChange={(e) =>
                    setServico(
                      e.target.value
                    )
                  }
                  maxLength={100}
                  className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border focus:outline-none focus:border-primary"
                />

              </div>

              {/* DESCRIÇÃO */}

              <div>

                <label htmlFor="orcamento-descricao" className="text-xs font-bold text-foreground">O que será realizado</label>

                <textarea id="orcamento-descricao" value={descricao}
                  onChange={(e) =>
                    setDescricao(
                      e.target.value
                    )
                  }
                  rows={3}
                  placeholder="Ex.: instalar 3 tomadas, substituir o disjuntor e testar o circuito."
                  maxLength={1000}
                  className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border resize-none focus:outline-none focus:border-primary"
                />

              </div>

              {/* =================================================
                  LOCAL DO SERVIÇO
              ================================================= */}

              <div className="rounded-3xl border border-primary/20 bg-primary/5 p-4">

                <div className="flex items-start gap-3">

                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">

                    <MapPin
                      size={18}
                      className="text-primary"
                    />

                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-sm font-extrabold text-foreground">
                      Local do serviço
                    </p>

                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Endereço cadastrado pelo cliente.
                    </p>

                  </div>

                </div>

                <div className="mt-4 rounded-2xl bg-background border border-border p-3">

                  <p className="text-[10px] text-muted-foreground">
                    Endereço
                  </p>

                  <p className="text-xs font-bold text-foreground mt-1">
                    {client.endereco}
                  </p>

                </div>

                <div className="grid grid-cols-2 gap-3 mt-3">

                  <div>

                    <label className="text-[10px] font-bold text-foreground">
                      Distância
                    </label>

                    <div className="mt-1 bg-background border border-border rounded-2xl px-4 py-3 text-sm font-extrabold text-foreground">
                      {calcularDistanciaKm().toFixed(
                        1
                      )}{" "}
                      km
                    </div>

                  </div>

                  <div>

                    <label htmlFor="orcamento-valorPorKm" className="text-[10px] font-bold text-foreground">Valor por KM</label>

                    <input id="orcamento-valorPorKm" type="text"
                      inputMode="decimal"
                      value={valorPorKm}
                      onChange={(e) =>
                        setValorPorKm(
                          e.target.value.replace(/[^0-9.,]/g, "")
                        )
                      }
                      className="w-full mt-1 bg-background border border-border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                    />

                  </div>

                </div>

                <div className="mt-3 rounded-2xl bg-background border border-border p-3">

                  <div className="flex items-center justify-between gap-3">

                    <div>

                      <p className="text-[10px] text-muted-foreground">
                        Deslocamento
                      </p>

                      <p className="text-sm font-black text-primary mt-1">
                        {formatarValor(
                          calcularDeslocamento()
                        )}
                      </p>

                    </div>

                    <Map
                      size={18}
                      className="text-primary"
                    />

                  </div>

                </div>

                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        client.endereco
                      )}`,
                      "_blank"
                    );
                  }}
                  className="w-full mt-3 rounded-2xl bg-primary text-primary-foreground py-3 text-xs font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <Map size={14} />
                  Ver local no Google Maps
                </button>

              </div>

              <div className="flex items-start gap-3 pt-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-extrabold text-primary">02</span>
                <div><h3 className="text-sm font-extrabold text-foreground">Monte os valores</h3><p className="mt-0.5 text-[11px] text-muted-foreground">Informe os custos em reais. O total é atualizado abaixo.</p></div>
              </div>

              {/* VALORES */}

              <div className="grid grid-cols-2 gap-3">

                <div>

                  <label htmlFor="orcamento-materiais" className="text-xs font-bold text-foreground">Materiais (R$)</label>

                  <input id="orcamento-materiais" type="text"
                    inputMode="decimal"
                    value={materiais}
                    onChange={(e) =>
                      setMateriais(
                        e.target.value.replace(/[^0-9.,]/g, "")
                      )
                    }
                    className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border focus:outline-none focus:border-primary"
                  />

                </div>

                <div>

                  <label htmlFor="orcamento-maoDeObra" className="text-xs font-bold text-foreground">Mão de obra (R$)</label>

                  <input id="orcamento-maoDeObra" type="text"
                    inputMode="decimal"
                    value={maoDeObra}
                    onChange={(e) =>
                      setMaoDeObra(
                        e.target.value.replace(/[^0-9.,]/g, "")
                      )
                    }
                    className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border focus:outline-none focus:border-primary"
                  />

                </div>

              </div>

              {/* DESCONTO */}

              <div>

                <label htmlFor="orcamento-desconto" className="text-xs font-bold text-foreground">Desconto (R$)</label>

                <input id="orcamento-desconto" type="text"
                  inputMode="decimal"
                  value={desconto}
                  onChange={(e) =>
                    setDesconto(
                      e.target.value.replace(/[^0-9.,]/g, "")
                    )
                  }
                  className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border focus:outline-none focus:border-primary"
                />

              </div>

              <div className="flex items-start gap-3 pt-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-extrabold text-primary">03</span>
                <div><h3 className="text-sm font-extrabold text-foreground">Combine as condições</h3><p className="mt-0.5 text-[11px] text-muted-foreground">Deixe claros o prazo e a forma de pagamento.</p></div>
              </div>

              {/* PRAZO */}
              <div>
                <label htmlFor="orcamento-prazo" className="text-xs font-bold text-foreground">Prazo de execução</label>
                <input id="orcamento-prazo" value={prazo} onChange={e => setPrazo(e.target.value)} maxLength={50} placeholder="Ex.: 2 dias" className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border focus:outline-none focus:border-primary" />
              </div>

              {/* FORMA DE PAGAMENTO */}
              <fieldset className="rounded-2xl border border-border p-4 space-y-4">
                <legend className="px-1 text-xs font-extrabold text-foreground">Forma de pagamento</legend>
                <div className="grid grid-cols-2 gap-3">
                  {["Pix", "Cartão de crédito"].map(forma => (
                    <label key={forma} className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-bold cursor-pointer ${formaPagamento === forma ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-foreground"}`}>
                      <input type="radio" name="forma-pagamento-orcamento" value={forma} checked={formaPagamento === forma} onChange={() => trocarPagamento(forma)} className="accent-blue-600" />
                      {forma}
                    </label>
                  ))}
                </div>
                {!ehPix && <div>
                  <label htmlFor="orcamento-parcelas" className="text-xs font-bold text-foreground">Número de parcelas</label>
                  <select id="orcamento-parcelas" value={parcelas} onChange={e => { setParcelas(Number(e.target.value)); setErroPagamento(""); }} className="w-full mt-1 bg-background rounded-xl px-3 py-3 text-sm text-foreground border border-border focus:outline-none focus:border-primary">
                    {Array.from({ length: limiteParcelas }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n === 1 ? "1x — à vista no cartão" : `${n}x no cartão`}</option>)}
                  </select>
                  <p className="mt-2 text-[11px] text-muted-foreground">Parcelamento proposto. Disponibilidade, juros e valor final das parcelas precisam ser confirmados no pagamento.</p>
                </div>}
                {!ehPix && <div className="space-y-3 border-t border-border pt-3">
                  <label className="flex items-center gap-2 text-xs font-bold text-foreground"><input type="checkbox" checked={cobrarEntrada} onChange={e => { setCobrarEntrada(e.target.checked); setValorEntrada(""); setErroPagamento(""); }} />Cobrar entrada via Pix</label>
                  <p className="text-[11px] text-muted-foreground">Disponível também para saldo em 1x no cartão. A entrada é descontada do total.</p>
                  {cobrarEntrada && <div><label htmlFor="entrada-orcamento" className="text-xs font-bold text-foreground">Valor da entrada (R$)</label><input id="entrada-orcamento" inputMode="decimal" value={valorEntrada} onChange={e => { setValorEntrada(e.target.value.replace(/[^0-9.,]/g, "")); setErroPagamento(""); }} placeholder="Ex.: 200,00" className="w-full mt-1 rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground" /></div>}
                </div>}
                {(ehPix || cobrarEntrada) && <div className="space-y-3">
                  <p className="text-xs font-bold text-foreground">{ehPix ? "Pix à vista" : "Pix da entrada"}</p>
                  <label htmlFor="orcamento-origem-pix" className="block text-xs text-muted-foreground">Chave para recebimento</label>
                  <select id="orcamento-origem-pix" value={origemPix} onChange={e => { setOrigemPix(e.target.value as "cadastro" | "informar" | "demonstracao"); setErroPagamento(""); }} className="w-full bg-background rounded-xl px-3 py-3 text-sm text-foreground border border-border">
                    <option value="demonstracao">Chave de demonstração — xxxxxxxxx</option>
                    <option value="cadastro" disabled={!pixCadastrado?.chave}>Usar chave do cadastro{!pixCadastrado?.chave ? " — não disponível" : ""}</option>
                    <option value="informar">Informar chave já registrada no banco</option>
                  </select>
                  {origemPix === "demonstracao" ? <div className="rounded-xl bg-primary/5 border border-primary/20 p-3"><p className="text-sm font-bold text-primary">xxxxxxxxx</p><p className="mt-1 text-[11px] text-muted-foreground">Chave inválida, apenas para demonstração. Não permite receber pagamentos.</p></div> : origemPix === "cadastro" && pixCadastrado ? <div className="rounded-xl bg-muted p-3 text-xs space-y-1"><p className="font-bold text-foreground break-words">{pixCadastrado.titular}</p><p className="text-muted-foreground break-all">{pixCadastrado.chave}</p></div> : <>
                    <label htmlFor="orcamento-chave-pix" className="block text-xs font-bold text-foreground">Chave Pix</label>
                    <input id="orcamento-chave-pix" value={chavePix} onChange={e => { setChavePix(e.target.value); setErroPagamento(""); }} maxLength={140} placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" className="w-full bg-background rounded-xl px-3 py-3 text-sm text-foreground border border-border" />
                    <label htmlFor="orcamento-titular-pix" className="block text-xs font-bold text-foreground">Titular da conta</label>
                    <input id="orcamento-titular-pix" value={titularPix} onChange={e => { setTitularPix(e.target.value); setErroPagamento(""); }} maxLength={150} placeholder="Nome do titular no banco" className="w-full bg-background rounded-xl px-3 py-3 text-sm text-foreground border border-border" />
                  </>}
                  <p className="text-[11px] leading-relaxed text-muted-foreground">Para usar uma chave aleatória, crie-a no aplicativo do seu banco e cole aqui. O cadastro desta proposta não verifica a titularidade nem confirma recebimento.</p>
                </div>}
                {erroPagamento && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">{erroPagamento}</p>}
              </fieldset>

              {/* OBSERVAÇÕES */}

              <div>

                <label htmlFor="orcamento-observacoes" className="text-xs font-bold text-foreground">Observações</label>

                <textarea id="orcamento-observacoes" value={observacoes}
                  onChange={(e) =>
                    setObservacoes(
                      e.target.value
                    )
                  }
                  rows={3}
                  placeholder="Ex.: itens inclusos, responsabilidades e condições para executar o serviço."
                  maxLength={500}
                  className="w-full mt-1 bg-muted rounded-2xl px-4 py-3 text-sm border border-border resize-none focus:outline-none focus:border-primary"
                />

              </div>

              <div className="flex items-start gap-3 pt-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-extrabold text-primary">04</span>
                <div><h3 className="text-sm font-extrabold text-foreground">Confira antes de enviar</h3><p className="mt-0.5 text-[11px] text-muted-foreground">Revise o resumo da proposta antes de confirmar.</p></div>
              </div>

              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3">
                <div className="flex items-center gap-2"><FileText size={16} className="text-primary" /><p className="text-[10px] font-extrabold uppercase tracking-wide text-primary">Resumo da proposta</p></div>
                <p className="text-xs text-muted-foreground break-words">Para <span className="font-bold text-foreground">{client.name}</span></p>
                <p className="text-base font-extrabold text-foreground break-words">{servico.trim() || "Informe o serviço"}</p>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words leading-relaxed">{descricao.trim() || "Descreva o que será realizado."}</p>
                <dl className="text-xs space-y-2 border-t border-primary/15 pt-3">
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Materiais</dt><dd className="font-bold text-foreground">{formatarValor(Math.max(0, parseValorMonetario(materiais)))}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Mão de obra</dt><dd className="font-bold text-foreground">{formatarValor(Math.max(0, parseValorMonetario(maoDeObra)))}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Deslocamento</dt><dd className="font-bold text-foreground">{formatarValor(calcularDeslocamento())}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Desconto aplicado</dt><dd className="font-bold text-emerald-600 dark:text-emerald-400">− {formatarValor(Math.min(Math.max(0, parseValorMonetario(desconto)), Math.max(0, parseValorMonetario(materiais)) + Math.max(0, parseValorMonetario(maoDeObra))))}</dd></div>
                </dl>
                <div className="border-t border-primary/15 pt-3"><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Total para o cliente</p><p className="text-3xl font-extrabold text-primary mt-1 break-words">{formatarValor(calcularTotal())}</p></div>
                <div className="border-t border-primary/15 pt-3 space-y-2 text-xs">
                  <p className="text-muted-foreground">Prazo: <span className="font-bold text-foreground break-words">{prazo.trim() || "Não informado"}</span></p>
                  <p className="text-foreground break-words">{formaPagamento.trim() || "Informe a forma de pagamento"}</p>
                  <p className="text-muted-foreground break-words">{parcelamento}</p>
                  {!ehPix && cobrarEntrada && Number.isFinite(entrada) && entrada > 0 && entrada < calcularTotal() && <div className="rounded-xl border border-border p-3 space-y-1"><p className="font-bold text-foreground">Entrada no Pix: {formatarValor(entrada)}</p><p className="text-foreground">Saldo no cartão: {formatarValor((Math.round(calcularTotal() * 100) - Math.round(entrada * 100)) / 100)}</p><details><summary className="cursor-pointer text-primary font-bold">Ver divisão do saldo em {parcelas}x</summary>{parcelasEmCentavos(calcularTotal(), entrada, parcelas).map((v, i) => <p key={i} className="mt-1 text-muted-foreground">{i + 1}ª parcela: {formatarValor(v / 100)}</p>)}</details><p className="text-[10px] text-muted-foreground">Divisão demonstrativa, sem simulação de juros.</p></div>}
                  {(ehPix || cobrarEntrada) && pixAtual?.chave && <div className="text-xs space-y-1"><p className="font-bold text-foreground break-words">Titular: {pixAtual.titular}</p><p className="text-muted-foreground break-all">Chave Pix: {pixAtual.chave}</p>{origemPix === "demonstracao" && <p className="text-[11px] text-primary font-semibold">Demonstração — chave inválida, sem pagamento real.</p>}</div>}
                  {observacoes.trim() && <p className="text-muted-foreground whitespace-pre-wrap break-words">{observacoes}</p>}
                </div>
              </div>

              {/* BOTÃO PRINCIPAL */}

              <button
                type="button"
                onClick={
                  orcamentoEditando
                    ? salvarEdicaoOrcamento
                    : criarOrcamento
                }
                className="w-full bg-primary text-primary-foreground rounded-2xl py-3.5 text-sm font-extrabold active:scale-[0.98] hover:opacity-90 transition shadow-sm"
              >
                {orcamentoEditando
                  ? "Salvar alterações"
                  : "Enviar orçamento"}
              </button>

              {/* CANCELAR */}

              <button
                type="button"
                onClick={fecharFormulario}
                className="w-full rounded-2xl py-3 text-sm font-bold text-muted-foreground hover:bg-muted transition"
              >
                Cancelar
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =====================================================
          MODAL — EXCLUSÃO
      ===================================================== */}

      {orcamentoExcluindo && (
        <div
          className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-[3px] flex items-center justify-center px-5"
          onClick={() =>
            setOrcamentoExcluindo(null)
          }
        >

          <div
            className="w-full max-w-sm bg-background rounded-[2rem] shadow-2xl border border-border p-5"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="flex justify-center">

              <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center">

                <Trash2
                  size={25}
                  className="text-red-500"
                />

              </div>

            </div>

            <div className="text-center mt-4">

              <h2 className="text-lg font-extrabold text-foreground">
                Excluir orçamento?
              </h2>

              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Tem certeza que deseja excluir este orçamento?
                Essa ação não poderá ser desfeita.
              </p>

            </div>

            <div className="mt-4 rounded-2xl bg-muted/60 border border-border p-3">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">

                  <FileText
                    size={17}
                    className="text-primary"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-xs font-extrabold text-foreground truncate">
                    {orcamentoExcluindo.servico}
                  </p>

                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Versão{" "}
                    {orcamentoExcluindo.versao}
                  </p>

                </div>

                <p className="text-sm font-extrabold text-primary whitespace-nowrap">
                  {formatarValor(
                    orcamentoExcluindo.valorTotal
                  )}
                </p>

              </div>

            </div>

            <div className="grid grid-cols-2 gap-3 mt-5">

              <button
                type="button"
                onClick={() =>
                  setOrcamentoExcluindo(null)
                }
                className="h-11 rounded-2xl bg-muted hover:bg-muted/70 text-foreground text-xs font-extrabold transition"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={
                  confirmarExclusaoOrcamento
                }
                className="h-11 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >

                <Trash2
                  size={14}
                />

                Excluir

              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default ProviderMessagesScreen;
