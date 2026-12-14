
import { useState, type ReactNode } from "react";

import {
  ArrowLeft,
  Camera,
  User,
  Briefcase,
  Wrench,
  MapPin,
  Mail,
  Phone,
  Building2,
  Save,
  ChevronRight,
  Check,
} from "lucide-react";

import { ProviderStoryManager } from "./ProviderStories";

import EditProfileAvailability, {
  DIAS_SEMANA,
  type DiaSemana,
  type HorariosAtendimento,
} from "./EditProfileAvailability";

/* =========================================================
   TIPO DO PERFIL
========================================================= */

type ProviderProfileData = {
  id?: number;

  name: string;
  category: string;
  photo: string;
  phone: string;
  email: string;
  description: string;
  experience: string;

  city: string;
  state: string;
  neighborhood: string;
  address: string;
  number: string;
  zipCode: string;

  services: string[];
  specialties: string[];

  instagram: string;
  whatsapp: string;

  priceFrom: string;
  priceTo: string;

  availableWeekdays: string[];
  availableStart: string;
  availableEnd: string;
  availableSchedule?: HorariosAtendimento;

  acceptsEmergency: boolean;
  acceptsTravel: boolean;
  activeProfile: boolean;
};

type EditarPerfilPrestadorScreenProps = {
  onBack: () => void;

  providerProfile?: Partial<ProviderProfileData>;

  onSave: (
    dados: ProviderProfileData
  ) => void;
};

/* =========================================================
   COMPONENTE
========================================================= */

function EditarPerfilPrestadorScreen({
  onBack,
  providerProfile,
  onSave,
}: EditarPerfilPrestadorScreenProps) {

  /* =======================================================
     DADOS PESSOAIS
  ======================================================= */

  const [nome, setNome] = useState(
    providerProfile?.name ?? ""
  );

  const [telefone, setTelefone] = useState(
    providerProfile?.phone ?? ""
  );

  const [email, setEmail] = useState(
    providerProfile?.email ?? ""
  );

  const [dataNascimento, setDataNascimento] =
    useState("");

  /* =======================================================
     DADOS PROFISSIONAIS
  ======================================================= */

  const [tipoPrestador, setTipoPrestador] =
    useState("autonomo");

  const [razaoSocial, setRazaoSocial] =
    useState("");

  const [nomeFantasia, setNomeFantasia] =
    useState("");

  /* =======================================================
     CATEGORIAS
  ======================================================= */

  const categorias = {
    Eletricistas: [
      "Instalação elétrica",
      "Manutenção elétrica",
      "Tomadas e interruptores",
      "Iluminação",
    ],

    Encanadores: [
      "Conserto de vazamentos",
      "Instalação hidráulica",
      "Desentupimento",
      "Manutenção hidráulica",
    ],

    Pintores: [
      "Pintura interna",
      "Pintura externa",
      "Textura",
      "Grafiato",
    ],

    Pedreiros: [
      "Alvenaria",
      "Reformas",
      "Pisos e revestimentos",
      "Calçadas",
    ],

    Faxineiras: [
      "Limpeza residencial",
      "Limpeza comercial",
      "Limpeza pós-obra",
      "Organização",
    ],

    Diaristas: [
      "Limpeza residencial",
      "Limpeza pesada",
      "Organização",
      "Passar roupas",
    ],

    Mecânicos: [
      "Manutenção preventiva",
      "Diagnóstico",
      "Troca de óleo",
      "Freios",
    ],

    Chaveiros: [
      "Abertura de portas",
      "Troca de fechadura",
      "Cópias de chaves",
      "Emergência",
    ],

    Jardineiros: [
      "Manutenção de jardim",
      "Poda",
      "Plantio",
      "Paisagismo",
    ],

    Marceneiros: [
      "Móveis planejados",
      "Reparos",
      "Montagem",
      "Restauração",
    ],

    "Ar-condicionado": [
      "Instalação",
      "Manutenção",
      "Higienização",
      "Carga de gás",
    ],

    Informática: [
      "Manutenção de computador",
      "Instalação de sistemas",
      "Redes",
      "Suporte técnico",
    ],

    "Montador de Móveis": [
      "Montagem de móveis",
      "Desmontagem",
      "Instalação",
    ],

    Mudanças: [
      "Mudança residencial",
      "Mudança comercial",
      "Transporte",
      "Montagem e desmontagem",
    ],

    "Equipamentos gastronômicos": [
      "Máquina de gelo",
      "Freezer comercial",
      "Câmara fria",
      "Forno industrial",
      "Fritadeira",
      "Chapa",
      "Cafeteira profissional",
    ],
  };

  type Categoria = keyof typeof categorias;

  const categoriaInicial =
    providerProfile?.category &&
    providerProfile.category in categorias
      ? (providerProfile.category as Categoria)
      : "Eletricistas";

  const [categoria, setCategoria] =
    useState<Categoria>(categoriaInicial);

  /* =======================================================
     SERVIÇOS
  ======================================================= */

  const [servicos, setServicos] =
    useState<string[]>(
      providerProfile?.services ?? []
    );

  /* =======================================================
     ENDEREÇO
  ======================================================= */

  const [cep, setCep] = useState(
    providerProfile?.zipCode ?? ""
  );

  const [rua, setRua] = useState(
    providerProfile?.address ?? ""
  );

  const [numero, setNumero] = useState(
    providerProfile?.number ?? ""
  );

  const [bairro, setBairro] =
    useState(
      providerProfile?.neighborhood ?? ""
    );

  const [cidade, setCidade] =
    useState(
      providerProfile?.city ?? ""
    );

  const [estado, setEstado] =
    useState(
      providerProfile?.state ?? ""
    );

  /* =======================================================
     ÁREA DE ATENDIMENTO
  ======================================================= */

  const [areaAtendimento, setAreaAtendimento] =
    useState("proximidades");

  /* =======================================================
     DISPONIBILIDADE
  ======================================================= */

  const [horariosAtendimento, setHorariosAtendimento] =
    useState<HorariosAtendimento>(() => {
      const horarios: HorariosAtendimento = {
        Segunda: [],
        Terça: [],
        Quarta: [],
        Quinta: [],
        Sexta: [],
        Sábado: [],
        Domingo: [],
      };

      if (providerProfile?.availableSchedule) {
        for (const dia of DIAS_SEMANA) {
          horarios[dia] =
            providerProfile.availableSchedule[dia] ?? [];
        }

        return horarios;
      }

      const horarioInicial =
        providerProfile?.availableStart ?? "08:00";

      const horarioFinal =
        providerProfile?.availableEnd ?? "18:00";

      for (const dia of providerProfile?.availableWeekdays ?? []) {
        if (DIAS_SEMANA.includes(dia as DiaSemana)) {
          horarios[dia as DiaSemana] = [
            {
              inicio: horarioInicial,
              fim: horarioFinal,
            },
          ];
        }
      }

      return horarios;
    });

  /* =======================================================
     STATUS
  ======================================================= */

  const [salvo, setSalvo] = useState(false);

  const [erro, setErro] = useState("");

  /* =======================================================
     SERVIÇOS DA CATEGORIA
  ======================================================= */

  const servicosDaCategoria =
    categorias[categoria] ?? [];

  /* =======================================================
     ALTERAR SERVIÇO
  ======================================================= */

  const alternarServico = (
    servico: string
  ) => {
    setServicos((anterior) =>
      anterior.includes(servico)
        ? anterior.filter(
            (item) => item !== servico
          )
        : [...anterior, servico]
    );

    setSalvo(false);
    setErro("");
  };

  /* =======================================================
     VALIDAÇÃO
  ======================================================= */

  const validarFormulario = () => {
    if (nome.trim().length < 3) {
      setErro("Informe seu nome completo.");
      return false;
    }

    const telefoneLimpo =
      telefone.replace(/\D/g, "");

    if (telefoneLimpo.length < 10) {
      setErro("Informe um telefone válido.");
      return false;
    }

    if (
      !email.trim() ||
      !email.includes("@")
    ) {
      setErro("Informe um e-mail válido.");
      return false;
    }

    if (!categoria) {
      setErro("Selecione uma categoria.");
      return false;
    }

    if (servicos.length === 0) {
      setErro("Selecione pelo menos um serviço.");
      return false;
    }

    const cepLimpo =
      cep.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
      setErro("Informe um CEP válido.");
      return false;
    }

    if (!rua.trim()) {
      setErro("Informe sua rua.");
      return false;
    }

    if (!numero.trim()) {
      setErro("Informe o número.");
      return false;
    }

    if (!bairro.trim()) {
      setErro("Informe seu bairro.");
      return false;
    }

    if (!cidade.trim()) {
      setErro("Informe sua cidade.");
      return false;
    }

    if (estado.trim().length !== 2) {
      setErro("Informe a UF com 2 letras.");
      return false;
    }

    const diasConfigurados = DIAS_SEMANA.filter(
      (dia) =>
        (horariosAtendimento[dia]?.length ?? 0) > 0
    );

    if (diasConfigurados.length === 0) {
      setErro(
        "Selecione pelo menos um dia de atendimento."
      );
      return false;
    }

    for (const dia of diasConfigurados) {
      const faixas =
        horariosAtendimento[dia] ?? [];

      for (const faixa of faixas) {
        if (!faixa.inicio || !faixa.fim) {
          setErro(
            `Preencha o início e o fim de todos os horários de ${dia}.`
          );
          return false;
        }

        if (faixa.fim <= faixa.inicio) {
          setErro(
            `Em ${dia}, o horário final deve ser maior que o inicial.`
          );
          return false;
        }
      }

      const ordenadas = [...faixas].sort(
        (a, b) =>
          a.inicio.localeCompare(b.inicio)
      );

      for (
        let indice = 1;
        indice < ordenadas.length;
        indice += 1
      ) {
        if (
          ordenadas[indice].inicio <
          ordenadas[indice - 1].fim
        ) {
          setErro(
            `Existem horários sobrepostos em ${dia}.`
          );
          return false;
        }
      }
    }

    setErro("");
    return true;
  };

  /* =======================================================
     SALVAR
  ======================================================= */

  const salvarAlteracoes = () => {
    if (!validarFormulario()) {
      setSalvo(false);
      return;
    }

    const diasConfigurados = DIAS_SEMANA.filter(
      (dia) =>
        (horariosAtendimento[dia]?.length ?? 0) > 0
    );

    const primeiraFaixa =
      diasConfigurados.length > 0
        ? horariosAtendimento[
            diasConfigurados[0]
          ]?.[0]
        : undefined;

    const dadosAtualizados: ProviderProfileData = {
      id: providerProfile?.id,

      name: nome.trim(),

      category: categoria,

      photo: providerProfile?.photo ?? "",

      phone: telefone.replace(/\D/g, ""),

      email: email.trim(),

      description:
        providerProfile?.description ?? "",

      experience:
        providerProfile?.experience ?? "",

      city: cidade.trim(),

      state: estado.trim().toUpperCase(),

      neighborhood: bairro.trim(),

      address: rua.trim(),

      number: numero.trim(),

      zipCode: cep.replace(/\D/g, ""),

      services: [...servicos],

      specialties:
        providerProfile?.specialties ?? [],

      instagram:
        providerProfile?.instagram ?? "",

      whatsapp:
        providerProfile?.whatsapp ?? "",

      priceFrom:
        providerProfile?.priceFrom ?? "",

      priceTo:
        providerProfile?.priceTo ?? "",

      availableWeekdays: [
        ...diasConfigurados,
      ],

      availableStart:
        primeiraFaixa?.inicio ?? "",

      availableEnd:
        primeiraFaixa?.fim ?? "",

      availableSchedule:
        horariosAtendimento,

      acceptsEmergency:
        providerProfile?.acceptsEmergency ?? false,

      acceptsTravel:
        providerProfile?.acceptsTravel ?? false,

      activeProfile:
        providerProfile?.activeProfile ?? true,
    };

    onSave(dadosAtualizados);

    setSalvo(true);
    setErro("");
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="absolute inset-0 overflow-y-auto bg-slate-50 pb-28">

      {/* HEADER */}

      <header className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500">

        <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-white/10" />

        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-300/10" />

        <div className="relative z-10 px-4 pb-7 pt-5">

          <button
            type="button"
            onClick={onBack}
            className="mb-5 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-md transition active:scale-95"
            aria-label="Voltar"
          >
            <ArrowLeft size={20} />
          </button>

          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-100">
            AurenService
          </p>

          <h1 className="mt-1 text-2xl font-extrabold text-white">
            Editar perfil
          </h1>

          <p className="mt-1 text-sm text-blue-100">
            Mantenha suas informações sempre atualizadas.
          </p>

        </div>
      </header>

      {/* CONTEÚDO */}

      <main className="px-4">

        {/* STATUS */}

        {erro && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {erro}
          </div>
        )}

        {salvo && !erro && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            Alterações salvas com sucesso.
          </div>
        )}

        {/* FOTO */}

        <section className="-mt-5 relative z-20 rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg">

          <div className="flex items-center gap-4">

            <div className="relative">

              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[24px] bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-lg">

                {providerProfile?.photo ? (
                  <img
                    src={providerProfile.photo}
                    alt={nome || "Perfil"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={34} />
                )}

              </div>

              <button
                type="button"
                onClick={() => {
                  setErro(
                    "O envio da foto será conectado ao armazenamento de arquivos."
                  );
                  setSalvo(false);
                }}
                className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-4 border-white bg-blue-600 text-white shadow-md active:scale-95"
                aria-label="Alterar foto"
              >
                <Camera size={15} />
              </button>

            </div>

            <div className="min-w-0 flex-1">

              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Seu perfil profissional
              </p>

              <h2 className="mt-1 truncate text-lg font-extrabold text-slate-900">
                {nome || "Seu nome"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Foto e informações do perfil.
              </p>

            </div>

          </div>
        </section>

        {/* INFORMAÇÕES PESSOAIS */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <User size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Informações pessoais
              </h2>

              <p className="text-xs text-slate-500">
                Seus dados básicos
              </p>
            </div>

          </div>

          <div className="space-y-4">

            <Campo
              label="Nome completo"
              value={nome}
              onChange={(value) => {
                setNome(value);
                setSalvo(false);
                setErro("");
              }}
              icon={<User size={17} />}
            />

            <Campo
              label="Telefone"
              value={telefone}
              onChange={(value) => {
                setTelefone(
                  value.replace(/\D/g, "").slice(0, 11)
                );
                setSalvo(false);
                setErro("");
              }}
              icon={<Phone size={17} />}
              inputMode="tel"
            />

            <Campo
              label="E-mail"
              value={email}
              onChange={(value) => {
                setEmail(value);
                setSalvo(false);
                setErro("");
              }}
              icon={<Mail size={17} />}
              type="email"
            />

            <Campo
              label="Data de nascimento"
              value={dataNascimento}
              onChange={(value) => {
                setDataNascimento(value);
                setSalvo(false);
                setErro("");
              }}
              type="date"
            />

          </div>
        </section>

        {/* DADOS PROFISSIONAIS */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <Briefcase size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Dados profissionais
              </h2>

              <p className="text-xs text-slate-500">
                Informações do seu negócio
              </p>
            </div>

          </div>

          <div className="space-y-4">

            <div>

              <label className="mb-2 block text-sm font-bold text-slate-700">
                Como você trabalha?
              </label>

              <div className="grid grid-cols-3 gap-2">

                {[
                  ["autonomo", "Autônomo"],
                  ["mei", "MEI"],
                  ["empresa", "Empresa"],
                ].map(([id, label]) => (

                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTipoPrestador(id);
                      setSalvo(false);
                    }}
                    className={`rounded-2xl border px-2 py-3 text-xs font-bold transition ${
                      tipoPrestador === id
                        ? "border-blue-600 bg-blue-600 text-white shadow-md"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {label}
                  </button>

                ))}

              </div>
            </div>

            <Campo
              label="Razão social"
              value={razaoSocial}
              onChange={(value) => {
                setRazaoSocial(value);
                setSalvo(false);
              }}
              icon={<Building2 size={17} />}
            />

            <Campo
              label="Nome fantasia"
              value={nomeFantasia}
              onChange={(value) => {
                setNomeFantasia(value);
                setSalvo(false);
              }}
            />

            <div>

              <label className="mb-2 block text-sm font-bold text-slate-700">
                Categoria profissional
              </label>

              <select
                value={categoria}
                onChange={(e) => {
                  const novaCategoria =
                    e.target.value as Categoria;

                  setCategoria(novaCategoria);
                  setServicos([]);
                  setSalvo(false);
                  setErro("");
                }}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
              >

                {Object.keys(categorias).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}

              </select>
            </div>

          </div>
        </section>

        {/* SERVIÇOS */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Wrench size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Meus serviços
              </h2>

              <p className="text-xs text-slate-500">
                Escolha o que você oferece
              </p>
            </div>

          </div>

          {servicosDaCategoria.length === 0 ? (

            <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              Nenhum serviço cadastrado para esta categoria.
            </p>

          ) : (

            <div className="space-y-2">

              {servicosDaCategoria.map((servico) => {

                const selecionado =
                  servicos.includes(servico);

                return (
                  <button
                    key={servico}
                    type="button"
                    onClick={() =>
                      alternarServico(servico)
                    }
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                      selecionado
                        ? "border-blue-200 bg-blue-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >

                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        selecionado
                          ? "bg-blue-600 text-white"
                          : "bg-white text-slate-400"
                      }`}
                    >
                      {selecionado ? (
                        <Check size={16} />
                      ) : (
                        <Wrench size={15} />
                      )}
                    </div>

                    <span
                      className={`flex-1 text-sm font-semibold ${
                        selecionado
                          ? "text-blue-700"
                          : "text-slate-600"
                      }`}
                    >
                      {servico}
                    </span>

                    <ChevronRight
                      size={16}
                      className="text-slate-400"
                    />

                  </button>
                );
              })}

            </div>
          )}

        </section>

        {/* ENDEREÇO */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <MapPin size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Endereço
              </h2>

              <p className="text-xs text-slate-500">
                Onde você atende
              </p>
            </div>

          </div>

          <div className="space-y-4">

            <Campo
              label="CEP"
              value={cep}
              onChange={(value) => {
                setCep(
                  value.replace(/\D/g, "").slice(0, 8)
                );
                setSalvo(false);
                setErro("");
              }}
              inputMode="numeric"
              maxLength={8}
            />

            <Campo
              label="Rua"
              value={rua}
              onChange={(value) => {
                setRua(value);
                setSalvo(false);
                setErro("");
              }}
            />

            <div className="grid grid-cols-2 gap-3">

              <Campo
                label="Número"
                value={numero}
                onChange={(value) => {
                  setNumero(value);
                  setSalvo(false);
                  setErro("");
                }}
                inputMode="numeric"
              />

              <Campo
                label="Estado"
                value={estado}
                onChange={(value) => {
                  setEstado(
                    value
                      .replace(/[^a-zA-Z]/g, "")
                      .toUpperCase()
                      .slice(0, 2)
                  );
                  setSalvo(false);
                  setErro("");
                }}
                maxLength={2}
              />

            </div>

            <Campo
              label="Bairro"
              value={bairro}
              onChange={(value) => {
                setBairro(value);
                setSalvo(false);
                setErro("");
              }}
            />

            <Campo
              label="Cidade"
              value={cidade}
              onChange={(value) => {
                setCidade(value);
                setSalvo(false);
                setErro("");
              }}
            />

          </div>
        </section>

        {/* ÁREA DE ATENDIMENTO */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600">
              <MapPin size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Área de atendimento
              </h2>

              <p className="text-xs text-slate-500">
                Defina até onde você atende
              </p>
            </div>

          </div>

          <div className="space-y-2">

            {[
              ["cidade", "Somente minha cidade"],
              ["proximidades", "Minha cidade e proximidades"],
              ["regiao", "Toda a região"],
            ].map(([id, label]) => (

              <button
                key={id}
                type="button"
                onClick={() => {
                  setAreaAtendimento(id);
                  setSalvo(false);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                  areaAtendimento === id
                    ? "border-cyan-300 bg-cyan-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >

                <span
                  className={`text-sm font-bold ${
                    areaAtendimento === id
                      ? "text-cyan-700"
                      : "text-slate-600"
                  }`}
                >
                  {label}
                </span>

                {areaAtendimento === id && (
                  <Check
                    size={18}
                    className="text-cyan-600"
                  />
                )}

              </button>

            ))}

          </div>
        </section>

        {/* =================================================
            MEUS STORIES
        ================================================= */}

        <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
              <Camera size={20} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Meus Stories
              </h2>

              <p className="text-xs text-slate-500">
                Compartilhe fotos e vídeos dos seus serviços.
              </p>
            </div>

          </div>

          {typeof providerProfile?.id === "number" ? (
            <ProviderStoryManager
              providerId={providerProfile.id}
            />
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Não foi possível identificar o perfil do prestador.
              O cadastro precisa fornecer um ID numérico para publicar Stories.
            </div>
          )}

        </section>

        {/* DISPONIBILIDADE */}

        <div className="mt-5">
          <EditProfileAvailability
            value={horariosAtendimento}
            onChange={(novoValor) => {
              setHorariosAtendimento(novoValor);
              setSalvo(false);
              setErro("");
            }}
          />
        </div>

        {/* SALVAR */}

        <button
          type="button"
          onClick={salvarAlteracoes}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-[22px] px-5 py-4 font-extrabold text-white shadow-lg transition active:scale-[0.98] ${
            salvo
              ? "bg-emerald-500"
              : "bg-gradient-to-r from-blue-600 to-cyan-500"
          }`}
        >

          {salvo ? (
            <>
              <Check size={20} />
              Alterações salvas
            </>
          ) : (
            <>
              <Save size={20} />
              Salvar alterações
            </>
          )}

        </button>

        <p className="pb-6 pt-3 text-center text-xs text-slate-400">
          Suas informações são utilizadas para melhorar seu perfil profissional.
        </p>

      </main>
    </div>
  );
}

/* =========================================================
   CAMPO REUTILIZÁVEL
========================================================= */

function Campo({
  label,
  value,
  onChange,
  type = "text",
  icon,
  inputMode,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  icon?: ReactNode;
  inputMode?:
    | "text"
    | "numeric"
    | "decimal"
    | "tel"
    | "email"
    | "url"
    | "search"
    | "none";
  maxLength?: number;
}) {
  return (
    <div>

      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>

      <div className="relative">

        {icon && (
          <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}

        <input
          type={type}
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          inputMode={inputMode}
          maxLength={maxLength}
          className={`w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white ${
            icon
              ? "pl-11 pr-4"
              : "px-4"
          }`}
        />

      </div>
    </div>
  );
}

export default EditarPerfilPrestadorScreen;
