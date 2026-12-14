import {
  Bell,
  Calendar,
  CheckCircle2,
  FileText,
  Percent,
  TrendingUp,
  Wallet,
} from "lucide-react";

type ProviderDashboardRoute =
  | "provNotifications"
  | "provCalendar"
  | "provEarnings";

type ProviderDashboardScreenProps = {
  onNav: (screen: ProviderDashboardRoute) => void;
};

function ProviderDashboardScreen({
  onNav,
}: ProviderDashboardScreenProps) {
  /* =====================================================
     DADOS MOCKADOS DO PAINEL

     Futuramente esses dados deverão vir do perfil,
     agenda, pedidos e financeiro do prestador.
  ===================================================== */

  const dashboard = {
    name: "Samuel",
    available: true,
    earningsMonth: 881.44,
    previousMonthPercentage: 18.4,
    newRequests: 6,
    completedServices: 4,
    rating: 4.9,
  };

  const calendarDays = [
    { day: 24, week: "SEG", services: 2 },
    { day: 25, week: "TER", services: 1 },
    { day: 26, week: "QUA", active: true, services: 2 },
    { day: 27, week: "QUI", services: 0 },
    { day: 28, week: "SEX", services: 2 },
    { day: 29, week: "SÁB", services: 1 },
    { day: 30, week: "DOM", services: 0 },
  ];

  const todayServices = [
    {
      id: 1,
      time: "14:00",
      service: "Instalação elétrica",
      client: "João Silva",
      location: "São José, SC",
      value: 180,
      status: "Confirmado",
      icon: "🔧",
    },
    {
      id: 2,
      time: "16:30",
      service: "Manutenção de freezer",
      client: "Restaurante Silva",
      location: "Palhoça, SC",
      value: 250,
      status: "Confirmado",
      icon: "🛠️",
    },
  ];

  /* =====================================================
     RESUMO OPERACIONAL DO DIA

     Futuramente esses dados virão de pagamentos,
     orçamentos, notas fiscais, ranking e serviços.
  ===================================================== */

  const daySummary = {
    receivedToday: 180,
    pendingPayments: 1,
    pendingQuotes: 2,
    pendingInvoices: 1,
    rankingPoints: 38,
    ratingToday: 4.9,
  };

  /* =====================================================
     CÁLCULOS DO DIA
  ===================================================== */

  const todayTotal = todayServices.reduce(
    (total, service) => total + service.value,
    0
  );

  const completedToday = todayServices.filter(
    (service) => service.status === "Concluído"
  ).length;

  const remainingToday = todayServices.filter(
    (service) => service.status !== "Concluído"
  ).length;

  const nextService = todayServices.find(
    (service) => service.status !== "Concluído"
  );

  const amountToReceiveToday = Math.max(
    todayTotal - daySummary.receivedToday,
    0
  );

  const commissionRate = 0.07;

  const estimatedCommissionToday =
    todayTotal * commissionRate;

  const estimatedNetToday =
    todayTotal - estimatedCommissionToday;

  const progressToday =
    todayServices.length > 0
      ? (completedToday / todayServices.length) * 100
      : 0;

  const hasActivityToFollow =
    daySummary.pendingPayments > 0 ||
    daySummary.pendingQuotes > 0 ||
    daySummary.pendingInvoices > 0;

  /* =====================================================
     FORMATAÇÃO
  ===================================================== */

  const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  return (
    <div
      className="absolute inset-0 overflow-y-auto bg-[#F7FAFF]"
      style={{
        paddingBottom: "90px",
        scrollbarWidth: "none",
      }}
    >
      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div
        className="relative overflow-hidden px-5 pt-12 pb-6 rounded-b-[2.5rem]"
        style={{
          background:
            "linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 48%, #93C5FD 100%)",
        }}
      >
        <div
          className="absolute -top-16 -right-16 w-56 h-56 rounded-full"
          style={{
            background:
              "rgba(255,255,255,0.45)",
          }}
        />

        <div
          className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full"
          style={{
            background:
              "rgba(255,255,255,0.25)",
          }}
        />

        <div className="relative z-10">

          {/* =================================================
              TOPO
          ================================================= */}

          <div className="flex items-center justify-between mb-5">

            <div className="min-w-0">

              <p className="text-[#2563EB] text-sm font-semibold">
                Olá, {dashboard.name} 👋
              </p>

              <h1
                className="text-[#0F2A5F] text-2xl font-extrabold mt-0.5"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Seu painel
              </h1>

              <div className="flex items-center gap-1.5 mt-2">

                <span
                  className={`w-2 h-2 rounded-full ${
                    dashboard.available
                      ? "bg-green-500"
                      : "bg-slate-400"
                  }`}
                />

                <span className="text-[#2563EB] text-xs font-bold">
                  {dashboard.available
                    ? "Disponível para serviços"
                    : "Indisponível"}
                </span>

              </div>

            </div>

            <button
              type="button"
              onClick={() =>
                onNav("provNotifications")
              }
              className="relative w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-blue-200/50 flex-shrink-0 active:scale-95 transition-all"
              aria-label="Abrir notificações"
            >
              <Bell
                size={20}
                className="text-[#2563EB]"
                aria-hidden="true"
              />

              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center border-2 border-white">
                5
              </span>

            </button>

          </div>

          {/* =================================================
              RESUMO PRINCIPAL
          ================================================= */}

          <div className="bg-white rounded-[1.75rem] p-4 shadow-xl shadow-blue-200/40">

            <div className="flex items-end justify-between mb-4">

              <div>

                <p className="text-[#64748B] text-xs font-semibold">
                  Ganhos este mês
                </p>

                <p className="text-[#0F2A5F] text-3xl font-black tracking-tight mt-1">
                  {formatCurrency(
                    dashboard.earningsMonth
                  )}
                </p>

                <div className="flex items-center gap-1.5 mt-1">

                  <span className="text-green-600 text-xs font-extrabold">
                    ↑{" "}
                    {dashboard.previousMonthPercentage
                      .toFixed(1)
                      .replace(".", ",")}
                    %
                  </span>

                  <span className="text-slate-400 text-[10px]">
                    comparado ao mês anterior
                  </span>

                </div>

              </div>

              <div className="w-12 h-12 rounded-2xl bg-[#DBEAFE] flex items-center justify-center">
                <span className="text-xl">
                  💰
                </span>
              </div>

            </div>

            <div className="h-px bg-slate-100 mb-3" />

            <div className="grid grid-cols-3 gap-2">

              <div className="bg-[#EFF6FF] rounded-2xl p-2.5">
                <p className="text-[#1D4ED8] text-base font-black">
                  {dashboard.newRequests}
                </p>

                <p className="text-[#64748B] text-[9px] font-semibold">
                  Pedidos novos
                </p>
              </div>

              <div className="bg-[#F0FDF4] rounded-2xl p-2.5">
                <p className="text-green-600 text-base font-black">
                  {dashboard.completedServices}
                </p>

                <p className="text-[#64748B] text-[9px] font-semibold">
                  Concluídos
                </p>
              </div>

              <div className="bg-[#FFF7ED] rounded-2xl p-2.5">
                <p className="text-orange-500 text-base font-black">
                  {dashboard.rating
                    .toFixed(1)
                    .replace(".", ",")}{" "}
                  ★
                </p>

                <p className="text-[#64748B] text-[9px] font-semibold">
                  Avaliação
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={() => onNav("provEarnings")}
              className="mt-3 w-full rounded-2xl border border-blue-100 bg-[#F8FBFF] p-3.5 text-left transition-all active:scale-[0.985] hover:bg-blue-50"
              aria-label="Abrir ganhos, comissões e saque"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-[#DBEAFE]">
                  <Wallet
                    size={20}
                    className="text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#0F2A5F]">
                    Ganhos e comissões
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-[#64748B]">
                    Veja seu saldo disponível, comissão de 7% e solicite seu saque.
                  </p>
                </div>

                <span
                  className="text-lg font-bold text-[#2563EB]"
                  aria-hidden="true"
                >
                  →
                </span>
              </div>
            </button>

          </div>

        </div>

      </div>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <div className="px-4 pt-5 space-y-4">

        {/* ===================================================
            AVISO DE COMISSÃO
        =================================================== */}

        <div
          className="rounded-[1.75rem] p-4 border"
          style={{
            background:
              "linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)",
            borderColor: "#A7F3D0",
          }}
        >

          <div className="flex items-start gap-3">

            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center shadow-sm flex-shrink-0">

              <Percent
                size={19}
                className="text-green-600"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="font-extrabold text-sm text-green-900">
                Sem custo para receber pedidos
              </p>

              <p className="text-xs text-green-700 mt-1.5 leading-relaxed">
                Você pode receber pedidos e conversar com
                clientes sem pagar. A plataforma aplica
                <strong> 7% de comissão </strong>
                somente quando o serviço é fechado e pago.
              </p>

            </div>

          </div>

        </div>

        {/* ===================================================
            AGENDA
        =================================================== */}

        <div className="bg-white rounded-[2rem] border border-blue-100 p-4 shadow-sm">

          <div className="flex items-center justify-between mb-4">

            <div className="flex items-center gap-2">

              <div className="w-9 h-9 rounded-xl bg-[#DBEAFE] flex items-center justify-center">

                <Calendar
                  size={17}
                  className="text-[#2563EB]"
                  aria-hidden="true"
                />

              </div>

              <div>

                <h2
                  className="text-[#0F2A5F] text-sm font-extrabold"
                  style={{
                    fontFamily:
                      "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Minha agenda
                </h2>

                <p className="text-[#64748B] text-[10px]">
                  Seus próximos serviços
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={() =>
                onNav("provCalendar")
              }
              className="bg-[#2563EB] text-white text-[10px] font-extrabold px-3 py-2 rounded-xl shadow-md shadow-blue-200 active:scale-95 transition-all"
            >
              Ver agenda
            </button>

          </div>

          {/* MINI CALENDÁRIO */}

          <div
            className="rounded-[1.5rem] p-3"
            style={{
              background:
                "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 100%)",
            }}
          >

            <div className="grid grid-cols-7 gap-1.5">

              {calendarDays.map((item) => (

                <button
                  type="button"
                  key={item.day}
                  onClick={() =>
                    onNav("provCalendar")
                  }
                  className={`relative rounded-2xl py-2.5 flex flex-col items-center transition-all active:scale-95 ${
                    item.active
                      ? "bg-[#2563EB] text-white shadow-lg shadow-blue-300 scale-[1.03]"
                      : "bg-white text-[#334155]"
                  }`}
                  aria-label={`Abrir agenda do dia ${item.day}`}
                >

                  <span
                    className={`text-[8px] font-extrabold ${
                      item.active
                        ? "text-blue-100"
                        : "text-slate-400"
                    }`}
                  >
                    {item.week}
                  </span>

                  <span className="text-sm font-black mt-1">
                    {item.day}
                  </span>

                  {item.services > 0 && (
                    <span
                      className={`mt-1 w-1.5 h-1.5 rounded-full ${
                        item.active
                          ? "bg-white"
                          : "bg-[#2563EB]"
                      }`}
                    />
                  )}

                </button>

              ))}

            </div>

          </div>

          {/* RESUMO DA AGENDA */}

          <div className="flex items-center justify-between mt-4 mb-3">

            <div>

              <p className="text-[#0F2A5F] text-xs font-extrabold">
                Hoje, 26 de agosto
              </p>

              <p className="text-[#64748B] text-[10px] mt-0.5">
                {todayServices.length}{" "}
                {todayServices.length === 1
                  ? "serviço agendado"
                  : "serviços agendados"}
              </p>

            </div>

            <div className="bg-blue-50 px-2.5 py-1.5 rounded-xl">

              <span className="text-[#2563EB] text-[9px] font-extrabold">
                {formatCurrency(todayTotal)} previstos
              </span>

            </div>

          </div>

          {/* SERVIÇOS */}

          <div className="space-y-2.5">

            {todayServices.map((service) => (

              <button
                type="button"
                key={service.id}
                onClick={() =>
                  onNav("provCalendar")
                }
                className="w-full text-left bg-[#F8FAFF] border border-blue-100 rounded-2xl p-3.5 hover:bg-blue-50 active:scale-[0.99] transition-all"
              >

                <div className="flex items-center gap-3">

                  <div
                    className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl flex-shrink-0 ${
                      service.id === 1
                        ? "bg-[#DBEAFE]"
                        : "bg-[#E0F2FE]"
                    }`}
                  >

                    <span
                      className={`text-[10px] font-bold ${
                        service.id === 1
                          ? "text-[#2563EB]"
                          : "text-[#0284C7]"
                      }`}
                    >
                      HOJE
                    </span>

                    <span
                      className={`text-lg font-black ${
                        service.id === 1
                          ? "text-[#1D4ED8]"
                          : "text-[#0369A1]"
                      }`}
                    >
                      {service.time}
                    </span>

                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-[#0F2A5F] text-sm font-extrabold truncate">
                      {service.icon}{" "}
                      {service.service}
                    </p>

                    <p className="text-[#64748B] text-[10px] mt-1 truncate">
                      {service.client}
                    </p>

                    <p className="text-[#64748B] text-[10px] truncate">
                      📍 {service.location}
                    </p>

                  </div>

                  <div className="text-right flex-shrink-0">

                    <p className="text-green-600 text-sm font-black">
                      {formatCurrency(
                        service.value
                      )}
                    </p>

                    <p className="text-[#94A3B8] text-[9px] mt-1">
                      {service.status}
                    </p>

                  </div>

                </div>

              </button>

            ))}

          </div>

          {/* CTA */}

          <button
            type="button"
            onClick={() =>
              onNav("provCalendar")
            }
            className="w-full mt-3 py-3 rounded-2xl bg-[#EFF6FF] text-[#2563EB] text-xs font-extrabold active:scale-[0.99] transition-all"
          >
            + Adicionar serviço à agenda
          </button>

        </div>

        {/* ===================================================
            RESUMO DO DIA
        =================================================== */}

        <div className="bg-white rounded-[2rem] border border-blue-100 p-4 shadow-sm">

          {/* CABEÇALHO */}

          <div className="flex items-center justify-between mb-4">

            <div>

              <h2
                className="text-[#0F2A5F] text-sm font-extrabold"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Resumo do dia
              </h2>

              <p className="text-[#64748B] text-[10px] mt-0.5">
                O que precisa da sua atenção hoje
              </p>

            </div>

            <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">

              <TrendingUp
                size={18}
                className="text-[#2563EB]"
                aria-hidden="true"
              />

            </div>

          </div>

          {/* SITUAÇÃO DO DIA */}

          <div
            className="rounded-[1.5rem] p-4 mb-3"
            style={{
              background:
                "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 100%)",
            }}
          >

            <div className="flex items-start justify-between gap-3">

              <div className="min-w-0">

                <p className="text-[#64748B] text-[9px] font-bold uppercase tracking-wide">
                  Situação de hoje
                </p>

                <p className="text-[#0F2A5F] text-lg font-black mt-1">

                  {remainingToday === 0
                    ? "Dia concluído 🎉"
                    : `${remainingToday} ${
                        remainingToday === 1
                          ? "serviço restante"
                          : "serviços restantes"
                      }`}

                </p>

                <p className="text-[#64748B] text-[10px] mt-1">
                  {completedToday} de{" "}
                  {todayServices.length} serviços concluídos
                </p>

              </div>

              <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center shadow-sm flex-shrink-0">

                <CheckCircle2
                  size={20}
                  className="text-[#2563EB]"
                  aria-hidden="true"
                />

              </div>

            </div>

            {/* PROGRESSO */}

            <div className="mt-4">

              <div className="h-2 bg-white/80 rounded-full overflow-hidden">

                <div
                  className="h-full bg-[#2563EB] rounded-full transition-all"
                  style={{
                    width: `${progressToday}%`,
                  }}
                />

              </div>

              <div className="flex items-center justify-between mt-1.5">

                <span className="text-[#64748B] text-[9px] font-semibold">
                  Progresso do dia
                </span>

                <span className="text-[#2563EB] text-[9px] font-extrabold">
                  {Math.round(progressToday)}%
                </span>

              </div>

            </div>

          </div>

          {/* FINANCEIRO DO DIA */}

          <div className="grid grid-cols-2 gap-2 mb-3">

            {/* RECEBIDO */}

            <div className="rounded-2xl bg-[#F0FDF4] p-3">

              <div className="flex items-center justify-between">

                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center">

                  <Wallet
                    size={15}
                    className="text-green-600"
                    aria-hidden="true"
                  />

                </div>

                <span className="text-green-600 text-[9px] font-extrabold">
                  RECEBIDO
                </span>

              </div>

              <p className="text-green-700 text-base font-black mt-3">
                {formatCurrency(
                  daySummary.receivedToday
                )}
              </p>

              <p className="text-[#64748B] text-[9px] font-semibold mt-0.5">
                Recebido hoje
              </p>

            </div>

            {/* A RECEBER */}

            <div className="rounded-2xl bg-[#FFF7ED] p-3">

              <div className="flex items-center justify-between">

                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center">

                  <Wallet
                    size={15}
                    className="text-orange-500"
                    aria-hidden="true"
                  />

                </div>

                <span className="text-orange-500 text-[9px] font-extrabold">
                  A RECEBER
                </span>

              </div>

              <p className="text-orange-600 text-base font-black mt-3">
                {formatCurrency(
                  amountToReceiveToday
                )}
              </p>

              <p className="text-[#64748B] text-[9px] font-semibold mt-0.5">
                Previsto para hoje
              </p>

            </div>

          </div>

          {/* PREVISÃO FINANCEIRA */}

          <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-3.5 mb-3">

            <div className="flex items-center justify-between gap-4">

              <div>

                <p className="text-[#64748B] text-[9px] font-semibold">
                  Faturamento previsto hoje
                </p>

                <p className="text-[#0F2A5F] text-base font-black mt-1">
                  {formatCurrency(todayTotal)}
                </p>

              </div>

              <div className="text-right">

                <p className="text-[#64748B] text-[9px] font-semibold">
                  Líquido estimado
                </p>

                <p className="text-green-600 text-base font-black mt-1">
                  {formatCurrency(
                    estimatedNetToday
                  )}
                </p>

              </div>

            </div>

            <div className="h-px bg-blue-100 my-3" />

            <div className="flex items-center justify-between">

              <p className="text-[#94A3B8] text-[9px]">
                Comissão AurenService
              </p>

              <p className="text-[#64748B] text-[9px] font-extrabold">
                -{" "}
                {formatCurrency(
                  estimatedCommissionToday
                )}{" "}
                (7%)
              </p>

            </div>

          </div>

          {/* PRÓXIMA PRIORIDADE */}

          {nextService && (

            <div className="rounded-2xl bg-[#0F2A5F] p-4 mb-3">

              <div className="flex items-start justify-between gap-3">

                <div className="min-w-0">

                  <p className="text-blue-200 text-[9px] font-bold uppercase tracking-wide">
                    Próxima prioridade
                  </p>

                  <p className="text-white text-sm font-extrabold mt-1 truncate">
                    {nextService.icon}{" "}
                    {nextService.service}
                  </p>

                  <p className="text-blue-100 text-[10px] mt-1 truncate">
                    {nextService.client}
                  </p>

                  <p className="text-blue-100 text-[10px] mt-0.5 truncate">
                    📍 {nextService.location}
                  </p>

                </div>

                <div className="bg-white/10 rounded-xl px-3 py-2 text-center flex-shrink-0">

                  <p className="text-blue-200 text-[8px] font-bold">
                    HORÁRIO
                  </p>

                  <p className="text-white text-base font-black mt-0.5">
                    {nextService.time}
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() =>
                  onNav("provCalendar")
                }
                className="w-full mt-3 py-2.5 rounded-xl bg-white text-[#0F2A5F] text-[10px] font-extrabold active:scale-[0.99] transition-all"
              >
                Ver detalhes do serviço
              </button>

            </div>

          )}

          {/* ACOMPANHAMENTO E PRÓXIMOS PASSOS */}

          <section className="mb-3" aria-labelledby="next-steps-heading">

            <div className="mb-2">
              <h3
                id="next-steps-heading"
                className="text-[#0F2A5F] text-xs font-extrabold"
              >
                {hasActivityToFollow
                  ? "Seu trabalho em movimento"
                  : "Seu espaço para crescer"}
              </h3>
              <p className="text-[#64748B] text-[10px] mt-0.5">
                {hasActivityToFollow
                  ? "Acompanhe as próximas etapas dos seus serviços."
                  : "Mostre seu trabalho e prepare-se para novas oportunidades."}
              </p>
            </div>

            {hasActivityToFollow ? (
              <div className="space-y-2">

                {daySummary.pendingPayments > 0 && (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F0FDF4] p-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                      <Wallet
                        size={16}
                        className="text-green-600"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#0F2A5F] text-[11px] font-extrabold">
                        Próximos pagamentos
                      </p>
                      <p className="text-[#64748B] text-[9px] mt-0.5">
                        {daySummary.pendingPayments}{" "}
                        {daySummary.pendingPayments === 1
                          ? "cliente na etapa de pagamento"
                          : "clientes na etapa de pagamento"}
                      </p>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-green-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      {daySummary.pendingPayments}
                    </span>
                  </div>
                )}

                {daySummary.pendingQuotes > 0 && (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#EFF6FF] p-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                      <FileText
                        size={16}
                        className="text-[#2563EB]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#0F2A5F] text-[11px] font-extrabold">
                        Orçamentos enviados
                      </p>
                      <p className="text-[#64748B] text-[9px] mt-0.5">
                        {daySummary.pendingQuotes}{" "}
                        {daySummary.pendingQuotes === 1
                          ? "conversa com cliente para acompanhar"
                          : "conversas com clientes para acompanhar"}
                      </p>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-[9px] font-black flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      {daySummary.pendingQuotes}
                    </span>
                  </div>
                )}

                {daySummary.pendingInvoices > 0 && (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F1F5FF] p-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                      <FileText
                        size={16}
                        className="text-indigo-600"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#0F2A5F] text-[11px] font-extrabold">
                        Próxima etapa: nota fiscal
                      </p>
                      <p className="text-[#64748B] text-[9px] mt-0.5">
                        {daySummary.pendingInvoices}{" "}
                        {daySummary.pendingInvoices === 1
                          ? "serviço pronto para emitir nota fiscal"
                          : "serviços prontos para emitir nota fiscal"}
                      </p>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      {daySummary.pendingInvoices}
                    </span>
                  </div>
                )}

              </div>
            ) : (
              <div className="rounded-2xl bg-[#EFF6FF] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                  <TrendingUp
                    size={17}
                    className="text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-[#0F2A5F] text-[11px] font-extrabold">
                    Apresente seus melhores trabalhos
                  </p>
                  <p className="text-[#64748B] text-[10px] mt-1 leading-relaxed">
                    Complete seu perfil e publique fotos ou vídeos na sua
                    vitrine para mostrar aos clientes o que você faz.
                  </p>
                </div>
              </div>
            )}

          </section>

          {/* DESEMPENHO */}

          <div className="rounded-2xl border border-blue-100 p-3.5">

            <p className="text-[#0F2A5F] text-xs font-extrabold mb-3">
              Seu desempenho hoje
            </p>

            <div className="grid grid-cols-3 gap-2">

              <div className="text-center">

                <p className="text-[#2563EB] text-base font-black">
                  {completedToday}
                </p>

                <p className="text-[#64748B] text-[8px] font-semibold mt-0.5">
                  Concluídos
                </p>

              </div>

              <div className="text-center border-x border-slate-100">

                <p className="text-orange-500 text-base font-black">
                  {daySummary.ratingToday
                    .toFixed(1)
                    .replace(".", ",")}{" "}
                  ★
                </p>

                <p className="text-[#64748B] text-[8px] font-semibold mt-0.5">
                  Avaliação
                </p>

              </div>

              <div className="text-center">

                <p className="text-green-600 text-base font-black">
                  +{daySummary.rankingPoints}
                </p>

                <p className="text-[#64748B] text-[8px] font-semibold mt-0.5">
                  Pontos ranking
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ProviderDashboardScreen;