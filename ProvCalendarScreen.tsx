import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock3,
  MapPin,
  Phone,
  User,
  Wrench,
  Trash2,
  X,
  Navigation,
  Route,
  Map,
  Pencil,
  PlayCircle,
  Radio,
} from "lucide-react";

import {
  canProviderComplete,
  createServiceKey,
  type ServiceCompletionMap,
  type ServiceCompletionPayload,
} from "./figma/serviceCompletion";

import {
  createTrackingKey,
  type ServiceTrackingMap,
  type ServiceTrackingPayload,
} from "./figma/serviceTracking";

/* =========================================================
   TIPOS
========================================================= */

type Agendamento = {
  id: number;

  data: string; // YYYY-MM-DD
  horario: string; // HH:MM

  cliente: string;
  servico: string;
  telefone: string;

  endereco: string;

  // GPS do cliente
  latitude: number | null;
  longitude: number | null;

  // Deslocamento
  distanciaKm: number | null;
  valorPorKm: number | null;
  valorDeslocamento: number | null;

  // Valores
  valor: string;
  valorTotal: number | null;

  observacoes: string;
};

type NovoAgendamento = {
  cliente: string;
  servico: string;
  horario: string;
  telefone: string;
  endereco: string;

  latitude: number | null;
  longitude: number | null;

  distanciaKm: string;
  valorPorKm: string;

  valor: string;
  observacoes: string;
};

type ProviderCalendarScreenProps = {
  onBack: () => void;
  providerId?: number;
  completionRecords?: ServiceCompletionMap;
  trackingRecords?: ServiceTrackingMap;
  onStartService?: (payload: ServiceTrackingPayload) => void;
  onScheduleChange?: (payload: ServiceTrackingPayload) => void;
  onProviderComplete?: (payload: ServiceCompletionPayload) => void;
};

/* =========================================================
   CONSTANTES
========================================================= */

const estadoInicialAgendamento: NovoAgendamento = {
  cliente: "",
  servico: "",
  horario: "",
  telefone: "",
  endereco: "",

  latitude: null,
  longitude: null,

  distanciaKm: "",
  valorPorKm: "",

  valor: "",
  observacoes: "",
};

/* =========================================================
   FUNÇÃO — DATA YYYY-MM-DD
========================================================= */

const formatarData = (
  ano: number,
  mes: number,
  dia: number
): string => {
  return `${ano}-${String(mes + 1).padStart(
    2,
    "0"
  )}-${String(dia).padStart(2, "0")}`;
};

/* =========================================================
   COMPONENTE
========================================================= */

function ProviderCalendarScreen({
  onBack,
  providerId = 1,
  completionRecords,
  trackingRecords,
  onStartService,
  onScheduleChange,
  onProviderComplete,
}: ProviderCalendarScreenProps) {
  /* =======================================================
     DATA ATUAL
  ======================================================= */

  const hoje = new Date();

  const hojeFormatado = formatarData(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  );

  /* =======================================================
     ESTADOS DO CALENDÁRIO
  ======================================================= */

  const [mesAtual, setMesAtual] = useState(
    new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      1
    )
  );

  const [diaSelecionado, setDiaSelecionado] =
    useState<number | null>(hoje.getDate());

  /* =======================================================
     FORMULÁRIO
  ======================================================= */

  const [mostrarFormulario, setMostrarFormulario] =
    useState(false);

  const [agendamentoEditandoId, setAgendamentoEditandoId] =
    useState<number | null>(null);

  const [novoAgendamento, setNovoAgendamento] =
    useState<NovoAgendamento>({
      ...estadoInicialAgendamento,
    });

  /* =======================================================
     LOCALIZAÇÃO DO PRESTADOR
  ======================================================= */

  const [localizacaoPrestador, setLocalizacaoPrestador] =
    useState<{
      latitude: number;
      longitude: number;
    } | null>(null);

  const [buscandoLocalizacao, setBuscandoLocalizacao] =
    useState(false);

  /* =======================================================
     AGENDAMENTOS
  ======================================================= */

  const [agendamentos, setAgendamentos] =
    useState<Agendamento[]>([
      {
        id: 1,

        data: hojeFormatado,
        horario: "14:00",

        cliente: "João da Silva",
        servico: "Instalação elétrica",
        telefone: "(48) 99999-9999",

        endereco: "Rua das Flores, 120",

        latitude: null,
        longitude: null,

        distanciaKm: 8.5,
        valorPorKm: 2.5,
        valorDeslocamento: 21.25,

        valor: "250",
        valorTotal: 271.25,

        observacoes:
          "Levar material para instalação.",
      },

      {
        id: 2,

        data: formatarData(
          hoje.getFullYear(),
          hoje.getMonth(),
          hoje.getDate() + 1
        ),
        horario: "09:00",

        cliente: "Restaurante Central",
        servico: "Manutenção de freezer",
        telefone: "(48) 98888-8888",

        endereco: "Av. Brasil, 500",

        latitude: null,
        longitude: null,

        distanciaKm: 12,
        valorPorKm: 2.5,
        valorDeslocamento: 30,

        valor: "400",
        valorTotal: 430,

        observacoes:
          "Verificar compressor e termostato.",
      },
    ]);

  /* =======================================================
     ORÇAMENTO APROVADO/PAGO ENTRA AUTOMATICAMENTE NA AGENDA
  ======================================================= */

  useEffect(() => {
    const servicosExternos = (
      Object.values(trackingRecords ?? {}) as ServiceTrackingPayload[]
    ).filter(
      (registro) =>
        registro.providerId === providerId &&
        Boolean(registro.scheduledDate) &&
        Boolean(registro.scheduledTime)
    );

    if (servicosExternos.length === 0) {
      return;
    }

    setAgendamentos((anteriores) => {
      const proximos = [...anteriores];

      servicosExternos.forEach((registro, indice) => {
        const existente = proximos.findIndex(
          (agendamento) =>
            agendamento.servico.trim().toLocaleLowerCase("pt-BR") ===
            registro.serviceName.trim().toLocaleLowerCase("pt-BR")
        );

        const base: Agendamento = {
          id: existente >= 0
            ? proximos[existente].id
            : Date.now() + indice,
          data: registro.scheduledDate!,
          horario: registro.scheduledTime!,
          cliente: registro.clientName,
          servico: registro.serviceName,
          telefone:
            existente >= 0 ? proximos[existente].telefone : "",
          endereco: registro.serviceAddress,
          latitude: registro.serviceLocation?.lat ?? null,
          longitude: registro.serviceLocation?.lng ?? null,
          distanciaKm:
            existente >= 0 ? proximos[existente].distanciaKm : null,
          valorPorKm:
            existente >= 0 ? proximos[existente].valorPorKm : null,
          valorDeslocamento:
            existente >= 0 ? proximos[existente].valorDeslocamento : null,
          valor: existente >= 0 ? proximos[existente].valor : "",
          valorTotal:
            existente >= 0 ? proximos[existente].valorTotal : null,
          observacoes:
            existente >= 0
              ? proximos[existente].observacoes
              : "Agendado automaticamente após aprovação e pagamento.",
        };

        if (existente >= 0) {
          proximos[existente] = base;
        } else {
          proximos.push(base);
        }
      });

      return proximos.sort((a, b) =>
        `${a.data} ${a.horario}`.localeCompare(
          `${b.data} ${b.horario}`
        )
      );
    });
  }, [providerId, trackingRecords]);

  /* =======================================================
     DADOS DO MÊS
  ======================================================= */

  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();

  const nomeMes = mesAtual.toLocaleDateString(
    "pt-BR",
    {
      month: "long",
      year: "numeric",
    }
  );

  /* =======================================================
     PRIMEIRO DIA DO MÊS
     Calendário começa na segunda-feira
  ======================================================= */

  const primeiroDiaJS = new Date(
    ano,
    mes,
    1
  ).getDay();

  const primeiroDia =
    primeiroDiaJS === 0
      ? 6
      : primeiroDiaJS - 1;

  /* =======================================================
     QUANTIDADE DE DIAS
  ======================================================= */

  const diasNoMes = new Date(
    ano,
    mes + 1,
    0
  ).getDate();

  /* =======================================================
     CALENDÁRIO
  ======================================================= */

  const diasCalendario = useMemo<
    (number | null)[]
  >(() => {
    const resultado: (number | null)[] = [];

    for (
      let i = 0;
      i < primeiroDia;
      i++
    ) {
      resultado.push(null);
    }

    for (
      let dia = 1;
      dia <= diasNoMes;
      dia++
    ) {
      resultado.push(dia);
    }

    return resultado;
  }, [primeiroDia, diasNoMes]);

  /* =======================================================
     DATA SELECIONADA
  ======================================================= */

  const dataSelecionada =
    diaSelecionado !== null
      ? formatarData(
          ano,
          mes,
          diaSelecionado
        )
      : null;

  /* =======================================================
     NAVEGAÇÃO DO MÊS
  ======================================================= */

  const voltarMes = () => {
    setMesAtual(
      new Date(
        ano,
        mes - 1,
        1
      )
    );

    setDiaSelecionado(null);
    setMostrarFormulario(false);
  };

  const avancarMes = () => {
    setMesAtual(
      new Date(
        ano,
        mes + 1,
        1
      )
    );

    setDiaSelecionado(null);
    setMostrarFormulario(false);
  };

  const irParaHoje = () => {
    setMesAtual(
      new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        1
      )
    );

    setDiaSelecionado(
      hoje.getDate()
    );

    setMostrarFormulario(false);
  };

  const selecionarDia = (dia: number) => {
    setDiaSelecionado(dia);
    setMostrarFormulario(false);
  };

  /* =======================================================
     GPS DO PRESTADOR
  ======================================================= */

  const obterLocalizacaoPrestador = () => {
    if (!navigator.geolocation) {
      window.alert(
        "Seu dispositivo não oferece suporte à localização."
      );

      return;
    }

    setBuscandoLocalizacao(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocalizacaoPrestador({
          latitude:
            position.coords.latitude,
          longitude:
            position.coords.longitude,
        });

        setBuscandoLocalizacao(false);
      },
      () => {
        setBuscandoLocalizacao(false);

        window.alert(
          "Não foi possível obter sua localização. Verifique a permissão do GPS."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  /* =======================================================
     ABRIR GOOGLE MAPS PELO ENDEREÇO
  ======================================================= */

  const abrirEnderecoGoogleMaps = (
    endereco: string
  ) => {
    if (!endereco.trim()) {
      window.alert(
        "Informe o endereço do cliente primeiro."
      );

      return;
    }

    const url =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(endereco);

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* =======================================================
     ABRIR ROTA PARA O CLIENTE
  ======================================================= */

  const abrirGoogleMaps = (
    agendamento: Agendamento
  ) => {
    let destino = "";

    if (
      agendamento.latitude !== null &&
      agendamento.longitude !== null
    ) {
      destino = `${agendamento.latitude},${agendamento.longitude}`;
    } else if (agendamento.endereco) {
      destino = agendamento.endereco;
    }

    if (!destino) {
      window.alert(
        "Este atendimento não possui localização cadastrada."
      );

      return;
    }

    let url = "";

    if (localizacaoPrestador) {
      const origem =
        `${localizacaoPrestador.latitude},` +
        `${localizacaoPrestador.longitude}`;

      url =
        "https://www.google.com/maps/dir/?api=1" +
        `&origin=${encodeURIComponent(origem)}` +
        `&destination=${encodeURIComponent(destino)}` +
        "&travelmode=driving";
    } else {
      url =
        "https://www.google.com/maps/dir/?api=1" +
        `&destination=${encodeURIComponent(destino)}` +
        "&travelmode=driving";
    }

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* =======================================================
     INICIAR ATENDIMENTO E LIBERAR GPS PARA O CLIENTE
  ======================================================= */

  const iniciarAtendimento = (
    agendamento: Agendamento
  ) => {
    if (agendamento.data !== hojeFormatado) {
      window.alert(
        "O atendimento só pode ser iniciado no dia agendado."
      );
      return;
    }

    const serviceKey = createServiceKey(
      providerId,
      agendamento.servico
    );

    if (
      completionRecords &&
      !completionRecords[serviceKey]
    ) {
      window.alert(
        "Este serviço ainda aguarda aprovação e pagamento do cliente."
      );
      return;
    }

    if (!onStartService) {
      window.alert(
        "Conecte onStartService no App para iniciar o GPS em tempo real."
      );
      return;
    }

    onStartService({
      providerId,
      serviceName: agendamento.servico,
      clientName: agendamento.cliente,
      serviceAddress: agendamento.endereco,
      serviceLocation:
        agendamento.latitude !== null &&
        agendamento.longitude !== null
          ? {
              lat: agendamento.latitude,
              lng: agendamento.longitude,
            }
          : undefined,
      scheduledDate: agendamento.data,
      scheduledTime: agendamento.horario,
    });
  };

  const estaPago = (agendamento: Agendamento) => {
    if (!completionRecords) {
      return true;
    }

    return Boolean(
      completionRecords[
        createServiceKey(providerId, agendamento.servico)
      ]
    );
  };

  const estaCompartilhandoGps = (
    agendamento: Agendamento
  ) =>
    trackingRecords?.[
      createTrackingKey(providerId, agendamento.servico)
    ]?.status === "sharing";

  /* =======================================================
     CONCLUIR SERVIÇO PELA ORDEM DE SERVIÇO
  ======================================================= */

  const informarServicoConcluidoNaOS = (
    agendamento: Agendamento
  ) => {
    const serviceKey = createServiceKey(
      providerId,
      agendamento.servico
    );

    const registroAtual = completionRecords?.[serviceKey];

    if (!canProviderComplete(registroAtual?.status)) {
      window.alert(
        "Este serviço não pode ser concluído neste momento."
      );
      return;
    }

    if (!onProviderComplete) {
      window.alert(
        "A conclusão do serviço ainda não está conectada ao App."
      );
      return;
    }

    const valorServico = Number(
      agendamento.valor.replace(",", ".")
    );

    onProviderComplete({
      providerId,
      serviceName: agendamento.servico,
      clientName: agendamento.cliente,
      amount:
        agendamento.valorTotal ??
        (Number.isFinite(valorServico)
          ? valorServico
          : undefined),
    });
  };

  /* =======================================================
     ABRIR FORMULÁRIO
  ======================================================= */

  const abrirNovoAgendamento = () => {
    if (diaSelecionado === null) {
      const mesmoMes =
        ano === hoje.getFullYear() &&
        mes === hoje.getMonth();

      setDiaSelecionado(
        mesmoMes
          ? hoje.getDate()
          : 1
      );
    }

    setNovoAgendamento({
      ...estadoInicialAgendamento,
    });

    setAgendamentoEditandoId(null);

    setMostrarFormulario(true);
  };

  /* =======================================================
     FECHAR FORMULÁRIO
  ======================================================= */

  const fecharFormulario = () => {
    setMostrarFormulario(false);

    setNovoAgendamento({
      ...estadoInicialAgendamento,
    });

    setAgendamentoEditandoId(null);
  };

  const editarAgendamento = (agendamento: Agendamento) => {
    const [anoAgendamento, mesAgendamento, diaAgendamento] =
      agendamento.data.split("-").map(Number);

    setMesAtual(
      new Date(anoAgendamento, mesAgendamento - 1, 1)
    );
    setDiaSelecionado(diaAgendamento);

    setNovoAgendamento({
      cliente: agendamento.cliente,
      servico: agendamento.servico,
      horario: agendamento.horario,
      telefone: agendamento.telefone,
      endereco: agendamento.endereco,
      latitude: agendamento.latitude,
      longitude: agendamento.longitude,
      distanciaKm:
        agendamento.distanciaKm === null
          ? ""
          : String(agendamento.distanciaKm),
      valorPorKm:
        agendamento.valorPorKm === null
          ? ""
          : String(agendamento.valorPorKm),
      valor: agendamento.valor,
      observacoes: agendamento.observacoes,
    });

    setAgendamentoEditandoId(agendamento.id);
    setMostrarFormulario(true);
  };

  /* =======================================================
     ALTERAR CAMPO
  ======================================================= */

  const atualizarCampo = <
    K extends keyof NovoAgendamento
  >(
    campo: K,
    valor: NovoAgendamento[K]
  ) => {
    setNovoAgendamento((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  /* =======================================================
     CALCULAR DESLOCAMENTO
  ======================================================= */

  const calcularDeslocamento = () => {
    const distancia = Number(
      novoAgendamento.distanciaKm.replace(
        ",",
        "."
      )
    );

    const valorKm = Number(
      novoAgendamento.valorPorKm.replace(
        ",",
        "."
      )
    );

    if (
      !Number.isFinite(distancia) ||
      distancia < 0
    ) {
      return 0;
    }

    if (
      !Number.isFinite(valorKm) ||
      valorKm < 0
    ) {
      return 0;
    }

    return distancia * valorKm;
  };

  /* =======================================================
     SALVAR AGENDAMENTO
  ======================================================= */

  const salvarAgendamento = () => {
    if (diaSelecionado === null) {
      window.alert(
        "Selecione um dia no calendário."
      );

      return;
    }

    const cliente =
      novoAgendamento.cliente.trim();

    const servico =
      novoAgendamento.servico.trim();

    const horario =
      novoAgendamento.horario.trim();

    const telefone =
      novoAgendamento.telefone.trim();

    const endereco =
      novoAgendamento.endereco.trim();

    const valor =
      novoAgendamento.valor.trim();

    const distanciaTexto =
      novoAgendamento.distanciaKm.trim();

    const valorPorKmTexto =
      novoAgendamento.valorPorKm.trim();

    const observacoes =
      novoAgendamento.observacoes.trim();

    /* =====================================================
       VALIDAÇÕES
    ===================================================== */

    if (!cliente) {
      window.alert(
        "Informe o nome do cliente."
      );

      return;
    }

    if (!servico) {
      window.alert(
        "Informe o serviço."
      );

      return;
    }

    if (!horario) {
      window.alert(
        "Informe o horário."
      );

      return;
    }

    const horarioValido =
      /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(
        horario
      );

    if (!horarioValido) {
      window.alert(
        "Informe um horário válido."
      );

      return;
    }

    /* =====================================================
       DATA
    ===================================================== */

    const data = formatarData(
      ano,
      mes,
      diaSelecionado
    );

    /* =====================================================
       EVITAR CONFLITO
    ===================================================== */

    const horarioOcupado =
      agendamentos.some(
        (agendamento) =>
          agendamento.id !== agendamentoEditandoId &&
          agendamento.data === data &&
          agendamento.horario === horario
      );

    if (horarioOcupado) {
      window.alert(
        "Você já possui um serviço agendado neste horário."
      );

      return;
    }

    /* =====================================================
       VALIDAR VALOR DO SERVIÇO
    ===================================================== */

    let valorFinal = "";

    if (valor) {
      const valorNormalizado =
        valor.replace(",", ".");

      const numero =
        Number(valorNormalizado);

      if (
        !Number.isFinite(numero) ||
        numero < 0
      ) {
        window.alert(
          "Informe um valor válido."
        );

        return;
      }

      valorFinal = valorNormalizado;
    }

    /* =====================================================
       VALIDAR KM
    ===================================================== */

    let distanciaFinal: number | null =
      null;

    if (distanciaTexto) {
      const distancia =
        Number(
          distanciaTexto.replace(
            ",",
            "."
          )
        );

      if (
        !Number.isFinite(distancia) ||
        distancia < 0
      ) {
        window.alert(
          "Informe uma distância válida."
        );

        return;
      }

      distanciaFinal = distancia;
    }

    /* =====================================================
       VALIDAR VALOR POR KM
    ===================================================== */

    let valorPorKmFinal: number | null =
      null;

    if (valorPorKmTexto) {
      const valorKm =
        Number(
          valorPorKmTexto.replace(
            ",",
            "."
          )
        );

      if (
        !Number.isFinite(valorKm) ||
        valorKm < 0
      ) {
        window.alert(
          "Informe um valor por KM válido."
        );

        return;
      }

      valorPorKmFinal = valorKm;
    }

    /* =====================================================
       CALCULAR DESLOCAMENTO
    ===================================================== */

    let valorDeslocamentoFinal:
      number | null = null;

    if (
      distanciaFinal !== null &&
      valorPorKmFinal !== null
    ) {
      valorDeslocamentoFinal =
        distanciaFinal *
        valorPorKmFinal;
    }

    /* =====================================================
       CALCULAR TOTAL
    ===================================================== */

    let valorTotalFinal:
      number | null = null;

    const valorServicoNumero =
      valorFinal
        ? Number(
            valorFinal.replace(
              ",",
              "."
            )
          )
        : 0;

    if (
      Number.isFinite(
        valorServicoNumero
      )
    ) {
      valorTotalFinal =
        valorServicoNumero +
        (valorDeslocamentoFinal ?? 0);
    }

    /* =====================================================
       CRIAR AGENDAMENTO
    ===================================================== */

    const novo: Agendamento = {
      id: agendamentoEditandoId ?? Date.now(),

      data,
      horario,

      cliente,
      servico,
      telefone,

      endereco,

      latitude:
        novoAgendamento.latitude,

      longitude:
        novoAgendamento.longitude,

      distanciaKm:
        distanciaFinal,

      valorPorKm:
        valorPorKmFinal,

      valorDeslocamento:
        valorDeslocamentoFinal,

      valor: valorFinal,

      valorTotal:
        valorTotalFinal,

      observacoes,
    };

    setAgendamentos(
      (anterior) =>
        (agendamentoEditandoId === null
          ? [...anterior, novo]
          : anterior.map((agendamento) =>
              agendamento.id === agendamentoEditandoId
                ? novo
                : agendamento
            )
        ).sort(
          (a, b) =>
            `${a.data} ${a.horario}`.localeCompare(
              `${b.data} ${b.horario}`
            )
        )
    );

    onScheduleChange?.({
      providerId,
      serviceName: novo.servico,
      clientName: novo.cliente,
      serviceAddress: novo.endereco,
      serviceLocation:
        novo.latitude !== null && novo.longitude !== null
          ? { lat: novo.latitude, lng: novo.longitude }
          : undefined,
      scheduledDate: novo.data,
      scheduledTime: novo.horario,
    });

    fecharFormulario();
  };

  /* =======================================================
     EXCLUIR AGENDAMENTO
  ======================================================= */

  const excluirAgendamento = (
    id: number
  ) => {
    const confirmar =
      window.confirm(
        "Deseja realmente excluir este agendamento?"
      );

    if (!confirmar) {
      return;
    }

    setAgendamentos(
      (anterior) =>
        anterior.filter(
          (agendamento) =>
            agendamento.id !== id
        )
    );
  };

  /* =======================================================
     AGENDAMENTOS DO DIA
  ======================================================= */

  const agendamentosDoDia =
    useMemo(() => {
      if (!dataSelecionada) {
        return [];
      }

      return agendamentos
        .filter(
          (agendamento) =>
            agendamento.data ===
            dataSelecionada
        )
        .sort((a, b) =>
          a.horario.localeCompare(
            b.horario
          )
        );
    }, [
      agendamentos,
      dataSelecionada,
    ]);

  /* =======================================================
     PRÓXIMOS AGENDAMENTOS
  ======================================================= */

  const proximosAgendamentos =
    useMemo(() => {
      const agora = new Date();

      return [...agendamentos]
        .filter((agendamento) => {
          const dataHora =
            new Date(
              `${agendamento.data}T${agendamento.horario}:00`
            );

          return (
            !Number.isNaN(
              dataHora.getTime()
            ) &&
            dataHora.getTime() >=
              agora.getTime()
          );
        })
        .sort((a, b) =>
          `${a.data} ${a.horario}`.localeCompare(
            `${b.data} ${b.horario}`
          )
        );
    }, [agendamentos]);

  /* =======================================================
     FORMATAR DATA
  ======================================================= */

  const formatarDataExibicao = (
    data: string
  ) => {
    const partes = data.split("-");

    if (partes.length !== 3) {
      return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  /* =======================================================
     FORMATAR VALOR
  ======================================================= */

  const formatarValor = (
    valor: string
  ) => {
    if (!valor) {
      return "";
    }

    const numero = Number(
      valor.replace(",", ".")
    );

    if (!Number.isFinite(numero)) {
      return `R$ ${valor}`;
    }

    return numero.toLocaleString(
      "pt-BR",
      {
        style: "currency",
        currency: "BRL",
      }
    );
  };

  /* =======================================================
     VALOR PREVIEW DO DESLOCAMENTO
  ======================================================= */

  const valorDeslocamentoPreview =
    calcularDeslocamento();

  const valorServicoPreview =
    novoAgendamento.valor
      ? Number(
          novoAgendamento.valor.replace(
            ",",
            "."
          )
        )
      : 0;

  const valorTotalPreview =
    Number.isFinite(
      valorServicoPreview
    )
      ? valorServicoPreview +
        valorDeslocamentoPreview
      : valorDeslocamentoPreview;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-background">

      {/* ===================================================
          CABEÇALHO
      =================================================== */}

      <div className="flex-shrink-0 border-b border-border bg-background px-4 pb-4 pt-14">

        <div className="flex items-center gap-3">

          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-foreground transition active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0 flex-1">

            <h1 className="truncate text-xl font-extrabold text-foreground">
              Minha agenda
            </h1>

            <p className="mt-1 text-xs text-muted-foreground">
              Organize seus serviços e atendimentos.
            </p>

          </div>

          <button
            type="button"
            onClick={irParaHoje}
            className="shrink-0 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-primary transition active:scale-95"
          >
            Hoje
          </button>

        </div>

      </div>

      {/* ===================================================
          CONTEÚDO
      =================================================== */}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 pt-4">

        {/* =================================================
            CALENDÁRIO
        ================================================= */}

        <div className="rounded-3xl border border-border bg-card p-4">

          <div className="mb-5 flex items-center justify-between">

            <button
              type="button"
              onClick={voltarMes}
              aria-label="Mês anterior"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground transition active:scale-95"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="flex min-w-0 items-center gap-2">

              <CalendarDays
                size={17}
                className="shrink-0 text-primary"
              />

              <h2 className="truncate text-base font-extrabold capitalize text-foreground">
                {nomeMes}
              </h2>

            </div>

            <button
              type="button"
              onClick={avancarMes}
              aria-label="Próximo mês"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground transition active:scale-95"
            >
              <ChevronRight size={19} />
            </button>

          </div>

          {/* DIAS DA SEMANA */}

          <div className="mb-2 grid grid-cols-7 gap-1">

            {[
              "Seg",
              "Ter",
              "Qua",
              "Qui",
              "Sex",
              "Sáb",
              "Dom",
            ].map((dia) => (
              <div
                key={dia}
                className="py-2 text-center text-[10px] font-bold uppercase text-muted-foreground"
              >
                {dia}
              </div>
            ))}

          </div>

          {/* DIAS */}

          <div className="grid grid-cols-7 gap-2">

            {diasCalendario.map(
              (dia, index) => {

                if (dia === null) {
                  return (
                    <div
                      key={`vazio-${index}`}
                      className="h-10"
                      aria-hidden="true"
                    />
                  );
                }

                const dataDia =
                  formatarData(
                    ano,
                    mes,
                    dia
                  );

                const selecionado =
                  dia ===
                  diaSelecionado;

                const ehHoje =
                  dataDia ===
                  hojeFormatado;

                const possuiAgendamento =
                  agendamentos.some(
                    (agendamento) =>
                      agendamento.data ===
                      dataDia
                  );

                return (
                  <button
                    key={dia}
                    type="button"
                    onClick={() =>
                      selecionarDia(
                        dia
                      )
                    }
                    aria-label={`${dia} de ${nomeMes}`}
                    aria-pressed={
                      selecionado
                    }
                    className={`relative flex h-10 items-center justify-center rounded-xl text-xs font-bold transition active:scale-95 ${
                      selecionado
                        ? "bg-primary text-primary-foreground"
                        : ehHoje
                        ? "border-2 border-primary bg-primary/10 text-primary"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {dia}

                    {possuiAgendamento && (
                      <span
                        className={`absolute bottom-1 h-1 w-1 rounded-full ${
                          selecionado
                            ? "bg-primary-foreground"
                            : "bg-primary"
                        }`}
                      />
                    )}
                  </button>
                );
              }
            )}

          </div>

        </div>

        {/* =================================================
            NOVO AGENDAMENTO
        ================================================= */}

        <button
          type="button"
          onClick={
            abrirNovoAgendamento
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-extrabold text-primary-foreground transition active:scale-[0.98]"
        >
          <Plus size={19} />
          Novo agendamento
        </button>

        {/* =================================================
            SERVIÇOS DO DIA
        ================================================= */}

        {diaSelecionado !== null &&
          !mostrarFormulario && (
            <div className="mt-5 rounded-3xl border border-border bg-card p-4">

              <div className="mb-4 flex items-center justify-between gap-3">

                <div className="min-w-0">

                  <h2 className="font-extrabold text-foreground">
                    Serviços do dia
                  </h2>

                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {diaSelecionado} de{" "}
                    {nomeMes}
                  </p>

                </div>

                <span className="shrink-0 rounded-xl bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
                  {
                    agendamentosDoDia.length
                  }{" "}
                  {agendamentosDoDia.length ===
                  1
                    ? "serviço"
                    : "serviços"}
                </span>

              </div>

              {agendamentosDoDia.length ===
              0 ? (
                <div className="rounded-2xl bg-muted p-5 text-center">

                  <CalendarDays
                    size={28}
                    className="mx-auto text-muted-foreground"
                  />

                  <p className="mt-2 text-sm font-semibold text-foreground">
                    Nenhum serviço agendado
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Adicione um atendimento
                    para esta data.
                  </p>

                  <button
                    type="button"
                    onClick={
                      abrirNovoAgendamento
                    }
                    className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition active:scale-95"
                  >
                    + Adicionar serviço
                  </button>

                </div>
              ) : (
                <div className="space-y-3">

                  {agendamentosDoDia.map(
                    (agendamento) => (
                      <div
                        key={
                          agendamento.id
                        }
                        className="rounded-2xl bg-muted p-4"
                      >

                        <div className="flex items-start justify-between gap-3">

                          <div className="min-w-0 flex-1">

                            <div className="flex items-center gap-2">

                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">

                                <Wrench
                                  size={17}
                                  className="text-primary"
                                />

                              </div>

                              <div className="min-w-0">

                                <p className="truncate text-sm font-extrabold text-foreground">
                                  {
                                    agendamento.servico
                                  }
                                </p>

                                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">

                                  <User
                                    size={12}
                                  />

                                  {
                                    agendamento.cliente
                                  }

                                </p>

                              </div>

                            </div>

                          </div>

                          <span className="flex shrink-0 items-center gap-1 rounded-xl bg-background px-2.5 py-1.5 text-xs font-extrabold text-foreground">

                            <Clock3
                              size={13}
                            />

                            {
                              agendamento.horario
                            }

                          </span>

                        </div>

                        {/* LOCALIZAÇÃO */}

                        {agendamento.endereco && (
                          <div className="mt-3 rounded-xl bg-background p-3">

                            <div className="flex items-start gap-2">

                              <MapPin
                                size={15}
                                className="mt-0.5 shrink-0 text-primary"
                              />

                              <div className="min-w-0 flex-1">

                                <p className="text-[10px] font-bold uppercase text-muted-foreground">
                                  Local do atendimento
                                </p>

                                <p className="mt-1 text-xs leading-relaxed text-foreground">
                                  {
                                    agendamento.endereco
                                  }
                                </p>

                              </div>

                            </div>

                            {agendamento.distanciaKm !==
                              null && (
                              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">

                                <div className="flex items-center gap-2">

                                  <Route
                                    size={14}
                                    className="text-primary"
                                  />

                                  <span className="text-xs text-muted-foreground">
                                    Distância
                                  </span>

                                </div>

                                <span className="text-xs font-extrabold text-foreground">
                                  {agendamento.distanciaKm.toLocaleString(
                                    "pt-BR",
                                    {
                                      maximumFractionDigits: 1,
                                    }
                                  )}{" "}
                                  km
                                </span>

                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                abrirGoogleMaps(
                                  agendamento
                                )
                              }
                              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground transition active:scale-[0.98]"
                            >
                              <Navigation
                                size={15}
                              />
                              Abrir rota no Google Maps
                            </button>

                          </div>
                        )}

                        {/* TELEFONE */}

                        {agendamento.telefone && (
                          <div className="mt-2 flex items-center gap-2">

                            <Phone
                              size={14}
                              className="shrink-0 text-muted-foreground"
                            />

                            <p className="text-xs text-muted-foreground">
                              {
                                agendamento.telefone
                              }
                            </p>

                          </div>
                        )}

                        {/* VALORES */}

                        {(agendamento.valor ||
                          agendamento.valorDeslocamento !==
                            null) && (
                          <div className="mt-3 rounded-xl bg-background p-3">

                            {agendamento.valor && (
                              <div className="flex items-center justify-between">

                                <span className="text-xs text-muted-foreground">
                                  Serviço
                                </span>

                                <span className="text-sm font-bold text-foreground">
                                  {formatarValor(
                                    agendamento.valor
                                  )}
                                </span>

                              </div>
                            )}

                            {agendamento.valorDeslocamento !==
                              null && (
                              <div className="mt-2 flex items-center justify-between">

                                <span className="text-xs text-muted-foreground">
                                  Deslocamento
                                </span>

                                <span className="text-sm font-bold text-foreground">
                                  {formatarValor(
                                    String(
                                      agendamento.valorDeslocamento
                                    )
                                  )}
                                </span>

                              </div>
                            )}

                            {agendamento.valorTotal !==
                              null && (
                              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">

                                <span className="text-xs font-extrabold text-foreground">
                                  Total
                                </span>

                                <span className="text-base font-extrabold text-primary">
                                  {formatarValor(
                                    String(
                                      agendamento.valorTotal
                                    )
                                  )}
                                </span>

                              </div>
                            )}

                          </div>
                        )}

                        {/* OBSERVAÇÕES */}

                        {agendamento.observacoes && (
                          <div className="mt-3 rounded-xl bg-background p-3">

                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {
                                agendamento.observacoes
                              }
                            </p>

                          </div>
                        )}

                        {/* INICIAR SERVIÇO / GPS EM TEMPO REAL */}

                        {estaCompartilhandoGps(agendamento) ? (
                          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">
                            <Radio size={16} className="animate-pulse" />
                            <div>
                              <p className="text-xs font-extrabold">
                                Atendimento iniciado
                              </p>
                              <p className="mt-0.5 text-[10px]">
                                Sua localização está visível para o cliente em tempo real.
                              </p>
                            </div>
                          </div>
                        ) : agendamento.data === hojeFormatado &&
                          estaPago(agendamento) ? (
                          <button
                            type="button"
                            onClick={() => iniciarAtendimento(agendamento)}
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                          >
                            <PlayCircle size={16} />
                            Iniciar serviço e liberar GPS
                          </button>
                        ) : (
                          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                            <p className="text-xs font-extrabold text-amber-800">
                              {agendamento.data !== hojeFormatado
                                ? "Disponível somente no dia do serviço"
                                : "Aguardando aprovação e pagamento"}
                            </p>
                            <p className="mt-0.5 text-[10px] leading-relaxed text-amber-700">
                              O cliente não verá sua localização antes do início do atendimento.
                            </p>
                          </div>
                        )}

                        {/* CONCLUSÃO DO SERVIÇO PELA OS */}

                        {(() => {
                          const completionRecord =
                            completionRecords?.[
                              createServiceKey(
                                providerId,
                                agendamento.servico
                              )
                            ];

                          if (
                            completionRecord?.status ===
                            "awaiting_client_confirmation"
                          ) {
                            return (
                              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                                <p className="text-xs font-extrabold text-amber-800">
                                  Aguardando confirmação do cliente
                                </p>
                                <p className="mt-1 text-[10px] leading-relaxed text-amber-700">
                                  O cliente foi notificado. O pagamento continua
                                  retido até a confirmação.
                                </p>
                              </div>
                            );
                          }

                          if (
                            completionRecord?.status ===
                              "release_requested" ||
                            completionRecord?.status ===
                              "release_processing"
                          ) {
                            return (
                              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                                <p className="text-xs font-extrabold text-emerald-700">
                                  ✓ Cliente confirmou o serviço
                                </p>
                                <p className="mt-1 text-[10px] text-emerald-600">
                                  O pagamento está sendo liberado para o prestador.
                                </p>
                              </div>
                            );
                          }

                          if (
                            completionRecord?.status === "released"
                          ) {
                            return (
                              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                                <p className="text-xs font-extrabold text-emerald-700">
                                  ✓ Serviço finalizado e pagamento liberado
                                </p>
                              </div>
                            );
                          }

                          if (
                            completionRecord?.status === "disputed"
                          ) {
                            return (
                              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3">
                                <p className="text-xs font-extrabold text-red-700">
                                  Pagamento suspenso por contestação
                                </p>
                              </div>
                            );
                          }

                          if (
                            canProviderComplete(
                              completionRecord?.status
                            ) &&
                            estaCompartilhandoGps(agendamento)
                          ) {
                            return (
                              <button
                                type="button"
                                onClick={() =>
                                  informarServicoConcluidoNaOS(
                                    agendamento
                                  )
                                }
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-extrabold text-white transition active:scale-[0.98]"
                              >
                                Serviço concluído
                              </button>
                            );
                          }

                          return null;
                        })()}

                        {/* EDITAR / EXCLUIR */}

                        <button
                          type="button"
                          onClick={() => editarAgendamento(agendamento)}
                          disabled={estaCompartilhandoGps(agendamento)}
                          className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil size={14} />
                          Editar data, horário ou endereço
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            excluirAgendamento(
                              agendamento.id
                            )
                          }
                          className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-500 transition active:scale-95"
                        >
                          <Trash2
                            size={14}
                          />

                          Excluir agendamento
                        </button>

                      </div>
                    )
                  )}

                </div>
              )}

            </div>
          )}

        {/* =================================================
            FORMULÁRIO
        ================================================= */}

        {mostrarFormulario && (
          <div className="mt-5 rounded-3xl border border-border bg-card p-5">

            <div className="flex items-start justify-between gap-3">

              <div className="min-w-0">

                <h2 className="text-lg font-extrabold text-foreground">
                  {agendamentoEditandoId === null
                    ? "Novo agendamento"
                    : "Editar agendamento"}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {diaSelecionado !==
                  null
                    ? `Dia ${diaSelecionado} de ${nomeMes}`
                    : "Escolha uma data"}
                </p>

              </div>

              <button
                type="button"
                onClick={
                  fecharFormulario
                }
                aria-label="Fechar"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground transition active:scale-95"
              >
                <X size={17} />
              </button>

            </div>

            <div className="mt-5 space-y-4">

              {/* CLIENTE */}

              <div>

                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-foreground">

                  <User size={15} />

                  Nome do cliente

                </label>

                <input
                  type="text"
                  value={
                    novoAgendamento.cliente
                  }
                  disabled={agendamentoEditandoId !== null}
                  onChange={(e) =>
                    atualizarCampo(
                      "cliente",
                      e.target.value
                    )
                  }
                  placeholder="Ex.: João da Silva"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

              </div>

              {/* SERVIÇO */}

              <div>

                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-foreground">

                  <Wrench size={15} />

                  Serviço

                </label>

                <input
                  type="text"
                  value={
                    novoAgendamento.servico
                  }
                  disabled={agendamentoEditandoId !== null}
                  onChange={(e) =>
                    atualizarCampo(
                      "servico",
                      e.target.value
                    )
                  }
                  placeholder="Ex.: Instalação elétrica"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

              </div>

              {/* HORÁRIO */}

              <div>

                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-foreground">

                  <Clock3 size={15} />

                  Horário

                </label>

                <input
                  type="time"
                  value={
                    novoAgendamento.horario
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "horario",
                      e.target.value
                    )
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

              </div>

              {/* TELEFONE */}

              <div>

                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-foreground">

                  <Phone size={15} />

                  Telefone do cliente

                </label>

                <input
                  type="tel"
                  value={
                    novoAgendamento.telefone
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "telefone",
                      e.target.value
                    )
                  }
                  placeholder="(48) 99999-9999"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

              </div>

              {/* ENDEREÇO */}

              <div>

                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-foreground">

                  <MapPin size={15} />

                  Endereço do serviço

                </label>

                <input
                  type="text"
                  value={
                    novoAgendamento.endereco
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "endereco",
                      e.target.value
                    )
                  }
                  placeholder="Rua, número, bairro..."
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

                <button
                  type="button"
                  onClick={() =>
                    abrirEnderecoGoogleMaps(
                      novoAgendamento.endereco
                    )
                  }
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-muted py-3 text-xs font-bold text-foreground transition active:scale-[0.98]"
                >
                  <Map
                    size={15}
                    className="text-primary"
                  />

                  Ver endereço no Google Maps
                </button>

              </div>

              {/* GPS */}

              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">

                    <MapPin
                      size={18}
                      className="text-primary"
                    />

                  </div>

                  <div className="min-w-0">

                    <p className="text-sm font-extrabold text-foreground">
                      Localização GPS
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Cadastre a localização exata do atendimento para facilitar a rota.
                    </p>

                  </div>

                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">

                  <input
                    type="number"
                    step="any"
                    value={
                      novoAgendamento.latitude ??
                      ""
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "latitude",
                        e.target.value
                          ? Number(
                              e.target.value
                            )
                          : null
                      )
                    }
                    placeholder="Latitude"
                    className="w-full rounded-xl border border-border bg-background px-3 py-3 text-xs text-foreground outline-none focus:border-primary"
                  />

                  <input
                    type="number"
                    step="any"
                    value={
                      novoAgendamento.longitude ??
                      ""
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "longitude",
                        e.target.value
                          ? Number(
                              e.target.value
                            )
                          : null
                      )
                    }
                    placeholder="Longitude"
                    className="w-full rounded-xl border border-border bg-background px-3 py-3 text-xs text-foreground outline-none focus:border-primary"
                  />

                </div>

                <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
                  No fluxo definitivo do AurenService, essas coordenadas poderão vir automaticamente da localização compartilhada pelo cliente.
                </p>

              </div>

              {/* DESLOCAMENTO */}

              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">

                <div className="flex items-center gap-2">

                  <Route
                    size={18}
                    className="text-primary"
                  />

                  <div>

                    <p className="text-sm font-extrabold text-foreground">
                      Deslocamento
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Calcule quanto será cobrado pela distância.
                    </p>

                  </div>

                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">

                  {/* KM */}

                  <div>

                    <label className="mb-1.5 block text-xs font-bold text-foreground">
                      Distância
                    </label>

                    <div className="relative">

                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        inputMode="decimal"
                        value={
                          novoAgendamento.distanciaKm
                        }
                        onChange={(e) =>
                          atualizarCampo(
                            "distanciaKm",
                            e.target.value
                          )
                        }
                        placeholder="0,0"
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-12 text-sm text-foreground outline-none focus:border-primary"
                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                        KM
                      </span>

                    </div>

                  </div>

                  {/* VALOR KM */}

                  <div>

                    <label className="mb-1.5 block text-xs font-bold text-foreground">
                      Valor por KM
                    </label>

                    <div className="relative">

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                        R$
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={
                          novoAgendamento.valorPorKm
                        }
                        onChange={(e) =>
                          atualizarCampo(
                            "valorPorKm",
                            e.target.value
                          )
                        }
                        placeholder="0,00"
                        className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
                      />

                    </div>

                  </div>

                </div>

                {novoAgendamento.distanciaKm &&
                  novoAgendamento.valorPorKm && (
                    <div className="mt-4 rounded-xl bg-background p-3">

                      <div className="flex items-center justify-between">

                        <span className="text-xs text-muted-foreground">
                          Deslocamento
                        </span>

                        <span className="text-sm font-extrabold text-primary">
                          {formatarValor(
                            String(
                              valorDeslocamentoPreview
                            )
                          )}
                        </span>

                      </div>

                    </div>
                  )}

              </div>

              {/* VALOR DO SERVIÇO */}

              <div>

                <label className="mb-1.5 block text-sm font-bold text-foreground">
                  Valor do serviço
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                    R$
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={
                      novoAgendamento.valor
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "valor",
                        e.target.value
                      )
                    }
                    placeholder="0,00"
                    className="w-full rounded-xl border border-border bg-background py-3 pl-11 pr-4 text-sm text-foreground outline-none transition focus:border-primary"
                  />

                </div>

              </div>

              {/* RESUMO */}

              {(novoAgendamento.valor ||
                novoAgendamento.distanciaKm) && (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">

                  <p className="text-sm font-extrabold text-foreground">
                    Resumo do atendimento
                  </p>

                  {novoAgendamento.valor && (
                    <div className="mt-3 flex items-center justify-between">

                      <span className="text-xs text-muted-foreground">
                        Serviço
                      </span>

                      <span className="text-sm font-bold text-foreground">
                        {formatarValor(
                          novoAgendamento.valor
                        )}
                      </span>

                    </div>
                  )}

                  {valorDeslocamentoPreview >
                    0 && (
                    <div className="mt-2 flex items-center justify-between">

                      <span className="text-xs text-muted-foreground">
                        Deslocamento
                      </span>

                      <span className="text-sm font-bold text-foreground">
                        {formatarValor(
                          String(
                            valorDeslocamentoPreview
                          )
                        )}
                      </span>

                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-primary/20 pt-3">

                    <span className="text-sm font-extrabold text-foreground">
                      Total
                    </span>

                    <span className="text-lg font-extrabold text-primary">
                      {formatarValor(
                        String(
                          valorTotalPreview
                        )
                      )}
                    </span>

                  </div>

                </div>
              )}

              {/* OBSERVAÇÕES */}

              <div>

                <label className="mb-1.5 block text-sm font-bold text-foreground">
                  Observações
                </label>

                <textarea
                  value={
                    novoAgendamento.observacoes
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "observacoes",
                      e.target.value
                    )
                  }
                  placeholder="Alguma informação importante..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                />

              </div>

            </div>

            {/* BOTÕES */}

            <div className="mt-5 flex gap-3">

              <button
                type="button"
                onClick={
                  fecharFormulario
                }
                className="flex-1 rounded-xl border border-border py-3 text-sm font-bold text-foreground transition active:scale-[0.98]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={
                  salvarAgendamento
                }
                className="flex-1 rounded-xl bg-primary py-3 text-sm font-extrabold text-primary-foreground transition active:scale-[0.98]"
              >
                {agendamentoEditandoId === null
                  ? "Salvar"
                  : "Salvar alterações"}
              </button>

            </div>

          </div>
        )}

        {/* =================================================
            PRÓXIMOS SERVIÇOS
        ================================================= */}

        {!mostrarFormulario && (
          <div className="mt-5 rounded-3xl border border-border bg-card p-4">

            <div className="mb-4 flex items-center justify-between gap-3">

              <div>

                <h2 className="font-extrabold text-foreground">
                  Próximos serviços
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Seus próximos atendimentos
                </p>

              </div>

              <CalendarDays
                size={19}
                className="text-primary"
              />

            </div>

            {proximosAgendamentos.length ===
            0 ? (
              <div className="rounded-2xl bg-muted p-5 text-center">

                <CalendarDays
                  size={28}
                  className="mx-auto text-muted-foreground"
                />

                <p className="mt-2 text-sm font-semibold text-foreground">
                  Nenhum serviço agendado
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Seus próximos serviços
                  aparecerão aqui.
                </p>

              </div>
            ) : (
              <div className="space-y-3">

                {proximosAgendamentos
                  .slice(0, 5)
                  .map(
                    (agendamento) => (
                      <div
                        key={
                          agendamento.id
                        }
                        className="w-full rounded-2xl bg-muted p-4 text-foreground"
                      >

                        <button
                          type="button"
                          onClick={() => {

                            const partes =
                              agendamento.data.split(
                                "-"
                              );

                            if (
                              partes.length !==
                              3
                            ) {
                              return;
                            }

                            const anoAgendamento =
                              Number(
                                partes[0]
                              );

                            const mesAgendamento =
                              Number(
                                partes[1]
                              ) - 1;

                            const diaAgendamento =
                              Number(
                                partes[2]
                              );

                            if (
                              !Number.isInteger(
                                anoAgendamento
                              ) ||
                              !Number.isInteger(
                                mesAgendamento
                              ) ||
                              !Number.isInteger(
                                diaAgendamento
                              )
                            ) {
                              return;
                            }

                            setMesAtual(
                              new Date(
                                anoAgendamento,
                                mesAgendamento,
                                1
                              )
                            );

                            setDiaSelecionado(
                              diaAgendamento
                            );

                            setMostrarFormulario(
                              false
                            );
                          }}
                          className="w-full text-left transition active:scale-[0.99]"
                        >

                          <div className="flex items-start justify-between gap-3">

                            <div className="min-w-0 flex-1">

                              <div className="flex items-center gap-2">

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">

                                  <Wrench
                                    size={16}
                                    className="text-primary"
                                  />

                                </div>

                                <div className="min-w-0">

                                  <p className="truncate text-sm font-bold">
                                    {
                                      agendamento.servico
                                    }
                                  </p>

                                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                    {
                                      agendamento.cliente
                                    }
                                  </p>

                                </div>

                              </div>

                            </div>

                            <div className="shrink-0 text-right">

                              <p className="text-sm font-extrabold">
                                {
                                  agendamento.horario
                                }
                              </p>

                              <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                                {formatarDataExibicao(
                                  agendamento.data
                                )}
                              </p>

                            </div>

                          </div>

                        </button>

                        {/* LOCALIZAÇÃO */}

                        {agendamento.endereco && (
                          <div className="mt-3 flex items-center gap-2">

                            <MapPin
                              size={13}
                              className="shrink-0 text-primary"
                            />

                            <p className="truncate text-xs text-muted-foreground">
                              {
                                agendamento.endereco
                              }
                            </p>

                          </div>
                        )}

                        {/* DISTÂNCIA */}

                        {agendamento.distanciaKm !==
                          null && (
                          <div className="mt-2 flex items-center gap-2">

                            <Route
                              size={13}
                              className="shrink-0 text-primary"
                            />

                            <p className="text-xs text-muted-foreground">
                              {agendamento.distanciaKm.toLocaleString(
                                "pt-BR",
                                {
                                  maximumFractionDigits: 1,
                                }
                              )}{" "}
                              km
                            </p>

                          </div>
                        )}

                        {/* BOTÃO ROTA */}

                        {agendamento.endereco && (
                          <button
                            type="button"
                            onClick={() =>
                              abrirGoogleMaps(
                                agendamento
                              )
                            }
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground transition active:scale-[0.98]"
                          >
                            <Navigation
                              size={14}
                            />

                            Abrir rota
                          </button>
                        )}

                      </div>
                    )
                  )}

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default ProviderCalendarScreen;
