import { useState, useEffect, useRef, type ElementType, type Dispatch, type SetStateAction } from "react";

import { CATEGORIES } from "./categories";

import ClientTrackingScreen from "./ClientTrackingScreen";

import PrivacySecurityScreen from "./PrivacySecurityScreen";

import StarRow from "./StarRow";

import ProviderEarningsScreen from "./ProviderEarningsScreen_";

import PaymentMethodsScreen, {
  type PaymentMethod,
} from "./PaymentMethodsScreen";

import ChatScreen from "./ChatScreen.trecho";

import ProviderDashboardScreen from "./ProviderDashboardScreen";

import CadastroPrestadorScreen from "./CadastroPrestadorScreen_1500_profissoes_horarios";

import EditarPerfilPrestadorScreen from "./EditarPerfilPrestadorScreen";

import EstatisticasPrestador from "./EstatisticasPrestador";

import ProvCalendarScreen from "./ProvCalendarScreen";

import OnboardingScreen from "./Onboarding";

import SplashScreen from "./Splash";

import ProviderNotificationsScreen from "./ProviderNotificationsScreen";

import ProviderMessagesScreen from "./ProviderMessagesScreen";

import ProviderRankingScreen from "./ProviderRankingScreen";

import SettingsScreen from "./SettingsScreen";

import InvoicesScreen from "./InvoicesScreen";

import AurenAssistScreen from "./AurenAssistScreen";

import AurenProScreen from "./AurenProScreen";

import {
  ProviderStoryManager,
  ProviderStoryViewer,
  getProviderStories,
} from "./ProviderStories";

import {
  createHeldService,
  createServiceKey,
  markClientCompleted,
  markProviderCompleted,
  type ServiceCompletionMap,
  type ServiceCompletionPayload,
} from "./figma/serviceCompletion";

import {
  canClientSeeProvider,
  createScheduledTracking,
  createTrackingKey,
  finishServiceTracking,
  isScheduledForToday,
  startServiceTracking,
  updateProviderLocation,
  type ServiceTrackingMap,
  type ServiceTrackingPayload,
} from "./figma/serviceTracking";

import {
  ShieldCheck,
  Trash2,
  Search,
  X,
  Bell,
  MapPin,
  Star,
  ChevronRight,
  ArrowLeft,
  Send,
  Video,
  Play,
  CheckCircle,
  Shield,
  Clock,
  Zap,
  Home,
  MessageCircle,
  History,
  BookOpen,
  User,
  CreditCard,
  FileText,
  Wallet,
  Settings,
  Edit3,
  Heart,
  Wrench,
  Check,
  Calendar,
  Image as ImageIcon,
  Award,
  DollarSign,
  AlertTriangle,
  BarChart2,
  PlusSquare,
  ArrowRight,
  Info,
  ImagePlus,
  Grid,
  Landmark,
  Plus,
} from "lucide-react";

/* =========================================================
   ANIMAÇÕES
========================================================= */

import { motion, AnimatePresence } from "motion/react";

/* =========================================================
   TIPOS PRINCIPAIS
========================================================= */

type Screen =
  | "splash"
  | "onboarding"
  | "login"
  | "modeSelect"
  | "cadastroCliente"
  | "search"

  // CLIENTE
  | "aurenAssist"
  | "clientFeed"
  | "clientHome"
  | "Feedclient"
  | "reels"
  | "ranking"
  | "categories"
  | "profProfile"
  | "chat"
  | "quote"
  | "payment"
  | "paySuccess"
  | "clientHistory"
  | "clientMessages"
  | "userProfile"
  | "clientRefunds"
  | "helpCenter"
  | "settings"
  | "Provprofile"
  | "clientFavorites"
  | "provNotifications"

  // PRESTADOR
  | "provDashboard"
  | "provMessages"
  | "aurenPro"
  | "provFeed"
  | "provQuestions"
  | "provRanking"
  | "provProfile"
  | "provJobDetail"
  | "provEarnings"
  | "provRefunds"
  | "provNewPost"
  | "provNewStory"
  | "provCalendar"
  | "cadastroPrestador"
  | "editarPerfilPrestador"

  // CONFIGURAÇÕES / OUTRAS TELAS
  | "paymentMethods"
  | "receivingMethods"
  | "estatisticas"
  | "privacySecurity"
  | "clientTracking"
  | "clientNotifications"
  | "clientAddresses"

 // NOTAS FISCAIS
  | "clientInvoices"
  | "provInvoices";

type UserMode = "cliente" | "prestador";

type ClientProfile = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: string;
  notifications: boolean;
  acceptedTerms: boolean;
  acceptedPrivacy: boolean;
  termsVersion: string;
  privacyVersion: string;
  legalAcceptedAt: string;
  createdAt: string;
};

type ClientNotificationType =
  | "message"
  | "quote"
  | "payment"
  | "service"
  | "alert"
  | "invoice";

type ClientNotification = {
  id: number;
  type: ClientNotificationType;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  target?: Screen;
};

const INITIAL_CLIENT_NOTIFICATIONS: ClientNotification[] = [
  {
    id: 1,
    type: "message",
    title: "Nova mensagem",
    desc: "Carlos Mendes enviou uma mensagem sobre o seu serviço.",
    time: "Agora",
    read: false,
    target: "clientMessages",
  },
  {
    id: 2,
    type: "quote",
    title: "Orçamento recebido",
    desc: "Você recebeu um novo orçamento para analisar.",
    time: "5 min",
    read: false,
    target: "clientMessages",
  },
  {
    id: 3,
    type: "service",
    title: "Profissional a caminho",
    desc: "Seu serviço foi atualizado. Acompanhe o deslocamento.",
    time: "18 min",
    read: false,
    target: "clientTracking",
  },
  {
    id: 4,
    type: "payment",
    title: "Pagamento confirmado",
    desc: "O pagamento do seu último serviço foi confirmado.",
    time: "1 h",
    read: true,
    target: "clientHistory",
  },
  {
    id: 5,
    type: "invoice",
    title: "Nota fiscal disponível",
    desc: "A nota fiscal do serviço já está disponível para consulta.",
    time: "Ontem",
    read: true,
    target: "clientInvoices",
  },
  {
    id: 6,
    type: "alert",
    title: "Dica de segurança",
    desc: "Mantenha pagamentos e conversas dentro do AurenService.",
    time: "2 dias",
    read: false,
  },
];

type TabId = string;

/* =========================================================
   REGRAS FINANCEIRAS
========================================================= */

const AURENSERVICE_FEE_RATE = 0.07;

/* =========================================================
   PROFISSIONAIS
========================================================= */

const PROFESSIONALS = [
  {
    id: 1,
    name: "Samuel",
    category: "Eletricista",
    rating: 4.9,
    reviews: 127,
    completedJobs: 312,
    distance: "1.2 km",
    price: "R$ 80/h",
    verified: true,
    available: true,
    responseTime: "~15 min",
    photo:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&auto=format",
    bio: "Eletricista certificado com 12 anos de experiência em instalações residenciais e comerciais.",
    monthlyEarnings: 8200,
  },

  {
    id: 2,
    name: "Raissa Martins",
    category: "Faxineira",
    rating: 4.8,
    reviews: 93,
    completedJobs: 241,
    distance: "0.8 km",
    price: "R$ 120/dia",
    verified: true,
    available: true,
    responseTime: "~10 min",
    photo:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&auto=format",
    bio: "Profissional de limpeza com 8 anos de experiência. Especializada em limpeza pós-obra.",
    monthlyEarnings: 5400,
  },

  {
    id: 3,
    name: "Aurino",
    category: "Encanador",
    rating: 4.7,
    reviews: 68,
    completedJobs: 189,
    distance: "2.1 km",
    price: "R$ 90/h",
    verified: true,
    available: false,
    responseTime: "~20 min",
    photo:
      "https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=200&h=200&fit=crop&auto=format",
    bio: "Encanador com certificação técnica e 10 anos de mercado. Atendo emergências 24h.",
    monthlyEarnings: 6700,
  },

  {
    id: 4,
    name: "Michele",
    category: "Pintor",
    rating: 4.9,
    reviews: 154,
    completedJobs: 398,
    distance: "3.0 km",
    price: "R$ 70/h",
    verified: true,
    available: true,
    responseTime: "~5 min",
    photo:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&auto=format",
    bio: "Pintora profissional especializada em texturas e grafiato. Trabalho limpo e pontual.",
    monthlyEarnings: 9100,
  },

  {
    id: 5,
    name: "Nathan tomas",
    category: "Mecânico",
    rating: 4.6,
    reviews: 211,
    completedJobs: 512,
    distance: "4.5 km",
    price: "R$ 100/h",
    verified: false,
    available: true,
    responseTime: "~30 min",
    photo:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&auto=format",
    bio: "Mecânico geral com 15 anos de experiência em veículos nacionais e importados.",
    monthlyEarnings: 11200,
  },

  {
    id: 6,
    name: "Lucas Refrigeração",
    category: "Refrigerista",
    categoryId:
      "refrigerista",
    rating: 4.9,
    reviews: 96,
    completedJobs: 280,
    distance: "1.8 km",
    price: "R$ 120/h",
    verified: true,
    available: true,
    responseTime: "~15 min",
    photo:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=200&h=200&fit=crop&auto=format",
    bio: "Técnico especializado em manutenção de equipamentos gastronômicos. Atendimento em máquinas de gelo, freezers comerciais, câmaras frias e equipamentos profissionais.",
    monthlyEarnings: 9500,

    specialties: [
      "Máquina de gelo",
      "Freezer comercial",
      "Câmara fria",
      "Forno industrial",
      "Fritadeira",
      "Chapa",
      "Cafeteira profissional",
    ],

    brands: [
      "Everest",
      "Venâncio",
      "Ice Tech",
      "Benmax",
    ],
  },
];
/* =========================================================
   COMENTÁRIOS
========================================================= */

type Reply = {
  id: number;
  user: string;
  text: string;
  likes: number;
  time: string;
};

type Comment = {
  id: number;
  name: string;
  text: string;
  likes: number;
  time: string;
  replies: Reply[];
};

/* =========================================================
   FEED
========================================================= */

type FeedPost = {
  id: number;
  proId: number;
  proName: string;
  proPhoto: string;
  category: string;
  time: string;
  text: string;
  photo?: string | null;
  photos?: string[];
  video?: string;
  videoFormat?: "long" | "reel";
  likes: number;
  comments: Comment[];
};

type StoryPost = {
  id: number;
  proId: number;
  proName: string;
  proPhoto: string;
  category: string;
  time: string;
  text: string;
  photo?: string;
  video?: string;
  createdAt: number;
};

type ProviderQuestion = {
  id: number;
  author: string;
  authorId?: number;
  category: string;
  title: string;
  details: string;
  image?: string;
  createdAt?: string;
  answers: {
    id: number;
    author: string;
    authorId?: number;
    text: string;
    likes?: number;
    isSolution?: boolean;
    createdAt?: string;
  }[];
};

const INITIAL_PROVIDER_QUESTIONS: ProviderQuestion[] = [
  {
    id: 101,
    author: "Comunidade Auren",
    category: "Atendimento",
    title: "Como deixar um orçamento mais claro para o cliente?",
    details: "Quais informações não podem faltar antes de enviar o valor?",
    answers: [{
      id: 102,
      author: "Equipe Auren",
      text: "Descreva o serviço, materiais incluídos, prazo, valor total e condições de pagamento. Confirme com o cliente o que ficou fora do orçamento.",
    }],
  },
  {
    id: 103,
    author: "Comunidade Auren",
    category: "Perfil profissional",
    title: "O que mostrar nas fotos dos serviços realizados?",
    details: "Quero montar uma apresentação melhor para os clientes.",
    answers: [{
      id: 104,
      author: "Equipe Auren",
      text: "Mostre o resultado com boa iluminação, descreva o trabalho feito e peça autorização antes de divulgar imagens do local do cliente.",
    }],
  },
];

const FEED_POSTS: FeedPost[] = [
  {
    id: 1,
    proId: 1,
    proName: "Carlos Mendes",
    proPhoto:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&auto=format",
    time: "2h atrás",
    text: "Finalizei hoje a instalação de um painel solar com 12 placas em Moema! Cliente feliz, economia de 80% na conta de luz. Se você tem interesse em energia solar, me chame. 🔆",
    photo:
      "https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=400&h=240&fit=crop&auto=format",
    likes: 47,
    comments: [
      {
        id: 1,
        name: "Maria Souza",
        text: "Excelente trabalho! 👏",
        likes: 12,
        time: "5 min",
        replies: [],
      },
      {
        id: 2,
        name: "João Pedro",
        text: "Quanto ficou esse serviço?",
        likes: 3,
        time: "12 min",
        replies: [],
      },
      {
        id: 3,
        name: "Carlos Lima",
        text: "Recomendo esse profissional.",
        likes: 5,
        time: "30 min",
        replies: [],
      },
    ],
    category: "Eletricista",
  },

  {
    id: 2,
    proId: 4,
    proName: "Fernanda Costa",
    proPhoto:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&auto=format",
    time: "5h atrás",
    text: "Transformação completa da sala! Textura marmorizado + paleta neutra. O cliente não acreditou que era o mesmo ambiente. 🎨 Quem estiver pensando em renovar, posso visitar sem compromisso!",
    photo:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=240&fit=crop&auto=format",
    likes: 93,
    comments: [
      {
        id: 1,
        name: "Maria Souza",
        text: "Excelente trabalho! 👏",
        likes: 12,
        time: "5 min",
        replies: [],
      },
      {
        id: 2,
        name: "João Pedro",
        text: "Quanto ficou esse serviço?",
        likes: 3,
        time: "12 min",
        replies: [],
      },
      {
        id: 3,
        name: "Samuel",
        text: "Recomendo esse profissional.",
        likes: 5,
        time: "30 min",
        replies: [],
      },
    ],
    category: "Pintor",
  },

  {
    id: 3,
    proId: 2,
    proName: "Roberta Lima",
    proPhoto:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&auto=format",
    time: "1 dia atrás",
    text: "Dica: use bicarbonato + vinagre para limpar rejuntes escurecidos. Resultado impressionante! Essa semana fiz uma limpeza pós-obra de 3 cômodos em 6h. 💪",
    photo: null,
    likes: 38,
    comments: [
      {
        id: 1,
        name: "Raissa Martins",
        text: "Excelente trabalho! 👏",
        likes: 12,
        time: "5 min",
        replies: [],
      },
      {
        id: 2,
        name: "Fernando",
        text: "Quanto ficou esse serviço?",
        likes: 3,
        time: "12 min",
        replies: [],
      },
      {
        id: 3,
        name: "Bruno",
        text: "Recomendo esse profissional.",
        likes: 5,
        time: "30 min",
        replies: [],
      },
    ],
    category: "Faxineira",
  },

  {
    id: 4,
    proId: 3,
    proName: "Marcos Oliveira",
    proPhoto:
      "https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=200&h=200&fit=crop&auto=format",
    time: "2 dias atrás",
    text: "Cano de ferro de 40 anos substituído por PVC reforçado. Pressão voltou ao normal e sem mais vazamentos. Atendo emergências 24h! 🔧",
    photo:
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400&h=240&fit=crop&auto=format",
    likes: 21,
    comments: [
      {
        id: 1,
        name: "Raissa Martins",
        text: "Excelente trabalho! 👏",
        likes: 12,
        time: "5 min",
        replies: [],
      },
      {
        id: 2,
        name: "Samuel",
        text: "Quanto ficou esse serviço?",
        likes: 3,
        time: "12 min",
        replies: [],
      },
      {
        id: 3,
        name: "Bruno",
        text: "Recomendo esse profissional.",
        likes: 5,
        time: "30 min",
        replies: [],
      },
    ],
    category: "Encanador",
  },
];

/* =========================================================
   HISTÓRICO
========================================================= */

const HISTORY_ITEMS = [
  {
    id: 1,
    pro: "Samuel",
    service: "Instalação elétrica",
    date: "15 Jun 2025",
    price: "R$ 280,00",
    fee: "R$ 19,60",
    net: "R$ 260,40",
    status: "concluido",
    rating: 5,
  },

  {
    id: 2,
    pro: "Raissa Martins",
    service: "Limpeza residencial",
    date: "08 Jun 2025",
    price: "R$ 120,00",
    fee: "R$ 8,40",
    net: "R$ 111,60",
    status: "concluido",
    rating: 5,
  },

  {
    id: 3,
    pro: "Wilson",
    service: "Reparo encanamento",
    date: "01 Jun 2025",
    price: "R$ 180,00",
    fee: "R$ 12,60",
    net: "R$ 167,40",
    status: "concluido",
    rating: 4,
  },

  {
    id: 4,
    pro: "Fernando",
    service: "Pintura quarto",
    date: "25 Mai 2025",
    price: "R$ 560,00",
    fee: "R$ 39,20",
    net: "R$ 520,80",
    status: "concluido",
    rating: 5,
  },

  {
    id: 5,
    pro: "Nathan",
    service: "Revisão veículo",
    date: "10 Mai 2025",
    price: "R$ 240,00",
    fee: "R$ 16,80",
    net: "R$ 223,20",
    status: "cancelado",
    rating: 0,
  },
];
function BottomNavBase({
  tabs,
  active,
  onTab,
  dark,
}: {
  tabs: {
    id: string;
    label: string;
    icon: ElementType;
  }[];
  active: string;
  onTab: (t: string) => void;
  dark: boolean;
}) {
  return (
    <div
      className={`border-t border-border ${
        dark ? "bg-card" : "bg-white"
      } flex items-center justify-around px-1`}
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 10px)",
        paddingTop: "8px",
      }}
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onTab(id)}
            aria-current={isActive ? "page" : undefined}
            aria-label={label}
            className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl active:scale-95 transition-transform"
          >
            <div
              className={`p-1.5 rounded-xl transition-all ${
                isActive ? "bg-primary/10" : ""
              }`}
            >
              <Icon
                size={20}
                className={
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }
                strokeWidth={isActive ? 2.5 : 1.8}
                aria-hidden="true"
              />
            </div>

            <span
              className={`text-[9px] font-bold ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}


// ─── Splash / Onboarding / Auth ───────────────────────────────────────────────

function ModeSelectScreen({
  onSelect,
}: {
  onSelect: (m: UserMode) => void;
}) {
  const modes: {
    mode: UserMode;
    icon: ElementType;
    title: string;
    desc: string;
    color: string;
    bg: string;
  }[] = [
    {
      mode: "cliente",
      icon: User,
      title: "Sou Cliente",
      desc: "Busco profissionais para contratar serviços.",
      color: "#1E3A8A",
      bg: "#DBEAFE",
    },
    {
      mode: "prestador",
      icon: Wrench,
      title: "Sou Prestador",
      desc: "Ofereço serviços e quero receber pedidos de clientes.",
      color: "#065F46",
      bg: "#D1FAE5",
    },
  ];

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 bg-background overflow-y-auto">
      <div className="w-full max-w-md">

        {/* LOGO */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center mb-5 shadow-xl">
            <Wrench
              size={28}
              className="text-white"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <h1
            className="text-2xl font-extrabold text-foreground text-center mb-2"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Como você vai usar o AurenService?
          </h1>

          <p className="text-muted-foreground text-sm text-center leading-relaxed">
            Você pode alternar entre os modos a qualquer momento.
          </p>
        </div>


        {/* MODOS */}
        <div className="w-full space-y-4">
          {modes.map(
            ({
              mode,
              icon: Icon,
              title,
              desc,
              color,
              bg,
            }) => (
              <button
                key={mode}
                type="button"
                onClick={() => onSelect(mode)}
                className="w-full flex items-center gap-4 p-5 rounded-3xl border-2 border-border bg-card hover:shadow-lg transition-all text-left active:scale-[0.98]"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: bg,
                  }}
                >
                  <Icon
                    size={26}
                    style={{
                      color,
                    }}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className="font-extrabold text-base text-foreground"
                    style={{
                      fontFamily:
                        "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    {title}
                  </p>

                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {desc}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="text-muted-foreground flex-shrink-0"
                  aria-hidden="true"
                />
              </button>
            )
          )}
        </div>

      </div>
    </div>
  );

}

const CLIENT_VERSAO_TERMOS = "2026-09-29";
const CLIENT_VERSAO_PRIVACIDADE = "2026-09-29";

type ClientSecaoLegal = {
  titulo: string;
  paragrafos: string[];
};

const CLIENT_TERMOS_USO_SECOES: ClientSecaoLegal[] = [
  {
    titulo: "1. Objeto do AurenService",
    paragrafos: [
      "O AurenService é uma plataforma digital de intermediação de serviços que conecta clientes a prestadores, profissionais autônomos, MEIs e empresas. A plataforma fornece recursos para descoberta de profissionais, solicitação de serviços, comunicação, envio e aprovação de orçamentos, pagamentos, acompanhamento, conclusão, avaliações e outras funcionalidades relacionadas à contratação de serviços.",
      "O AurenService não executa diretamente os serviços anunciados pelos prestadores, salvo quando houver indicação expressa em sentido diferente. A execução técnica do serviço, a qualidade, os materiais, os prazos e as obrigações profissionais são de responsabilidade do prestador contratado, observadas as regras da plataforma e a legislação aplicável."
    ]
  },
  {
    titulo: "2. Cadastro e conta",
    paragrafos: [
      "O usuário deve fornecer informações verdadeiras, atualizadas e suficientes para criação e manutenção da conta. O prestador poderá informar nome, CPF ou CNPJ, razão social quando aplicável, data de nascimento, telefone, e-mail, tipo de atuação, nome fantasia, profissão, serviços, endereço, área de atendimento, disponibilidade e demais informações necessárias ao funcionamento do perfil profissional.",
      "O usuário é responsável por manter seus dados atualizados, preservar a confidencialidade de sua senha e impedir uso não autorizado da conta. Contas com dados falsos, fraude, tentativa de manipulação, uso indevido ou violação destes Termos poderão ser limitadas, suspensas ou encerradas, respeitados os direitos aplicáveis."
    ]
  },
  {
    titulo: "3. Perfil profissional, categorias e disponibilidade",
    paragrafos: [
      "O prestador pode selecionar sua profissão ou serviço principal dentre as categorias disponibilizadas pelo AurenService e configurar região de atendimento, dias e faixas de horário. A plataforma poderá ampliar, reorganizar, renomear ou remover categorias para melhorar a experiência e a organização dos serviços.",
      "O prestador é responsável por declarar corretamente sua qualificação, experiência, registros, licenças e autorizações exigidos para atividades regulamentadas. A presença de um perfil na plataforma não substitui certificações ou licenças legalmente exigidas."
    ]
  },
  {
    titulo: "4. Busca, recomendações e Auren Assist",
    paragrafos: [
      "Clientes podem pesquisar categorias, profissionais, avaliações, distância, disponibilidade e outras informações apresentadas na plataforma. Resultados podem considerar critérios como localização, categoria, reputação, disponibilidade, relevância e dados de uso.",
      "O Auren Assist pode ajudar o cliente a descrever um problema, identificar uma categoria de profissional, organizar informações e sugerir próximos passos. Suas respostas são auxiliares e não constituem diagnóstico técnico, laudo, garantia de causa, orçamento definitivo nem substituem avaliação presencial de um profissional qualificado."
    ]
  },
  {
    titulo: "5. Orçamentos, chat e contratação",
    paragrafos: [
      "Cliente e prestador podem conversar pelo chat e trocar informações necessárias para definição do serviço. O prestador poderá enviar orçamento contendo descrição, materiais, prazo, valor e condições de pagamento. O cliente poderá aprovar, recusar ou solicitar ajustes conforme os recursos disponíveis.",
      "A contratação é formada a partir da aceitação do orçamento e das condições apresentadas. Alterações relevantes de escopo, preço, prazo ou materiais devem ser registradas de forma clara entre as partes, preferencialmente dentro do AurenService."
    ]
  },
  {
    titulo: "6. Pagamentos, parcelamento e comissão",
    paragrafos: [
      "O AurenService poderá oferecer pagamentos por Pix, cartão, carteira ou outros meios integrados. O prestador poderá definir formas aceitas e, quando disponível, condições de parcelamento. Algumas modalidades podem permitir entrada por Pix e saldo por cartão ou outras combinações autorizadas pelo sistema.",
      "Sobre serviços pagos pela plataforma, o AurenService poderá cobrar comissão de 7% do valor transacionado, salvo condição comercial específica, promoção, contrato ou regra distinta informada antes da contratação. Taxas de processadores de pagamento, antecipação, chargeback, parcelamento, tributos ou serviços financeiros de terceiros poderão ser cobradas separadamente quando aplicável e deverão ser informadas conforme a operação.",
      "Quando o cliente parcela um pagamento, o recebimento do prestador poderá depender das regras do processador financeiro, antecipação ou estrutura de liquidação utilizada pelo AurenService."
    ]
  },
  {
    titulo: "7. Retenção, conclusão e liberação do valor",
    paragrafos: [
      "Em operações compatíveis, o valor pago poderá permanecer retido até a conclusão do serviço. O prestador poderá marcar o serviço como concluído e o cliente poderá ser solicitado a confirmar a execução. Quando o cliente marcar diretamente a conclusão, o fluxo poderá seguir para liberação conforme as regras aplicáveis.",
      "Estados como pagamento retido, aguardando confirmação do cliente, solicitação de liberação, processamento, valor liberado ou disputa podem ser utilizados para representar o andamento financeiro. A existência desses estados não elimina os direitos das partes nem as regras do meio de pagamento utilizado."
    ]
  },
  {
    titulo: "8. Cancelamentos, reembolsos e disputas",
    paragrafos: [
      "Pedidos de cancelamento, reembolso, contestação ou disputa poderão ser analisados de acordo com o estágio do serviço, evidências disponíveis, política aplicável, regras do processador de pagamento e legislação de defesa do consumidor quando aplicável.",
      "A plataforma poderá solicitar mensagens, fotos, comprovantes, orçamento, registro de conclusão ou outras informações para análise. Chargebacks e estornos realizados por instituições financeiras também podem afetar a liquidação ao prestador."
    ]
  },
  {
    titulo: "9. Localização, deslocamento e rastreamento",
    paragrafos: [
      "O AurenService pode utilizar endereço, CEP, distância estimada e localização para exibir profissionais, calcular deslocamento ou apoiar a execução do serviço. O prestador poderá informar preço por quilômetro quando essa função estiver disponível.",
      "O rastreamento em tempo real do prestador para o cliente, quando utilizado, somente deve ser disponibilizado no contexto de um serviço aceito e durante o período necessário ao deslocamento ou execução. Antes da aceitação, a plataforma poderá exibir apenas informações aproximadas ou endereço relacionado ao serviço, conforme a configuração aplicável."
    ]
  },
  {
    titulo: "10. Agenda, horários e notificações",
    paragrafos: [
      "Prestadores podem configurar dias e horários diferentes, múltiplas faixas de atendimento e agenda de serviços. O usuário é responsável por manter disponibilidade atualizada e cumprir os compromissos assumidos.",
      "O AurenService poderá enviar notificações sobre mensagens, orçamentos, pagamentos, deslocamento, conclusão, agenda, notas fiscais, atualizações de serviço, segurança e outras informações relevantes."
    ]
  },
  {
    titulo: "11. Avaliações, ranking e reputação",
    paragrafos: [
      "Clientes poderão avaliar serviços e profissionais. O AurenService pode utilizar avaliações, quantidade de serviços concluídos, pontualidade, cancelamentos e outros indicadores legítimos para formar métricas de reputação, estatísticas, destaques e rankings.",
      "A plataforma poderá manter rankings periódicos, inclusive mensais, categorias, destaques e histórico de reconhecimento. Tentativas de manipular avaliações, criar serviços falsos, combinar avaliações ou usar contas relacionadas para influenciar reputação poderão resultar em remoção de conteúdo, perda de pontuação ou medidas sobre a conta."
    ]
  },
  {
    titulo: "12. Auren Pro e conteúdo de prestadores",
    paragrafos: [
      "O Auren Pro é uma área de comunidade profissional destinada a dúvidas técnicas e troca de conhecimento entre prestadores. Usuários podem publicar perguntas, respostas, imagens e interações, e uma resposta poderá ser marcada como solução quando a funcionalidade estiver disponível.",
      "O conteúdo da comunidade é informativo e não substitui manual técnico, norma de segurança, orientação do fabricante, treinamento profissional ou obrigação legal. É proibido usar a comunidade para assédio, fraude, spam, divulgação de dados pessoais de terceiros, conteúdo ilegal ou tentativa de burlar pagamentos e regras da plataforma."
    ]
  },
  {
    titulo: "13. Fotos, portfólio e propriedade intelectual",
    paragrafos: [
      "O prestador pode inserir fotos, textos e outros conteúdos relacionados ao seu trabalho. Ao publicar, declara possuir autorização e direitos suficientes sobre o material, inclusive consentimento para imagens de ambientes ou pessoas quando necessário.",
      "O usuário mantém seus direitos sobre o conteúdo, mas autoriza o AurenService, durante a disponibilização na plataforma, a armazenar, reproduzir, adaptar tecnicamente e exibir o material para funcionamento, divulgação do perfil e prestação das funcionalidades contratadas, dentro dos limites legais e das configurações disponíveis."
    ]
  },
  {
    titulo: "14. Notas fiscais e obrigações tributárias",
    paragrafos: [
      "A plataforma poderá disponibilizar recursos para organizar, emitir, anexar ou consultar notas fiscais e documentos relacionados a serviços ou equipamentos. A responsabilidade por emissão correta, enquadramento tributário, recolhimento de impostos e cumprimento de obrigações fiscais permanece com quem a legislação determinar.",
      "O AurenService não substitui contador, autoridade fiscal ou sistema oficial de emissão quando estes forem exigidos."
    ]
  },
  {
    titulo: "15. Segurança e conduta",
    paragrafos: [
      "Clientes e prestadores devem agir com boa-fé, respeito, segurança e legalidade. Não são permitidos fraude, discriminação ilícita, ameaça, assédio, falsidade documental, engenharia social, tentativa de acesso indevido, exploração de vulnerabilidades, desvio de pagamento quando vedado pela operação, nem uso da plataforma para atividades ilegais.",
      "Sempre que possível, pagamentos e conversas relevantes devem permanecer dentro do AurenService para permitir registro, suporte e análise de eventuais disputas."
    ]
  },
  {
    titulo: "16. Disponibilidade e alterações da plataforma",
    paragrafos: [
      "Recursos do AurenService podem ser modificados, suspensos, testados, substituídos ou disponibilizados gradualmente. Algumas funcionalidades podem depender de região, versão do aplicativo, integração com terceiros, disponibilidade técnica ou requisitos regulatórios.",
      "Atualizações destes Termos poderão ocorrer quando houver novas funções, mudanças legais, operacionais ou comerciais. Quando necessário, será solicitado novo aceite."
    ]
  },
  {
    titulo: "17. Responsabilidades",
    paragrafos: [
      "Cada prestador responde pela execução do serviço que oferece, inclusive técnica, segurança, materiais, garantias obrigatórias, licenças e cumprimento da legislação profissional. Cada cliente responde pela veracidade das informações fornecidas, condições de acesso ao local e obrigações assumidas na contratação.",
      "O AurenService responde pelas obrigações que lhe cabem como operador da plataforma e intermediador, nos limites da legislação aplicável, sem afastar direitos irrenunciáveis do consumidor ou outras responsabilidades previstas em lei."
    ]
  },
  {
    titulo: "18. Encerramento de conta",
    paragrafos: [
      "O usuário poderá solicitar encerramento de sua conta, observadas obrigações pendentes, serviços em andamento, retenções legais, prevenção à fraude, registros financeiros, fiscais e demais hipóteses em que a conservação de dados seja permitida ou exigida.",
      "AurenService poderá suspender ou encerrar contas por violação grave ou reiterada das regras, fraude, risco de segurança, ordem legal ou necessidade de proteção da plataforma e de seus usuários."
    ]
  },
  {
    titulo: "19. Lei aplicável e atendimento",
    paragrafos: [
      "Estes Termos devem ser interpretados de acordo com a legislação aplicável ao usuário e à operação do AurenService, incluindo normas de proteção de dados e defesa do consumidor quando incidentes. Canais oficiais de suporte poderão ser disponibilizados no aplicativo para dúvidas, reclamações, solicitações e exercício de direitos."
    ]
  }
];

const CLIENT_PRIVACIDADE_SECOES: ClientSecaoLegal[] = [
  {
    titulo: "1. Dados coletados",
    paragrafos: [
      "O AurenService pode tratar dados de identificação e cadastro, como nome, data de nascimento, CPF ou CNPJ, razão social, nome fantasia, telefone, e-mail, profissão, serviços oferecidos, foto de perfil, endereço, CEP, cidade, estado, área de atendimento, disponibilidade e preferências.",
      "Também podem ser tratados dados gerados pelo uso da plataforma, como pesquisas, favoritos, histórico de serviços, mensagens, orçamentos, pagamentos, avaliações, respostas no Auren Pro, notificações, agenda, registros de conclusão, disputas, notas fiscais, dados técnicos do dispositivo e registros de segurança."
    ]
  },
  {
    titulo: "2. Finalidades",
    paragrafos: [
      "Os dados podem ser utilizados para criar e administrar contas, conectar clientes e prestadores, exibir resultados relevantes, calcular distâncias, processar solicitações e pagamentos, operar chat, agenda, rastreamento, conclusão, reputação, ranking, suporte, prevenção a fraude, segurança, emissão ou organização de documentos e melhoria do produto.",
      "Quando permitido, dados também podem ser usados para personalizar experiência, enviar comunicações de serviço, medir desempenho, desenvolver novas funcionalidades e cumprir obrigações legais, regulatórias, fiscais e contratuais."
    ]
  },
  {
    titulo: "3. CEP e endereço",
    paragrafos: [
      "Ao informar um CEP, o aplicativo pode consultar serviço externo de endereçamento para preencher automaticamente logradouro, bairro, cidade e UF. O número do imóvel e eventuais complementos continuam sendo informados pelo usuário.",
      "A consulta automática pode depender de serviços de terceiros, como bases públicas de CEP, e poderá falhar ou retornar dados incompletos. O usuário deve conferir e corrigir o endereço antes de concluir o cadastro ou contratar um serviço."
    ]
  },
  {
    titulo: "4. Localização e rastreamento",
    paragrafos: [
      "Quando autorizado, o AurenService pode tratar localização aproximada ou precisa para busca de profissionais, cálculo de distância, deslocamento e acompanhamento de um serviço. O rastreamento do prestador deve ser limitado ao contexto de um serviço aceito e ao período necessário para a funcionalidade.",
      "O usuário pode retirar permissões de localização no dispositivo, mas algumas funções podem deixar de operar corretamente."
    ]
  },
  {
    titulo: "5. Dados financeiros",
    paragrafos: [
      "Pagamentos podem ser processados por instituições financeiras, adquirentes, subadquirentes, gateways ou outros parceiros. O AurenService pode receber identificadores da transação, status, valores, parcelas, estornos e dados necessários à conciliação, sem necessariamente armazenar dados completos de cartão quando o processamento é feito por parceiro especializado.",
      "Informações podem ser conservadas pelo período necessário para liquidação, prevenção à fraude, chargebacks, contabilidade, tributos, auditoria e cumprimento de obrigações legais."
    ]
  },
  {
    titulo: "6. Compartilhamento de dados",
    paragrafos: [
      "Dados podem ser compartilhados entre cliente e prestador na medida necessária à contratação, como nome, informações do serviço, endereço do atendimento, mensagens, orçamento, agenda e dados pertinentes ao deslocamento.",
      "Também podem ser compartilhados com fornecedores de hospedagem, autenticação, pagamentos, mapas, notificações, análise, suporte, armazenamento, emissão fiscal, prevenção a fraude e outros operadores necessários ao funcionamento da plataforma, sempre conforme finalidade legítima e medidas de segurança adequadas."
    ]
  },
  {
    titulo: "7. Conteúdo e comunidade",
    paragrafos: [
      "Mensagens, fotos, avaliações, dúvidas e respostas publicadas podem ser armazenadas para entregar as funcionalidades, moderar abusos, solucionar disputas e melhorar a segurança. Conteúdo do Auren Pro pode ser visível a outros prestadores conforme as regras da comunidade.",
      "Não publique documentos, senhas, dados bancários, informações médicas ou outros dados sensíveis desnecessários em chats ou áreas públicas."
    ]
  },
  {
    titulo: "8. Bases legais e LGPD",
    paragrafos: [
      "O tratamento de dados poderá ocorrer com base na execução de contrato e procedimentos preliminares, cumprimento de obrigação legal ou regulatória, exercício regular de direitos, legítimo interesse quando aplicável, proteção ao crédito quando pertinente e consentimento nas hipóteses em que ele for necessário, conforme a Lei Geral de Proteção de Dados Pessoais (LGPD)."
    ]
  },
  {
    titulo: "9. Conservação e exclusão",
    paragrafos: [
      "Dados são mantidos pelo período necessário às finalidades informadas e pelos prazos legais, regulatórios, fiscais, de prevenção a fraude, auditoria, exercício de direitos e resolução de disputas. Após o término, dados podem ser eliminados, anonimizados ou mantidos quando houver base legal para conservação."
    ]
  },
  {
    titulo: "10. Segurança",
    paragrafos: [
      "O AurenService deve adotar medidas técnicas e administrativas razoáveis para proteger dados contra acesso não autorizado, destruição, perda, alteração, comunicação ou tratamento inadequado. Nenhum sistema é totalmente imune a incidentes, razão pela qual usuários também devem proteger senha, dispositivo e canais de acesso."
    ]
  },
  {
    titulo: "11. Direitos do titular",
    paragrafos: [
      "Nos termos da LGPD e da legislação aplicável, o titular pode solicitar confirmação de tratamento, acesso, correção, anonimização, bloqueio ou eliminação quando cabível, portabilidade quando regulamentada, informação sobre compartilhamentos, revisão de decisões automatizadas quando aplicável e revogação de consentimento, sem prejuízo de hipóteses legais de conservação."
    ]
  },
  {
    titulo: "12. Transferências e operação internacional",
    paragrafos: [
      "Caso o AurenService passe a operar em outros países ou utilize fornecedores com infraestrutura internacional, dados poderão ser processados fora do Brasil mediante mecanismos e salvaguardas exigidos pela legislação aplicável."
    ]
  },
  {
    titulo: "13. Crianças e adolescentes",
    paragrafos: [
      "O uso da plataforma por menores deve observar a capacidade civil, as regras da funcionalidade e a legislação aplicável. Quando necessário, poderá ser exigida autorização ou participação de responsável legal."
    ]
  },
  {
    titulo: "14. Atualizações desta Política",
    paragrafos: [
      "A Política de Privacidade pode ser atualizada para refletir alterações do produto, novas integrações, exigências legais ou mudanças operacionais. Alterações relevantes serão comunicadas pelos meios adequados e, quando necessário, novo consentimento ou aceite será solicitado."
    ]
  }
];


function CadastroClienteScreen({
  onBack,
  onComplete,
  initialData,
}: {
  onBack: () => void;
  onComplete: (profile: ClientProfile) => void;
  initialData?: Partial<ClientProfile>;
}) {
  const totalSteps = 4;
  const [step, setStep] = useState(1);

  const [name, setName] = useState(initialData?.name ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [birthDate, setBirthDate] = useState(initialData?.birthDate ?? "");
  const [cep, setCep] = useState(initialData?.cep ?? "");
  const [street, setStreet] = useState(initialData?.street ?? "");
  const [number, setNumber] = useState(initialData?.number ?? "");
  const [neighborhood, setNeighborhood] = useState(initialData?.neighborhood ?? "");
  const [complement, setComplement] = useState(initialData?.complement ?? "");
  const [city, setCity] = useState(initialData?.city ?? "");
  const [state, setState] = useState(initialData?.state ?? "SC");
  const [notifications, setNotifications] = useState(
    initialData?.notifications ?? true
  );
  const [acceptedTerms, setAcceptedTerms] = useState(
    initialData?.acceptedTerms ?? false
  );
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(
    initialData?.acceptedPrivacy ?? false
  );
  const [legalAcceptedAt, setLegalAcceptedAt] = useState(
    initialData?.legalAcceptedAt ?? ""
  );
  const [documentoLegalAberto, setDocumentoLegalAberto] = useState<
    "termos" | "privacidade" | null
  >(null);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [statusCep, setStatusCep] = useState<"" | "ok" | "erro">("");
  const [error, setError] = useState("");

  const estados = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
    "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
    "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
  ];

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const formatCep = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  };

  const emailValido = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const idadeValida = () => {
    if (!birthDate) return false;
    const nascimento = new Date(`${birthDate}T12:00:00`);
    if (Number.isNaN(nascimento.getTime())) return false;

    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade -= 1;
    }
    return idade >= 16 && idade <= 120;
  };

  const buscarEnderecoPorCep = async (cepInformado: string) => {
    const cepLimpo = cepInformado.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
      setStatusCep("");
      return;
    }

    setBuscandoCep(true);
    setStatusCep("");
    setError("");

    try {
      const resposta = await fetch(
        `https://viacep.com.br/ws/${cepLimpo}/json/`
      );

      if (!resposta.ok) {
        throw new Error("Falha ao consultar CEP.");
      }

      const endereco: {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
        complemento?: string;
      } = await resposta.json();

      if (endereco.erro) {
        setStatusCep("erro");
        setError("CEP não encontrado. Confira os números digitados.");
        return;
      }

      setStreet(endereco.logradouro ?? "");
      setNeighborhood(endereco.bairro ?? "");
      setCity(endereco.localidade ?? "");
      setState(endereco.uf ?? "");
      if (!complement && endereco.complemento) {
        setComplement(endereco.complemento);
      }
      setStatusCep("ok");
    } catch (cepError) {
      console.error("Erro ao buscar CEP:", cepError);
      setStatusCep("erro");
      setError(
        "Não foi possível buscar o endereço agora. Você ainda pode preencher manualmente."
      );
    } finally {
      setBuscandoCep(false);
    }
  };

  const validarEtapa = () => {
    setError("");

    if (step === 1) {
      if (name.trim().length < 3) {
        setError("Informe seu nome completo.");
        return false;
      }
      if (!idadeValida()) {
        setError("Informe uma data de nascimento válida. É necessário ter pelo menos 16 anos.");
        return false;
      }
    }

    if (step === 2) {
      if (!emailValido(email)) {
        setError("Informe um e-mail válido.");
        return false;
      }
      if (phone.replace(/\D/g, "").length < 10) {
        setError("Informe um telefone válido com DDD.");
        return false;
      }
    }

    if (step === 3) {
      if (cep.replace(/\D/g, "").length !== 8) {
        setError("Informe um CEP válido com 8 números.");
        return false;
      }
      if (!street.trim()) {
        setError("Informe a rua do seu endereço.");
        return false;
      }
      if (!number.trim()) {
        setError("Informe o número do endereço.");
        return false;
      }
      if (!neighborhood.trim()) {
        setError("Informe o bairro.");
        return false;
      }
      if (city.trim().length < 2 || !state) {
        setError("Informe sua cidade e estado.");
        return false;
      }
    }

    if (step === 4 && (!acceptedTerms || !acceptedPrivacy)) {
      setError("Você precisa aceitar os Termos de Uso e a Política de Privacidade.");
      return false;
    }

    return true;
  };

  const alternarAceiteLegal = () => {
    const novoValor = !(acceptedTerms && acceptedPrivacy);
    setAcceptedTerms(novoValor);
    setAcceptedPrivacy(novoValor);
    setLegalAcceptedAt(novoValor ? new Date().toISOString() : "");
    setError("");
  };

  const avancar = () => {
    if (!validarEtapa()) return;

    if (step < totalSteps) {
      setStep((prev) => prev + 1);
      return;
    }

    const aceiteEm = legalAcceptedAt || new Date().toISOString();

    onComplete({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      birthDate,
      cep: cep.replace(/\D/g, ""),
      street: street.trim(),
      number: number.trim(),
      neighborhood: neighborhood.trim(),
      complement: complement.trim(),
      city: city.trim(),
      state,
      notifications,
      acceptedTerms: true,
      acceptedPrivacy: true,
      termsVersion: CLIENT_VERSAO_TERMOS,
      privacyVersion: CLIENT_VERSAO_PRIVACIDADE,
      legalAcceptedAt: aceiteEm,
      createdAt: initialData?.createdAt ?? new Date().toISOString(),
    });
  };

  return (
    <div className="absolute inset-0 overflow-y-auto bg-background">
      <div className="mx-auto min-h-full w-full max-w-md px-5 pb-10 pt-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (step > 1) {
                setError("");
                setStep((prev) => prev - 1);
              } else {
                onBack();
              }
            }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted active:scale-95 transition"
            aria-label="Voltar"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-extrabold text-primary">
            Etapa {step} de {totalSteps}
          </div>
        </div>

        <div className="mt-7">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg">
            <User size={25} />
          </div>

          <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
            Cadastro de cliente
          </p>

          <h1 className="mt-1 text-2xl font-extrabold text-foreground">
            {step === 1 && "Vamos começar pelo básico"}
            {step === 2 && "Como podemos falar com você?"}
            {step === 3 && "Seu endereço"}
            {step === 4 && "Finalizar cadastro"}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {step === 1 && "Precisamos de alguns dados para criar seu perfil no AurenService."}
            {step === 2 && "Esses dados serão usados para sua conta e para os serviços contratados."}
            {step === 3 && "Digite o CEP e o AurenService preencherá o endereço automaticamente."}
            {step === 4 && "Confira seus dados, escolha suas preferências e leia os documentos antes de entrar."}
          </p>
        </div>

        <div className="mt-6 flex gap-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className={`h-1.5 flex-1 rounded-full ${item <= step ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>

        <div className="mt-7 space-y-4">
          {step === 1 && (
            <>
              <div>
                <label htmlFor="client-name" className="mb-1.5 block text-xs font-bold text-foreground">
                  Nome completo
                </label>
                <input
                  id="client-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="client-birth" className="mb-1.5 block text-xs font-bold text-foreground">
                  Data de nascimento
                </label>
                <input
                  id="client-birth"
                  type="date"
                  value={birthDate}
                  onChange={(event) => setBirthDate(event.target.value)}
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  É necessário ter pelo menos 16 anos para criar a conta.
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label htmlFor="client-email" className="mb-1.5 block text-xs font-bold text-foreground">
                  E-mail
                </label>
                <input
                  id="client-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="voce@email.com"
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="client-phone" className="mb-1.5 block text-xs font-bold text-foreground">
                  Celular / WhatsApp
                </label>
                <input
                  id="client-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(formatPhone(event.target.value))}
                  placeholder="(48) 99999-9999"
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label htmlFor="client-cep" className="mb-1.5 block text-xs font-bold text-foreground">
                  CEP
                </label>
                <div className="relative">
                  <input
                    id="client-cep"
                    value={formatCep(cep)}
                    onChange={(event) => {
                      const novoCep = event.target.value.replace(/\D/g, "").slice(0, 8);
                      setCep(novoCep);
                      setStatusCep("");
                      setError("");

                      if (novoCep.length === 8) {
                        void buscarEnderecoPorCep(novoCep);
                      }
                    }}
                    placeholder="00000-000"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={9}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 pr-28 text-sm outline-none focus:border-primary"
                  />
                  {buscandoCep && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-primary">
                      Buscando...
                    </span>
                  )}
                </div>

                {statusCep === "ok" && !buscandoCep && (
                  <p className="mt-1.5 text-[10px] font-semibold text-emerald-600">
                    Endereço preenchido automaticamente.
                  </p>
                )}
                {statusCep === "erro" && !buscandoCep && (
                  <p className="mt-1.5 text-[10px] font-semibold text-red-600">
                    Não foi possível preencher automaticamente. Você pode digitar manualmente.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="client-street" className="mb-1.5 block text-xs font-bold text-foreground">
                  Rua
                </label>
                <input
                  id="client-street"
                  value={street}
                  onChange={(event) => setStreet(event.target.value)}
                  placeholder="Rua"
                  autoComplete="address-line1"
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-3">
                <div>
                  <label htmlFor="client-number" className="mb-1.5 block text-xs font-bold text-foreground">
                    Número
                  </label>
                  <input
                    id="client-number"
                    value={number}
                    onChange={(event) => setNumber(event.target.value.slice(0, 12))}
                    placeholder="Nº"
                    inputMode="numeric"
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label htmlFor="client-neighborhood" className="mb-1.5 block text-xs font-bold text-foreground">
                    Bairro
                  </label>
                  <input
                    id="client-neighborhood"
                    value={neighborhood}
                    onChange={(event) => setNeighborhood(event.target.value)}
                    placeholder="Bairro"
                    autoComplete="address-level3"
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="client-complement" className="mb-1.5 block text-xs font-bold text-foreground">
                  Complemento <span className="font-normal text-muted-foreground">(opcional)</span>
                </label>
                <input
                  id="client-complement"
                  value={complement}
                  onChange={(event) => setComplement(event.target.value)}
                  placeholder="Apartamento, bloco, referência..."
                  autoComplete="address-line2"
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-[1fr_92px] gap-3">
                <div>
                  <label htmlFor="client-city" className="mb-1.5 block text-xs font-bold text-foreground">
                    Cidade
                  </label>
                  <input
                    id="client-city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Sua cidade"
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label htmlFor="client-state" className="mb-1.5 block text-xs font-bold text-foreground">
                    UF
                  </label>
                  <select
                    id="client-state"
                    value={state}
                    onChange={(event) => setState(event.target.value)}
                    className="w-full rounded-2xl border border-border bg-card px-3 py-3.5 text-sm outline-none focus:border-primary"
                  >
                    {estados.map((uf) => (
                      <option key={uf} value={uf}>{uf}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="rounded-3xl border border-border bg-card p-4">
                <p className="text-xs font-extrabold text-foreground">Resumo da conta</p>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Nome</span>
                    <span className="max-w-[65%] text-right font-bold text-foreground">{name}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">E-mail</span>
                    <span className="max-w-[65%] truncate text-right font-bold text-foreground">{email}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Telefone</span>
                    <span className="font-bold text-foreground">{phone}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Endereço</span>
                    <span className="max-w-[65%] text-right font-bold text-foreground">
                      {street}, {number} • {city}/{state}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNotifications((prev) => !prev)}
                className="flex w-full items-center gap-3 rounded-3xl border border-border bg-card p-4 text-left"
                aria-pressed={notifications}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${notifications ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                  <Bell size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">Receber notificações</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Orçamentos, mensagens, pagamentos e atualizações dos seus serviços.
                  </p>
                </div>
                <div className={`h-6 w-11 rounded-full p-1 transition ${notifications ? "bg-primary" : "bg-muted"}`}>
                  <div className={`h-4 w-4 rounded-full bg-white transition-transform ${notifications ? "translate-x-5" : "translate-x-0"}`} />
                </div>
              </button>

              <div className="rounded-[26px] border border-border bg-card p-5 shadow-sm">
                <button
                  type="button"
                  onClick={alternarAceiteLegal}
                  aria-pressed={acceptedTerms && acceptedPrivacy}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-base font-black transition ${
                      acceptedTerms && acceptedPrivacy
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-transparent"
                    }`}
                  >
                    ✓
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-extrabold leading-snug text-foreground">
                      Aceito os Termos de Uso e a Política de Privacidade
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
                      Seus dados serão usados para operar sua conta, contratações, pagamentos, segurança e demais funcionalidades do AurenService.
                    </span>
                  </span>
                </button>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDocumentoLegalAberto("termos")}
                    className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/10"
                  >
                    Ler Termos de Uso
                  </button>

                  <button
                    type="button"
                    onClick={() => setDocumentoLegalAberto("privacidade")}
                    className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/10"
                  >
                    Ler Política de Privacidade
                  </button>
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                  Versão dos Termos: {CLIENT_VERSAO_TERMOS} • Política: {CLIENT_VERSAO_PRIVACIDADE}
                </p>
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={avancar}
          disabled={
            step === totalSteps && (!acceptedTerms || !acceptedPrivacy)
          }
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-extrabold text-primary-foreground shadow-lg transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {step < totalSteps ? "Continuar" : "Criar minha conta"}
          <ArrowRight size={17} />
        </button>

        {step === 3 && (
          <p className="mt-4 text-center text-[10px] leading-relaxed text-muted-foreground">
            O número do imóvel não vem pelo CEP e deve ser informado manualmente.
          </p>
        )}
      </div>

      {documentoLegalAberto && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[30px] bg-white shadow-2xl sm:rounded-[30px]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-700">
                  AurenService
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-slate-950">
                  {documentoLegalAberto === "termos"
                    ? "Termos de Uso"
                    : "Política de Privacidade"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Versão {documentoLegalAberto === "termos" ? CLIENT_VERSAO_TERMOS : CLIENT_VERSAO_PRIVACIDADE}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDocumentoLegalAberto(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl font-bold text-slate-600"
                aria-label="Fechar documento"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="rounded-2xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-900">
                {documentoLegalAberto === "termos"
                  ? "Leia com atenção. Estes Termos regulam o uso do AurenService por clientes e prestadores e descrevem as principais funcionalidades, responsabilidades e regras da plataforma."
                  : "Esta Política explica quais dados podem ser tratados pelo AurenService, por que eles são usados, com quem podem ser compartilhados e quais direitos o titular possui."}
              </div>

              <div className="mt-5 space-y-6">
                {(documentoLegalAberto === "termos"
                  ? CLIENT_TERMOS_USO_SECOES
                  : CLIENT_PRIVACIDADE_SECOES
                ).map((secao) => (
                  <section key={secao.titulo}>
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {secao.titulo}
                    </h4>
                    <div className="mt-2 space-y-2">
                      {secao.paragrafos.map((paragrafo, indice) => (
                        <p
                          key={`${secao.titulo}-${indice}`}
                          className="text-sm leading-6 text-slate-600"
                        >
                          {paragrafo}
                        </p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                Este texto é uma minuta funcional do produto e deve ser revisado por profissional jurídico antes da publicação comercial definitiva, especialmente após a escolha do processador de pagamentos, política de cancelamento e países de operação.
              </div>
            </div>

            <div className="border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={() => setDocumentoLegalAberto(null)}
                className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-extrabold text-white"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Cliente screens ────────────────────────────────────────────────────────── 
function ClientHomeScreen({

  onNav,

  onCategory,

  selectedCategory,

  clientName,

  unreadNotifications,

}: {

  onNav: (s: Screen) => void;

  onCategory: (c: string) => void;

  selectedCategory: string;

  clientName: string;

  unreadNotifications: number;

}) {

  const [activeSituation, setActiveSituation] =

    useState<string | null>(null);

  const [heroIndex, setHeroIndex] = useState(0);



  /* =========================================================

     CATEGORIAS POPULARES

  ========================================================= */



  const categoriasPopulares = CATEGORIES.slice(0, 6);

  /* =========================================================
     CARROSSEL DE PROBLEMAS
  ========================================================= */

  const problemasDestaque = [
    {
      id: "ar-condicionado",
      emoji: "❄️",
      eyebrow: "CONFORTO",
      title: "Seu ar-condicionado não está gelando?",
      description: "Encontre um profissional para verificar e resolver o problema.",
      cta: "Resolver agora",
    },
    {
      id: "vazamento",
      emoji: "🚿",
      eyebrow: "CASA",
      title: "Tem vazamento ou torneira pingando?",
      description: "Ache um profissional para cuidar disso sem complicação.",
      cta: "Encontrar profissional",
    },
    {
      id: "eletrica",
      emoji: "⚡",
      eyebrow: "ELÉTRICA",
      title: "Luz piscando ou tomada com problema?",
      description: "Encontre um eletricista para avaliar o que está acontecendo.",
      cta: "Resolver agora",
    },
    {
      id: "moveis",
      emoji: "🪑",
      eyebrow: "MONTAGEM",
      title: "Tem móvel esperando para ser montado?",
      description: "Encontre alguém para montar, instalar ou ajustar para você.",
      cta: "Encontrar montador",
    },
    {
      id: "limpeza",
      emoji: "🧹",
      eyebrow: "LIMPEZA",
      title: "A casa está precisando daquela limpeza?",
      description: "Procure profissionais para limpeza residencial ou pós-obra.",
      cta: "Ver profissionais",
    },
    {
      id: "pintura",
      emoji: "🎨",
      eyebrow: "RENOVAÇÃO",
      title: "Pensando em pintar ou renovar um ambiente?",
      description: "Encontre profissionais para tirar essa ideia do papel.",
      cta: "Começar agora",
    },
    {
      id: "automotivo",
      emoji: "🚗",
      eyebrow: "AUTOMOTIVO",
      title: "Seu carro está pedindo uma revisão?",
      description: "Busque profissionais para manutenção e serviços automotivos.",
      cta: "Buscar profissional",
    },
    {
      id: "computador",
      emoji: "💻",
      eyebrow: "TECNOLOGIA",
      title: "Computador lento ou com algum defeito?",
      description: "Encontre suporte técnico para diagnosticar e resolver.",
      cta: "Resolver problema",
    },
    {
      id: "seguranca",
      emoji: "🔒",
      eyebrow: "SEGURANÇA",
      title: "Portão, fechadura ou câmera com problema?",
      description: "Encontre profissionais para instalação ou manutenção.",
      cta: "Encontrar profissional",
    },
    {
      id: "reparos",
      emoji: "🔧",
      eyebrow: "REPAROS",
      title: "Tem algum conserto que você está adiando?",
      description: "O AurenService ajuda você a encontrar quem pode resolver.",
      cta: "Resolver agora",
    },
  ];

  const heroAtual = problemasDestaque[heroIndex];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHeroIndex((atual) => (atual + 1) % problemasDestaque.length);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [heroIndex, problemasDestaque.length]);



  /* ========================================================= 

     SITUAÇÕES 

  ========================================================= */ 



  const situacoes = [
    {
      id: "conserto",
      title: "Algo quebrou",
      description: "Preciso consertar",
      searchFilter: "__situacao:conserto",
      icon: Wrench,
    },
    {
      id: "instalacao",
      title: "Quero instalar",
      description: "Instalação ou montagem",
      searchFilter: "__situacao:instalacao",
      icon: PlusSquare,
    },
    {
      id: "reforma",
      title: "Quero reformar",
      description: "Melhorias e reformas",
      searchFilter: "__situacao:reforma",
      icon: Home,
    },
    {
      id: "limpeza",
      title: "Quero limpar",
      description: "Limpeza e organização",
      searchFilter: "__situacao:limpeza",
      icon: CheckCircle,
    },
  ];



  return ( 

    <div 

      className="absolute inset-0 overflow-y-auto bg-background" 

      style={{ 

        paddingBottom: "100px", 

        scrollbarWidth: "none", 

      }} 

    > 

      {/* ===================================================== 

          HEADER 

      ===================================================== */} 



      <div className="px-5 pt-14 pb-5"> 

        <div className="flex items-center justify-between"> 

          <div> 

            <p className="text-xs font-semibold text-muted-foreground"> 

              Seja bem-vindo 👋 

            </p> 



            <h1 

              className="mt-1 text-[25px] leading-tight font-extrabold text-foreground" 

              style={{ 

                fontFamily: 

                  "'Plus Jakarta Sans', sans-serif", 

              }} 

            > 

              Olá, {clientName.split(" ")[0] || "Cliente"} 

            </h1> 

          </div> 



          <button 

            type="button"

            onClick={() => onNav("clientNotifications")}

            aria-label="Notificações" 

            className="relative w-11 h-11 rounded-2xl bg-card border border-border flex items-center justify-center shadow-sm active:scale-95 transition-all" 

          > 

            <Bell 

              size={19} 

              className="text-foreground" 

            /> 



            {unreadNotifications > 0 && (

              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 border-2 border-card text-[9px] font-black text-white flex items-center justify-center">

                {unreadNotifications > 9 ? "9+" : unreadNotifications}

              </span>

            )} 

          </button> 

        </div> 

      </div> 



      {/* ===================================================== 

          CONTEÚDO 

      ===================================================== */} 



      <div className="px-5"> 



        {/* ===================================================
            CARROSSEL PRINCIPAL
        =================================================== */}

        <div
          className="relative"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={heroAtual.id}
              type="button"
              onClick={() => onNav("search")}
              initial={{ opacity: 0, x: 36, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -36, scale: 0.985 }}
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="relative min-h-[220px] w-full overflow-hidden rounded-[30px] text-left shadow-lg active:scale-[0.985]"
              style={{
                background:
                  "linear-gradient(135deg, #0F2A6B 0%, #2563EB 58%, #38BDF8 100%)",
              }}
            >
              {/* Decorações animadas */}
              <motion.div
                className="absolute -right-12 -top-16 h-40 w-40 rounded-full bg-white/10"
                animate={{ y: [0, 8, 0], x: [0, -5, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              />

              <motion.div
                className="absolute -right-6 bottom-[-45px] h-32 w-32 rounded-full bg-cyan-300/10"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="relative z-10 flex min-h-[220px] flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/15 text-[25px] shadow-sm">
                    {heroAtual.emoji}
                  </div>

                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-black tracking-[0.16em] text-blue-50">
                    {String(heroIndex + 1).padStart(2, "0")} /{" "}
                    {String(problemasDestaque.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-100">
                    {heroAtual.eyebrow}
                  </p>

                  <h2 className="mt-1 max-w-[310px] text-[21px] font-extrabold leading-tight text-white">
                    {heroAtual.title}
                  </h2>

                  <p className="mt-2 max-w-[300px] text-xs leading-relaxed text-blue-100/90">
                    {heroAtual.description}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm">
                    <span className="text-xs font-extrabold text-blue-700">
                      {heroAtual.cta}
                    </span>

                    <ArrowRight size={14} className="text-blue-700" />
                  </div>
                </div>
              </div>
            </motion.button>
          </AnimatePresence>

          {/* Indicadores do carrossel */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {problemasDestaque.map((problema, index) => {
              const ativo = index === heroIndex;

              return (
                <button
                  key={problema.id}
                  type="button"
                  onClick={() => setHeroIndex(index)}
                  aria-label={`Mostrar destaque ${index + 1}`}
                  aria-current={ativo ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all ${
                    ativo
                      ? "w-6 bg-blue-600"
                      : "w-1.5 bg-slate-300"
                  }`}
                />
              );
            })}
          </div>
        </div>



        {/* =================================================== 

            SITUAÇÕES 

        =================================================== */} 



        <div className="mt-7"> 

          <div className="mb-3"> 

            <h2 

              className="text-sm font-extrabold text-foreground" 

              style={{ 

                fontFamily: 

                  "'Plus Jakarta Sans', sans-serif", 

              }} 

            > 

              Como podemos ajudar? 

            </h2> 



            <p className="text-[11px] text-muted-foreground mt-0.5"> 

              Escolha o que mais combina com você 

            </p> 

          </div> 



          <div className="grid grid-cols-2 gap-3"> 

            {situacoes.map((situacao) => {
              const Icon = situacao.icon;
              const ativo = activeSituation === situacao.id;



              return ( 

                <button 

                  key={situacao.id} 

                  type="button" 

                  onClick={() => { 

                    setActiveSituation( 

                      ativo 

                        ? null 

                        : situacao.id, 

                    ); 



                    onCategory(situacao.searchFilter);
                    onNav("search");

                  }} 

                  className={`relative overflow-hidden rounded-[24px] p-4 text-left border transition-all active:scale-[0.97] ${ 

                    ativo 

                      ? "border-blue-500 bg-blue-50 shadow-sm" 

                      : "border-border bg-card" 

                  }`} 

                > 

                  <div 

                    className={`w-10 h-10 rounded-2xl flex items-center justify-center ${ 

                      ativo 

                        ? "bg-blue-600" 

                        : "bg-blue-50" 

                    }`} 

                  > 

                    <Icon
                      size={19}
                      className={ativo ? "text-white" : "text-blue-600"}
                    />

                  </div> 



                  <p className="mt-3 text-xs font-extrabold text-foreground"> 

                    {situacao.title} 

                  </p> 



                  <p className="mt-0.5 text-[10px] text-muted-foreground leading-tight"> 

                    {situacao.description} 

                  </p> 



                  <ArrowRight 

                    size={13} 

                    className="absolute top-4 right-4 text-muted-foreground/50" 

                  /> 

                </button> 

              ); 

            })} 

          </div> 

        </div> 



        {/* =================================================== 

            SERVIÇOS POPULARES 

        =================================================== */} 



        <div className="mt-7"> 

          <div className="flex items-center justify-between mb-3"> 

            <h2 

              className="text-sm font-extrabold text-foreground" 

              style={{ 

                fontFamily: 

                  "'Plus Jakarta Sans', sans-serif", 

              }} 

            > 

              Serviços populares 

            </h2> 



            <button 

              type="button" 

              onClick={() => onNav("categories")} 

              className="text-[11px] font-bold text-primary flex items-center gap-1" 

            > 

              Ver todos 

              <ChevronRight size={12} /> 

            </button> 

          </div> 



          <div 

            className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1" 

            style={{ 

              scrollbarWidth: "none", 

            }} 

          > 

            {categoriasPopulares.map((cat) => { 

              const Icon = cat.icon; 



              const ativo = 

                selectedCategory === cat.label; 



              return ( 

                <button 

                  key={cat.id} 

                  type="button" 

                  onClick={() => 

                    onCategory( 

                      ativo ? "" : cat.label, 

                    ) 

                  } 

                  className={`flex-shrink-0 rounded-2xl px-3.5 py-3 flex items-center gap-2 border transition-all active:scale-95 ${ 

                    ativo 

                      ? "bg-blue-600 border-blue-600" 

                      : "bg-card border-border" 

                  }`} 

                > 

                  <div 

                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${ 

                      ativo 

                        ? "bg-white/15" 

                        : "bg-blue-50" 

                    }`} 

                  > 

                    <Icon 

                      size={15} 

                      style={{ 

                        color: ativo 

                          ? "#FFFFFF" 

                          : cat.color, 

                      }} 

                    /> 

                  </div> 



                  <span 

                    className={`text-[10px] font-bold whitespace-nowrap ${ 

                      ativo 

                        ? "text-white" 

                        : "text-foreground" 

                    }`} 

                  > 

                    {cat.label} 

                  </span> 

                </button> 

              ); 

            })} 

          </div> 

        </div> 



        {/* =================================================== 

            SERVIÇO EM ANDAMENTO

        =================================================== */} 



        <div className="mt-7 pb-5"> 

          <div className="flex items-center justify-between mb-3"> 

            <div> 

              <h2 

                className="text-sm font-extrabold text-foreground" 

                style={{ 

                  fontFamily: 

                    "'Plus Jakarta Sans', sans-serif", 

                }} 

              > 

                Seu serviço 

              </h2> 



              <p className="text-[11px] text-muted-foreground mt-0.5"> 

                Acompanhe o que está acontecendo 

              </p> 

            </div> 

          </div> 



          <div className="relative overflow-hidden rounded-[28px] border border-blue-100 bg-card shadow-sm"> 

            {/* Fundo decorativo */} 



            <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-blue-50" /> 



            <div className="absolute -left-8 -bottom-12 w-28 h-28 rounded-full bg-cyan-50" /> 



            <div className="relative z-10 p-4"> 



              {/* STATUS */} 



              <div className="flex items-center justify-between"> 

                <div className="flex items-center gap-2"> 

                  <span className="relative flex h-2.5 w-2.5"> 

                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" /> 



                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /> 

                  </span> 



                  <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-emerald-600"> 

                    Serviço em andamento 

                  </span> 

                </div> 



                <span className="text-[10px] font-bold text-muted-foreground"> 

                  Hoje 

                </span> 

              </div> 



              {/* INFORMAÇÕES */} 



              <div className="flex items-center gap-3 mt-4"> 

                <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-blue-100 flex-shrink-0"> 

                  <img 

                    src={PROFESSIONALS[0]?.photo} 

                    alt="Profissional" 

                    className="w-full h-full object-cover" 

                  /> 



                  <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" /> 

                </div> 



                <div className="flex-1 min-w-0"> 

                  <p className="text-sm font-extrabold text-foreground truncate"> 

                    Instalação de serviço 

                  </p> 



                  <p className="text-[11px] text-muted-foreground mt-0.5 truncate"> 

                    {PROFESSIONALS[0]?.name ?? "Profissional"} 

                  </p> 



                  <div className="flex items-center gap-1.5 mt-1.5"> 

                    <Star 

                      size={10} 

                      className="fill-yellow-400 text-yellow-400" 

                    /> 



                    <span className="text-[10px] font-bold"> 

                      {PROFESSIONALS[0]?.rating ?? "5.0"} 

                    </span> 



                    <span className="text-[10px] text-muted-foreground"> 

                      • Profissional a caminho 

                    </span> 

                  </div> 

                </div> 

              </div> 



              {/* LINHA DE PROGRESSO */} 



              <div className="mt-5"> 

                <div className="flex items-center justify-between"> 

                  <span className="text-[10px] font-bold text-blue-600"> 

                    Profissional a caminho 

                  </span> 



                  <span className="text-[10px] font-bold text-muted-foreground"> 

                    2 de 3 

                  </span> 

                </div> 



                <div className="mt-2 h-1.5 w-full rounded-full bg-blue-100 overflow-hidden"> 

                  <div 

                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" 

                    style={{ 

                      width: "66%", 

                    }} 

                  /> 

                </div> 

              </div> 



              {/* BOTÃO */} 



              <button 

                type="button" 

                onClick={() => onNav("clientTracking")}

                className="mt-4 w-full rounded-2xl bg-blue-50 py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-all" 

              > 

                <span className="text-xs font-extrabold text-blue-700"> 

                  Acompanhar serviço 

                </span> 



                <ArrowRight 

                  size={14} 

                  className="text-blue-700" 

                /> 

              </button> 

            </div> 

          </div> 

        </div> 

      </div> 

    </div> 

  ); 

}

function SearchScreen({
  onBack,
  onPro,
  selectedCategory,
}: {
  onBack: () => void;
  onPro: (id: number) => void;
  selectedCategory: string;
}) {
  const [q, setQ] = useState("");

  const [categoriaAtiva, setCategoriaAtiva] = useState(
    selectedCategory || "Todos"
  );

  /* =====================================================
     SINCRONIZA CATEGORIA RECEBIDA DO APP
  ===================================================== */

  useEffect(() => {
    setCategoriaAtiva(selectedCategory || "Todos");
  }, [selectedCategory]);

  /* =====================================================
     CATEGORIAS
  ===================================================== */

  const categorias = [
    "Todos",
    ...CATEGORIES.map((categoria) => categoria.label),
  ];

  /* =====================================================
     FILTROS POR SITUAÇÃO

     Esses filtros são usados pelos cards "Como podemos ajudar?"
     da tela inicial. Eles agrupam várias profissões relacionadas
     à intenção do cliente, em vez de limitar a uma única categoria.
  ===================================================== */

  const filtrosSituacao: Record<
    string,
    {
      label: string;
      keywords: string[];
    }
  > = {
    "__situacao:conserto": {
      label: "Profissionais para consertos",
      keywords: [
        "eletric",
        "encan",
        "hidrául",
        "refriger",
        "climatiza",
        "ar condicionado",
        "manutenção",
        "manutencao",
        "conserto",
        "reparo",
        "técnic",
        "tecnic",
        "mecânic",
        "mecanic",
        "eletrodomést",
        "eletrodomest",
        "informática",
        "informatica",
        "computador",
        "celular",
        "chaveir",
        "serralh",
        "portão",
        "portao",
        "vidraceir",
        "máquina",
        "maquina",
      ],
    },

    "__situacao:instalacao": {
      label: "Profissionais para instalação",
      keywords: [
        "instala",
        "montador",
        "montagem",
        "eletric",
        "refriger",
        "climatiza",
        "ar condicionado",
        "câmera",
        "camera",
        "segurança",
        "seguranca",
        "alarme",
        "antena",
        "energia solar",
        "solar",
        "marceneir",
        "móveis",
        "moveis",
        "persiana",
        "cortina",
        "internet",
        "rede",
        "gás",
        "gas",
        "aquecedor",
      ],
    },

    "__situacao:reforma": {
      label: "Profissionais para reforma",
      keywords: [
        "pedreir",
        "pintor",
        "pintura",
        "gesseir",
        "gesso",
        "drywall",
        "azulej",
        "porcelanat",
        "eletric",
        "encan",
        "hidrául",
        "hidraul",
        "marceneir",
        "carpinteir",
        "arquit",
        "engenheir",
        "reforma",
        "telhad",
        "impermeabil",
        "piso",
        "marmor",
        "granito",
        "vidraceir",
        "constru",
      ],
    },

    "__situacao:limpeza": {
      label: "Profissionais de limpeza",
      keywords: [
        "faxin",
        "diarista",
        "limpeza",
        "higien",
        "organiza",
        "estofado",
        "tapete",
        "carpete",
        "piscina",
        "caixa d'água",
        "caixa dagua",
        "pós-obra",
        "pos-obra",
        "lavagem",
        "sanitiza",
      ],
    },
  };

  const filtroSituacaoAtivo = filtrosSituacao[categoriaAtiva];

  /* =====================================================
     BUSCA NORMALIZADA
  ===================================================== */

  const buscaNormalizada = q.trim().toLowerCase();

  /* =====================================================
     FILTRO DE PROFISSIONAIS
     
     Pesquisa por:
     - nome
     - categoria
     - especialidades
     - marcas
  ===================================================== */

  const filtrados = PROFESSIONALS.filter((pro) => {
    const nome = String(pro.name ?? "").toLowerCase();

    const categoria = String(
      pro.category ?? ""
    ).toLowerCase();

    const especialidades = Array.isArray(
      pro.specialties
    )
      ? pro.specialties
          .map((item) => String(item).toLowerCase())
          .join(" ")
      : "";

    const marcas = Array.isArray(pro.brands)
      ? pro.brands
          .map((item) => String(item).toLowerCase())
          .join(" ")
      : "";

    const correspondeBusca =
      !buscaNormalizada ||
      nome.includes(buscaNormalizada) ||
      categoria.includes(buscaNormalizada) ||
      especialidades.includes(buscaNormalizada) ||
      marcas.includes(buscaNormalizada);

    const textoProfissional = [
      categoria,
      especialidades,
      marcas,
    ].join(" ");

    const correspondeSituacao = filtroSituacaoAtivo
      ? filtroSituacaoAtivo.keywords.some((keyword) =>
          textoProfissional.includes(keyword)
        )
      : true;

    const correspondeCategoria =
      categoriaAtiva === "Todos" ||
      Boolean(filtroSituacaoAtivo) ||
      pro.category === categoriaAtiva;

    return (
      correspondeBusca &&
      correspondeCategoria &&
      correspondeSituacao
    );
  });

  /* =====================================================
     ORDENAÇÃO DOS RESULTADOS
     
     1. Disponíveis
     2. Maior avaliação
     3. Mais serviços concluídos
     4. Menor distância
  ===================================================== */

  const resultados = [...filtrados].sort((a, b) => {
    if (a.available !== b.available) {
      return a.available ? -1 : 1;
    }

    const ratingA = Number(a.rating ?? 0);
    const ratingB = Number(b.rating ?? 0);

    if (ratingB !== ratingA) {
      return ratingB - ratingA;
    }

    const completedA = Number(
      a.completedJobs ?? 0
    );

    const completedB = Number(
      b.completedJobs ?? 0
    );

    if (completedB !== completedA) {
      return completedB - completedA;
    }

    const distanceA = parseFloat(
      String(a.distance ?? "")
        .replace(",", ".")
    );

    const distanceB = parseFloat(
      String(b.distance ?? "")
        .replace(",", ".")
    );

    if (
      Number.isFinite(distanceA) &&
      Number.isFinite(distanceB)
    ) {
      return distanceA - distanceB;
    }

    return 0;
  });

  /* =====================================================
     LIMPAR BUSCA
  ===================================================== */

  const limparFiltros = () => {
    setQ("");
    setCategoriaAtiva("Todos");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="relative overflow-hidden flex-shrink-0"
        style={{
          background:
            "linear-gradient(145deg, #0F2A6B 0%, #2563EB 55%, #38BDF8 100%)",
        }}
      >
        {/* DECORAÇÕES */}

        <div className="absolute -top-16 -right-12 w-48 h-48 rounded-full bg-white/10" />

        <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-cyan-300/10" />

        {/* CONTEÚDO */}

        <div className="relative z-10 px-4 pt-14 pb-5">

          {/* CABEÇALHO */}

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center active:scale-95 transition-all flex-shrink-0"
              aria-label="Voltar"
            >
              <ArrowLeft
                size={17}
                className="text-white"
              />
            </button>

            <div className="flex-1 min-w-0">

              <p className="text-blue-100 text-[10px] font-extrabold uppercase tracking-[0.18em]">
                AurenService
              </p>

              <h1 className="text-white text-xl font-extrabold mt-1">
                Buscar profissionais
              </h1>

              <p className="text-blue-100/80 text-xs mt-0.5">
                Encontre o profissional ideal para o seu serviço
              </p>

            </div>

          </div>

          {/* BUSCA */}

          <div className="relative mt-4">

            <Search
              size={15}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />

            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar profissional ou serviço..."
              className="w-full bg-white rounded-2xl pl-11 pr-11 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none shadow-lg"
              aria-label="Buscar profissional ou serviço"
            />

            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center active:scale-95 transition-all"
                aria-label="Limpar busca"
              >
                <span className="text-slate-500 text-sm font-bold">
                  ×
                </span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <div className="flex-1 overflow-y-auto px-4 pb-24">

        {/* ===================================================
            FILTROS
        =================================================== */}

        <div
          className="flex gap-2 overflow-x-auto py-4"
          style={{
            scrollbarWidth: "none",
          }}
        >

          {filtroSituacaoAtivo && (
            <button
              type="button"
              onClick={() => setCategoriaAtiva("Todos")}
              className="flex-shrink-0 rounded-full bg-blue-600 px-4 py-2 text-[11px] font-bold text-white shadow-sm"
              aria-label="Remover filtro de situação"
            >
              {filtroSituacaoAtivo.label} ×
            </button>
          )}

          {categorias.map((categoria) => {
            const ativa =
              !filtroSituacaoAtivo &&
              categoriaAtiva === categoria;

            return (
              <button
                key={categoria}
                type="button"
                onClick={() =>
                  setCategoriaAtiva(categoria)
                }
                aria-pressed={ativa}
                className={`flex-shrink-0 rounded-full px-4 py-2 text-[11px] font-bold transition-all ${
                  ativa
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-card border border-border text-muted-foreground"
                }`}
              >
                {categoria}
              </button>
            );
          })}

        </div>

        {/* ===================================================
            RESUMO DA BUSCA
        =================================================== */}

        <div className="mb-4">

          <div className="flex items-end justify-between gap-3">

            <div className="min-w-0">

              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Resultados
              </p>

              <h2 className="text-base font-extrabold text-foreground mt-1 truncate">
                {filtroSituacaoAtivo
                  ? filtroSituacaoAtivo.label
                  : categoriaAtiva === "Todos"
                    ? "Todos os profissionais"
                    : categoriaAtiva}
              </h2>

            </div>

            <div className="rounded-full bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5 flex-shrink-0">
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                {resultados.length}{" "}
                {resultados.length === 1
                  ? "profissional"
                  : "profissionais"}
              </span>
            </div>

          </div>

          {buscaNormalizada && (
            <p className="text-[11px] text-muted-foreground mt-1">
              Busca por{" "}
              <span className="font-bold text-foreground">
                “{q.trim()}”
              </span>
            </p>
          )}

        </div>

        {/* ===================================================
            RESULTADOS
        =================================================== */}

        {resultados.length > 0 ? (
          <div className="space-y-3">

            {resultados.map((pro) => (

              <button
                key={pro.id}
                type="button"
                onClick={() => onPro(pro.id)}
                className="w-full flex items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 text-left shadow-sm active:scale-[0.99] transition-all"
              >

                {/* FOTO */}

                <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-blue-100 flex-shrink-0">

                  <img
                    src={pro.photo}
                    alt={`Foto de ${pro.name}`}
                    className="w-full h-full object-cover"
                  />

                  <div
                    className={`absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-card ${
                      pro.available
                        ? "bg-emerald-500"
                        : "bg-slate-400"
                    }`}
                  />

                </div>

                {/* INFORMAÇÕES */}

                <div className="flex-1 min-w-0">

                  <p className="text-sm font-extrabold text-foreground truncate">
                    {pro.name}
                  </p>

                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {pro.category}
                  </p>

                  <div className="flex items-center gap-1.5 mt-1.5">

                    <Star
                      size={10}
                      className="fill-yellow-400 text-yellow-400"
                      aria-hidden="true"
                    />

                    <span className="text-[10px] font-extrabold">
                      {Number(
                        pro.rating ?? 0
                      ).toFixed(1)}
                    </span>

                    <span className="text-[10px] text-muted-foreground">
                      •
                    </span>

                    <span className="text-[10px] text-muted-foreground truncate">
                      {Number(
                        pro.reviews ?? 0
                      )}{" "}
                      avaliações
                    </span>

                  </div>

                  <div className="flex items-center gap-2 mt-1">

                    <span className="text-[10px] text-muted-foreground truncate">
                      📍 {pro.distance}
                    </span>

                    <span className="text-[10px] text-muted-foreground">
                      •
                    </span>

                    <span className="text-[10px] text-muted-foreground truncate">
                      {Number(
                        pro.completedJobs ?? 0
                      )}{" "}
                      serviços
                    </span>

                  </div>

                </div>

                {/* PREÇO */}

                <div className="text-right flex-shrink-0 max-w-[78px]">

                  <p className="text-xs font-extrabold text-primary truncate">
                    {pro.price}
                  </p>

                  <p
                    className={`text-[9px] mt-1 ${
                      pro.available
                        ? "text-emerald-600"
                        : "text-muted-foreground"
                    }`}
                  >
                    {pro.available
                      ? "Disponível"
                      : "Indisponível"}
                  </p>

                  <ChevronRight
                    size={14}
                    className="text-muted-foreground ml-auto mt-1"
                    aria-hidden="true"
                  />

                </div>

              </button>

            ))}

          </div>
        ) : (

          /* =================================================
             NENHUM RESULTADO
          ================================================= */

          <div className="rounded-[26px] border border-border bg-card p-8 text-center">

            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/30 mx-auto flex items-center justify-center">

              <Search
                size={22}
                className="text-blue-600"
                aria-hidden="true"
              />

            </div>

            <p className="mt-3 text-sm font-extrabold text-foreground">
              Nenhum profissional encontrado
            </p>

            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Tente buscar outro profissional,
              serviço, especialidade ou marca.
            </p>

            {(q ||
              categoriaAtiva !== "Todos") && (
              <button
                type="button"
                onClick={limparFiltros}
                className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-[11px] font-bold text-white active:scale-95 transition-all"
              >
                Limpar filtros
              </button>
            )}

          </div>

        )}

      </div>
    </div>
  );
}
function CategoriesScreen({
  onBack,
  onCategory,
}: {
  onBack: () => void;
  onCategory: (c: string) => void;
}) {
  const [query, setQuery] = useState("");
  const normalizeSearch = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR");
  const normalizedQuery = normalizeSearch(query.trim());
  const filteredCategories = normalizedQuery
    ? CATEGORIES.filter((category) =>
        normalizeSearch(category.label).includes(normalizedQuery)
      )
    : CATEGORIES;

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-4 flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-all"
          aria-label="Voltar"
        >
          <ArrowLeft
            size={18}
            className="text-foreground"
          />
        </button>

        <h1
          className="text-lg font-extrabold text-foreground"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Categorias
        </h1>

      </div>

      {/* BUSCA DE CATEGORIAS */}

      <div className="px-4 pb-4 flex-shrink-0">
        <label htmlFor="categories-search" className="sr-only">
          Buscar categoria ou serviço
        </label>
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="categories-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar categoria ou serviço..."
            className="w-full rounded-2xl border border-border bg-card py-3.5 pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca de categorias"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* =====================================================
          CATEGORIAS
      ===================================================== */}

      <div className="flex-1 overflow-y-auto px-4 pb-24">

        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">

          {filteredCategories.map((cat) => {
            const Icon = cat.icon;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategory(cat.label)}
                className="flex flex-col items-center gap-2 p-4 bg-card rounded-3xl border border-border active:scale-95 transition-all"
              >

                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${cat.color}18`,
                  }}
                >
                  <Icon
                    size={20}
                    style={{
                      color: cat.color,
                    }}
                    strokeWidth={1.8}
                  />
                </div>

                <span className="text-[10px] font-bold text-foreground text-center leading-tight">
                  {cat.label}
                </span>

              </button>
            );
          })}

          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-6 text-center" role="status">
            <Search size={23} className="mx-auto text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold text-foreground">
              Nenhuma categoria encontrada
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tente buscar por outro nome de serviço.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

function ProfProfileScreen({
  proId,
  onBack,
  onChat,
  onQuote,
  saved,
  onToggleSaved,
}: {
  proId: number;
  onBack: () => void;
  onChat: () => void;
  onQuote: () => void;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  const pro = PROFESSIONALS.find((p) => p.id === proId);

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewEnviada, setReviewEnviada] = useState(false);

  // STORIES
  const [stories, setStories] = useState(() =>
    getProviderStories(proId)
  );

  const [storyAberto, setStoryAberto] = useState(false);

  useEffect(() => {
    setStories(getProviderStories(proId));
    setStoryAberto(false);
  }, [proId]);

  /* =====================================================
     AVALIAÇÕES
  ===================================================== */

  const [reviews, setReviews] = useState(() => [
    {
      id: 1,
      name: "Maria S.",
      rating: 5,
      text: "Excelente! Rápido e muito profissional.",
      date: "10 Jun 2025",
    },
    {
      id: 2,
      name: "Pedro A.",
      rating: 5,
      text: "Pontual, limpo e bom preço. Recomendo!",
      date: "3 Jun 2025",
    },
    {
      id: 3,
      name: "Ana L.",
      rating: 4,
      text: "Bom trabalho, demorou um pouco mais.",
      date: "28 Mai 2025",
    },
  ]);

  /* =====================================================
     PROFISSIONAL NÃO ENCONTRADO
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
          Não foi possível carregar o perfil deste profissional.
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 bg-primary text-primary-foreground px-5 py-3 rounded-2xl font-bold text-sm"
        >
          Voltar
        </button>

      </div>
    );
  }

  /* =====================================================
     DADOS DERIVADOS
  ===================================================== */

  const podeEnviarAvaliacao =
    rating > 0 && reviewText.trim().length >= 3;

  const quantidadeAvaliacoes =
    Number(pro.reviews ?? 0) + (reviewEnviada ? 1 : 0);

  const mediaCalculada =
    reviewEnviada
      ? (
          (
            Number(pro.rating ?? 0) *
              Number(pro.reviews ?? 0) +
            reviews[0].rating
          ) / Math.max(quantidadeAvaliacoes, 1)
        )
      : Number(pro.rating ?? 0);

  /* =====================================================
     ENVIAR AVALIAÇÃO
  ===================================================== */

  const enviarAvaliacao = () => {
    const comentario = reviewText.trim();

    if (!podeEnviarAvaliacao) return;

    const agora = new Date();

    const novaAvaliacao = {
      id: Date.now(),
      name: "Você",
      rating,
      text: comentario,
      date: agora.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setReviews((anterior) => [
      novaAvaliacao,
      ...anterior,
    ]);

    setReviewEnviada(true);
    setRating(0);
    setReviewText("");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">

      {/* =====================================================
          CAPA
      ===================================================== */}

      <div className="relative h-60 bg-blue-900 flex-shrink-0">

        <img
          src={pro.photo}
          alt={`Foto de ${pro.name}`}
          className="w-full h-full object-cover"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.75) 100%)",
          }}
        />

        <div className="absolute top-14 left-4 right-4 flex items-center justify-between">

          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-2xl bg-black/30 backdrop-blur flex items-center justify-center"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} className="text-white" />
          </button>

          <button
            type="button"
            onClick={onToggleSaved}
            className="w-10 h-10 rounded-2xl bg-black/30 backdrop-blur flex items-center justify-center"
            aria-label="Favoritar profissional"
          >
            <Heart
              size={18}
              className={
                saved
                  ? "fill-red-500 text-red-500"
                  : "text-white"
              }
            />
          </button>

        </div>

        <div className="absolute bottom-4 left-4 flex items-center gap-2">

          <div
            className={`w-2.5 h-2.5 rounded-full border-2 border-white ${
              pro.available
                ? "bg-emerald-500"
                : "bg-slate-400"
            }`}
          />

          <span className="text-white text-xs font-medium">
            {pro.available
              ? "Disponível agora"
              : "Indisponível"}
          </span>

        </div>

      </div>

      {/* =====================================================
          STORIES DO PRESTADOR
      ===================================================== */}

      <div className="px-4 pt-5">

        <div className="flex items-center justify-between mb-3">

          <div>
            <h3 className="text-sm font-extrabold text-foreground">
              Stories
            </h3>

            <p className="text-[11px] text-muted-foreground">
              Veja os trabalhos deste profissional
            </p>
          </div>

          {stories.length > 0 && (
            <span className="text-[10px] text-muted-foreground">
              {stories.length} {stories.length === 1 ? "story" : "stories"}
            </span>
          )}

        </div>

        {stories.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setStories(getProviderStories(proId));
              setStoryAberto(true);
            }}
            className="flex flex-col items-center gap-1.5"
          >

            <div className="w-[76px] h-[76px] rounded-full p-[3px] bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-500">

              <div className="w-full h-full rounded-full overflow-hidden border-[3px] border-background">

                {stories[stories.length - 1].type === "image" ? (
                  <img
                    src={stories[stories.length - 1].media}
                    alt="Story do profissional"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={stories[stories.length - 1].media}
                    className="w-full h-full object-cover"
                    muted
                  />
                )}

              </div>

            </div>

            <span className="text-[10px] font-bold text-foreground">
              Ver stories
            </span>

          </button>
        ) : (
          <div className="rounded-2xl bg-muted/60 border border-border p-4">

            <p className="text-xs text-muted-foreground">
              Este profissional ainda não publicou stories.
            </p>

          </div>
        )}

      </div>

      {/* VISUALIZADOR */}

      {storyAberto && (
        <ProviderStoryViewer
          providerId={proId}
          onClose={() => setStoryAberto(false)}
        />
      )}

      {/* =====================================================
          RESUMO DO PROFISSIONAL
      ===================================================== */}

      <div className="mx-4 mt-4 bg-card rounded-3xl shadow-lg border border-border p-4 relative z-10">

        <div className="flex items-start justify-between gap-3">

          <div className="min-w-0">

            <h1
              className="text-xl font-extrabold text-foreground"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {pro.name}
            </h1>

            <p className="text-muted-foreground text-xs mt-0.5 truncate">
              {pro.category}
            </p>

          </div>

          <p className="text-xl font-extrabold text-primary flex-shrink-0">
            {pro.price}
          </p>

        </div>

        <div className="flex items-center gap-1 mt-2">

          <StarRow rating={mediaCalculada} />

          <span className="text-sm font-bold text-foreground ml-1">
            {mediaCalculada.toFixed(1)}
          </span>

          <span className="text-xs text-muted-foreground">
            ({quantidadeAvaliacoes})
          </span>

        </div>

        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">

          {[
            ["Serviços", String(pro.completedJobs ?? 0)],
            ["Resposta", pro.responseTime ?? "—"],
            ["Distância", pro.distance ?? "—"],
          ].map(([label, value]) => (
            <div key={label} className="text-center min-w-0">

              <p className="text-sm font-extrabold text-foreground truncate">
                {value}
              </p>

              <p className="text-[10px] text-muted-foreground">
                {label}
              </p>

            </div>
          ))}

        </div>

      </div>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <div className="px-4 mt-4 space-y-5 pb-32">

        {/* SOBRE */}

        <div>

          <h3 className="text-sm font-extrabold text-foreground mb-1.5">
            Sobre
          </h3>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {pro.bio ||
              "Este profissional ainda não adicionou uma descrição."}
          </p>

        </div>

        {/* ESPECIALIDADES */}

        {Array.isArray(pro.specialties) &&
          pro.specialties.length > 0 && (
            <div>

              <h3 className="text-sm font-extrabold text-foreground mb-2">
                Especialidades
              </h3>

              <div className="flex flex-wrap gap-2">

                {pro.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className="rounded-full bg-primary/10 text-primary border border-primary/10 px-3 py-1.5 text-[10px] font-bold"
                  >
                    {specialty}
                  </span>
                ))}

              </div>

            </div>
          )}

        {/* MARCAS */}

        {Array.isArray(pro.brands) &&
          pro.brands.length > 0 && (
            <div>

              <h3 className="text-sm font-extrabold text-foreground mb-2">
                Marcas atendidas
              </h3>

              <div className="flex flex-wrap gap-2">

                {pro.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-full bg-muted border border-border px-3 py-1.5 text-[10px] font-bold text-foreground"
                  >
                    {brand}
                  </span>
                ))}

              </div>

            </div>
          )}

        {/* AVALIAÇÕES */}

        <div>

          <div className="flex items-center justify-between gap-3 mb-2">

            <div>

              <h3 className="text-sm font-extrabold text-foreground">
                Avaliações
              </h3>

              <p className="text-[11px] text-muted-foreground mt-0.5">
                Experiências de clientes
              </p>

            </div>

            <div className="flex items-center gap-1">

              <Star
                size={12}
                className="fill-yellow-400 text-yellow-400"
              />

              <span className="text-xs font-extrabold text-foreground">
                {mediaCalculada.toFixed(1)}
              </span>

            </div>

          </div>

          <div className="space-y-2.5">

            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-muted rounded-2xl p-3"
              >

                <div className="flex items-center justify-between gap-2 mb-1.5">

                  <div className="flex items-center gap-2 min-w-0">

                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground flex-shrink-0">
                      {review.name[0].toUpperCase()}
                    </div>

                    <span className="text-sm font-semibold text-foreground truncate">
                      {review.name}
                    </span>

                  </div>

                  <span className="text-[10px] text-muted-foreground flex-shrink-0">
                    {review.date}
                  </span>

                </div>

                <div className="flex items-center gap-1 mb-1.5">

                  <StarRow rating={review.rating} size={10} />

                  <span className="text-[10px] font-bold text-foreground">
                    {review.rating.toFixed(1)}
                  </span>

                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {review.text}
                </p>

              </div>
            ))}

          </div>

        </div>

        {/* NOVA AVALIAÇÃO */}

        <div className="bg-card rounded-3xl border border-border p-5">

          <h3 className="text-base font-extrabold text-foreground mb-2">
            ⭐ Deixe sua avaliação
          </h3>

          <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
            Compartilhe sua experiência para ajudar outros clientes.
          </p>

          {reviewEnviada ? (
            <div className="rounded-2xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 p-4">

              <div className="flex items-start gap-3">

                <div className="w-9 h-9 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center flex-shrink-0">
                  <CheckCircle
                    size={17}
                    className="text-green-600 dark:text-green-400"
                  />
                </div>

                <div>

                  <p className="text-xs font-extrabold text-green-700 dark:text-green-300">
                    Avaliação enviada
                  </p>

                  <p className="text-[11px] text-green-600 dark:text-green-400 mt-0.5 leading-relaxed">
                    Obrigado por compartilhar sua experiência.
                  </p>

                </div>

              </div>

            </div>
          ) : (
            <>

              <p className="text-xs font-bold uppercase tracking-wide text-foreground/70 mb-2">
                Sua nota
              </p>

              <div className="flex items-center gap-2 mb-5">

                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110 active:scale-95"
                    aria-label={`Dar ${star} estrela${star > 1 ? "s" : ""}`}
                  >

                    <Star
                      size={30}
                      className={
                        star <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />

                  </button>
                ))}

              </div>

              <p className="text-xs font-bold uppercase tracking-wide text-foreground/70 mb-2">
                Comentário
              </p>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={5}
                maxLength={500}
                placeholder="Conte como foi sua experiência com este profissional..."
                className="w-full rounded-2xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary"
              />

              <div className="flex items-center justify-between mt-1">

                <span className="text-[10px] text-muted-foreground">
                  {reviewText.length}/500
                </span>

                {reviewText.length > 0 &&
                  reviewText.trim().length < 3 && (
                    <span className="text-[10px] text-red-500">
                      Escreva pelo menos 3 caracteres.
                    </span>
                  )}

              </div>

              <button
                type="button"
                onClick={enviarAvaliacao}
                disabled={!podeEnviarAvaliacao}
                className={`w-full mt-4 py-3.5 rounded-2xl font-bold shadow-lg transition-all ${
                  podeEnviarAvaliacao
                    ? "bg-primary text-primary-foreground active:scale-[0.98]"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                Enviar avaliação
              </button>

            </>
          )}

        </div>

      </div>

      {/* =====================================================
          BARRA FIXA
      ===================================================== */}

      <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-4 flex gap-3">

        <button
          type="button"
          onClick={onChat}
          className="flex-1 border-2 border-primary text-primary py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
        >
          <MessageCircle size={15} />
          Conversar
        </button>

        <button
          type="button"
          onClick={onQuote}
          className="flex-1 bg-primary text-primary-foreground py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <CheckCircle size={15} />
          Contratar
        </button>

      </div>

    </div>
  );
}


function QuoteScreen({
  proId,
  onBack,
  onPay,
}: {
  proId: number;
  onBack: () => void;
  onPay: (data: {
    proId: number;
    serviceName: string;
    serviceAmount: number;
  }) => void;
}) {
  const pro = PROFESSIONALS.find(
    (p) => p.id === proId
  );

  const [desc, setDesc] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [address, setAddress] = useState("");

  /* =====================================================
     PROFISSIONAL NÃO ENCONTRADO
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
          Não foi possível carregar o profissional selecionado.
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
     VALIDAÇÃO
  ===================================================== */

  const podeSolicitar =
    desc.trim().length >= 3 &&
    date.length > 0 &&
    time.length > 0 &&
    address.trim().length >= 3;

  /* =====================================================
     VALOR DO SERVIÇO
     
     Usa o preço do profissional.
     Caso seja texto como "R$ 280", converte para número.
  ===================================================== */

  const serviceAmount = Number(
    String(pro.price ?? "")
      .replace(/[^\d,.-]/g, "")
      .replace(/\./g, "")
      .replace(",", ".")
  ) || 280;

  /* =====================================================
     ENVIAR SOLICITAÇÃO
  ===================================================== */

  const solicitarServico = () => {
    if (!podeSolicitar) {
      return;
    }

    onPay({
      proId: pro.id,
      serviceName: pro.category,
      serviceAmount,
    });
  };

  /* =====================================================
     DATA MÍNIMA
  ===================================================== */

  const hoje = new Date();

  const ano = hoje.getFullYear();

  const mes = String(
    hoje.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    hoje.getDate()
  ).padStart(2, "0");

  const dataMinima =
    `${ano}-${mes}-${dia}`;

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-4 flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-all"
          aria-label="Voltar"
        >
          <ArrowLeft
            size={18}
            className="text-foreground"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0">

          <h1
            className="text-lg font-extrabold text-foreground"
            style={{
              fontFamily:
                "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Solicitar serviço
          </h1>

          <p className="text-xs text-muted-foreground mt-0.5">
            Informe os detalhes para o profissional
          </p>

        </div>

      </div>

      <div className="px-4 pb-10 space-y-5">

        {/* =====================================================
            PROFISSIONAL
        ===================================================== */}

        <div className="bg-card rounded-3xl border border-border p-4 flex items-center gap-3">

          <img
            src={pro.photo}
            alt={`Foto de ${pro.name}`}
            className="w-12 h-12 rounded-2xl object-cover"
          />

          <div className="flex-1 min-w-0">

            <p className="font-bold text-sm text-foreground truncate">
              {pro.name}
            </p>

            <p className="text-xs text-muted-foreground truncate">
              {pro.category}
            </p>

          </div>

          <div className="text-right flex-shrink-0">

            <p className="text-xs text-muted-foreground">
              Referência
            </p>

            <p className="text-sm font-extrabold text-primary">
              {pro.price}
            </p>

          </div>

        </div>

        {/* =====================================================
            DESCRIÇÃO
        ===================================================== */}

        <div>

          <div className="flex items-center justify-between mb-1.5">

            <label
              htmlFor="quote-description"
              className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest"
            >
              Descreva o serviço
            </label>

            <span className="text-[10px] text-muted-foreground">
              {desc.length}/500
            </span>

          </div>

          <textarea
            id="quote-description"
            value={desc}
            maxLength={500}
            onChange={(e) =>
              setDesc(e.target.value)
            }
            placeholder="Explique o que precisa ser feito, o problema, quantidade de itens, medidas etc."
            rows={5}
            className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary resize-none"
          />

          {desc.length > 0 &&
            desc.trim().length < 3 && (
              <p className="text-[10px] text-red-500 mt-1">
                Descreva um pouco melhor o serviço.
              </p>
            )}

        </div>

        {/* =====================================================
            FOTOS
        ===================================================== */}

        <div>

          <label className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest mb-2 block">
            Fotos do serviço
            <span className="ml-1 normal-case font-medium tracking-normal text-muted-foreground">
              (opcional)
            </span>
          </label>

          <div className="rounded-2xl border border-dashed border-border bg-muted/50 p-4">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-card border border-border flex items-center justify-center flex-shrink-0">

                <ImageIcon
                  size={18}
                  className="text-muted-foreground"
                  aria-hidden="true"
                />

              </div>

              <div className="flex-1 min-w-0">

                <p className="text-xs font-bold text-foreground">
                  Adicione fotos para explicar melhor
                </p>

                <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                  A função de câmera/galeria será conectada ao envio de arquivos.
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            DATA E HORÁRIO
        ===================================================== */}

        <div>

          <label className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest mb-2 block">
            Quando você precisa?
          </label>

          <div className="grid grid-cols-2 gap-3">

            {/* DATA */}

            <div className="relative">

              <Calendar
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />

              <input
                type="date"
                min={dataMinima}
                value={date}
                onChange={(e) =>
                  setDate(e.target.value)
                }
                aria-label="Data do serviço"
                className="w-full bg-muted rounded-2xl pl-9 pr-3 py-3 text-sm text-foreground border border-border focus:outline-none focus:border-primary"
              />

            </div>

            {/* HORÁRIO */}

            <div className="relative">

              <Clock
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />

              <input
                type="time"
                value={time}
                onChange={(e) =>
                  setTime(e.target.value)
                }
                aria-label="Horário do serviço"
                className="w-full bg-muted rounded-2xl pl-9 pr-3 py-3 text-sm text-foreground border border-border focus:outline-none focus:border-primary"
              />

            </div>

          </div>

        </div>

        {/* =====================================================
            ENDEREÇO
        ===================================================== */}

        <div>

          <label
            htmlFor="quote-address"
            className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest mb-1.5 block"
          >
            Endereço do serviço
          </label>

          <div className="relative">

            <MapPin
              size={14}
              className="absolute left-3.5 top-3.5 text-muted-foreground"
              aria-hidden="true"
            />

            <input
              id="quote-address"
              type="text"
              value={address}
              onChange={(e) =>
                setAddress(e.target.value)
              }
              placeholder="Rua, número, bairro e cidade..."
              maxLength={200}
              className="w-full bg-muted rounded-2xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
            />

          </div>

          {address.length > 0 &&
            address.trim().length < 3 && (
              <p className="text-[10px] text-red-500 mt-1">
                Informe um endereço válido.
              </p>
            )}

        </div>

        {/* =====================================================
            INFORMAÇÃO
        ===================================================== */}

        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 p-3.5">

          <div className="flex items-start gap-2.5">

            <Info
              size={15}
              className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />

            <p className="text-[11px] text-blue-700 dark:text-blue-300 leading-relaxed">
              Envie os detalhes do serviço. O profissional poderá analisar sua solicitação e enviar um orçamento antes da contratação.
            </p>

          </div>

        </div>

        {/* =====================================================
            CONTINUAR
        ===================================================== */}

        <button
          type="button"
          onClick={solicitarServico}
          disabled={!podeSolicitar}
          className={`w-full py-4 rounded-2xl font-bold text-base shadow-lg transition-all ${
            podeSolicitar
              ? "bg-primary text-primary-foreground active:scale-[0.98]"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          Enviar solicitação
        </button>

      </div>
    </div>
  );
}

function PaymentScreen({
  proId,
  serviceAmount,
  serviceName,
  onBack,
  onDone,
  paymentMethods,
  walletBalance,
}: {
  proId: number;
  serviceAmount: number;
  serviceName: string;
  onBack: () => void;
  onDone: (data: {
    proId: number;
    serviceAmount: number;
    platformFee: number;
    totalAmount: number;
    paymentMethodId: string;
  }) => void;
  paymentMethods: PaymentMethod[];
  walletBalance: number;
}) {
  /* =====================================================
     PROFISSIONAL
  ===================================================== */

  const pro = PROFESSIONALS.find(
    (professional) => professional.id === proId
  );

  /* =====================================================
     VALORES
  ===================================================== */

  const svc = Math.max(
    0,
    Number(serviceAmount) || 0
  );

  /*
   * Comissão da plataforma:
   * 7% do valor cobrado pelo prestador.
   *
   * IMPORTANTE:
   * Essa comissão NÃO é adicionada ao total do cliente.
   * Ela serve apenas para controle financeiro interno
   * e para calcular quanto o prestador receberá.
   */

  const fee =
    Math.round(
      svc * AURENSERVICE_FEE_RATE * 100
    ) / 100;

  /*
   * O cliente paga SOMENTE o valor do serviço.
   *
   * Exemplo:
   * Serviço = R$ 100,00
   * Cliente paga = R$ 100,00
   * Comissão = R$ 7,00
   * Prestador recebe = R$ 93,00
   */

  const total = svc;

  const walletAvailable =
    walletBalance >= total;

  /* =====================================================
     ESTADO
  ===================================================== */

  const [selectedMethodId, setSelectedMethodId] =
    useState<string>(() => {
      return (
        paymentMethods.find(
          (method) => method.type === "pix"
        )?.id ??
        paymentMethods[0]?.id ??
        ""
      );
    });

  const [cardNumber, setCardNumber] =
    useState("");

  const [cardExpiry, setCardExpiry] =
    useState("");

  const [cardCvv, setCardCvv] =
    useState("");

  const [isProcessing, setIsProcessing] =
    useState(false);

  /* =====================================================
     MÉTODO ATUAL
  ===================================================== */

  const metodoSelecionado =
    paymentMethods.find(
      (method) =>
        method.id === selectedMethodId
    );

  const metodoAtual =
    metodoSelecionado ??
    paymentMethods.find(
      (method) => method.type === "pix"
    ) ??
    paymentMethods[0];

  const tipoMetodo =
    metodoAtual?.type ?? null;

  /* =====================================================
     FORMATAÇÃO DO CARTÃO
  ===================================================== */

  const numeroCartaoFormatado =
    cardNumber
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(
        /(\d{4})(?=\d)/g,
        "$1 "
      );

  const validadeFormatada =
    cardExpiry
      .replace(/\D/g, "")
      .slice(0, 4)
      .replace(
        /(\d{2})(?=\d)/,
        "$1/"
      );

  const cvvFormatado =
    cardCvv
      .replace(/\D/g, "")
      .slice(0, 4);

  /* =====================================================
     VALIDAÇÃO DO CARTÃO
  ===================================================== */

  const numeroCartaoLimpo =
    cardNumber.replace(/\D/g, "");

  const validadeLimpa =
    cardExpiry.replace(/\D/g, "");

  const cvvLimpo =
    cardCvv.replace(/\D/g, "");

  const mesValidade =
    Number(
      validadeLimpa.slice(0, 2)
    );

  const anoValidade =
    Number(
      validadeLimpa.slice(2, 4)
    );

  const anoAtual =
    new Date().getFullYear() % 100;

  const validadeValida =
    validadeLimpa.length === 4 &&
    mesValidade >= 1 &&
    mesValidade <= 12 &&
    anoValidade >= anoAtual;

  const cartaoNovoValido =
    numeroCartaoLimpo.length === 16 &&
    validadeValida &&
    cvvLimpo.length >= 3;

  const exigeDadosNovoCartao =
    tipoMetodo === "card" &&
    !metodoAtual?.lastFour;

  /* =====================================================
     DISPONIBILIDADE DO PAGAMENTO
  ===================================================== */

  const pagamentoPodeSerConfirmado =
    !tipoMetodo
      ? false
      : tipoMetodo === "pix"
      ? true
      : tipoMetodo === "wallet"
      ? walletAvailable
      : exigeDadosNovoCartao
      ? cartaoNovoValido
      : true;

  /* =====================================================
     CONFIRMAR PAGAMENTO
  ===================================================== */

  const confirmarPagamento = () => {
    if (
      !pagamentoPodeSerConfirmado ||
      !metodoAtual ||
      isProcessing
    ) {
      return;
    }

    setIsProcessing(true);

    onDone({
      proId: proId,

      /*
       * Valor original do serviço.
       */
      serviceAmount: svc,

      /*
       * Comissão de 7% registrada
       * internamente para o sistema.
       *
       * NÃO é adicionada ao valor pago
       * pelo cliente.
       */
      platformFee: fee,

      /*
       * Valor TOTAL pago pelo cliente.
       * É exatamente o valor do serviço.
       */
      totalAmount: total,

      paymentMethodId: metodoAtual.id,
    });
  };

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
          Não foi possível carregar os dados do pagamento.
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
     VALOR INVÁLIDO
  ===================================================== */

  if (svc <= 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background px-6 text-center">

        <div className="w-16 h-16 rounded-3xl bg-muted flex items-center justify-center">
          <Wallet
            size={24}
            className="text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-4 text-base font-extrabold text-foreground">
          Valor do serviço indisponível
        </h2>

        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Não foi possível carregar o valor do orçamento.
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

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-4 flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          disabled={isProcessing}
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
          aria-label="Voltar"
        >
          <ArrowLeft
            size={18}
            className="text-foreground"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0">

          <h1
            className="text-lg font-extrabold text-foreground"
            style={{
              fontFamily:
                "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Pagamento
          </h1>

          <p className="text-xs text-muted-foreground mt-0.5">
            Finalize o pagamento do seu serviço
          </p>

        </div>

      </div>

      <div className="px-4 pb-10 space-y-5">

        {/* ===================================================
            RESUMO DO SERVIÇO
        =================================================== */}

        <div className="bg-card rounded-3xl border border-border p-5">

          <div className="flex items-center justify-between gap-3 mb-4">

            <div className="flex items-center gap-3 min-w-0">

              <img
                src={pro.photo}
                alt={`Foto de ${pro.name}`}
                className="w-11 h-11 rounded-2xl object-cover flex-shrink-0"
              />

              <div className="min-w-0">

                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Prestador
                </p>

                <p className="text-sm font-extrabold text-foreground truncate mt-0.5">
                  {pro.name}
                </p>

              </div>

            </div>

            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center flex-shrink-0">

              <Wrench
                size={17}
                className="text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />

            </div>

          </div>

          <div className="rounded-2xl bg-muted/60 p-3 mb-4">

            <p className="text-[10px] text-muted-foreground">
              Serviço
            </p>

            <p className="text-sm font-bold text-foreground mt-1">
              {serviceName}
            </p>

          </div>

          <div className="space-y-3">

            {/* =================================================
                VALOR DO SERVIÇO
            ================================================= */}

            <div className="flex justify-between gap-4">

              <span className="text-sm text-muted-foreground">
                Serviço
              </span>

              <span className="text-sm font-semibold text-foreground">
                {svc.toLocaleString(
                  "pt-BR",
                  {
                    style: "currency",
                    currency: "BRL",
                  }
                )}
              </span>

            </div>

            {/* =================================================
                TOTAL
            ================================================= */}

            <div className="flex justify-between pt-3 border-t border-border">

              <span className="text-base font-extrabold text-foreground">
                Total
              </span>

              <span className="text-xl font-extrabold text-primary">
                {total.toLocaleString(
                  "pt-BR",
                  {
                    style: "currency",
                    currency: "BRL",
                  }
                )}
              </span>

            </div>

          </div>

        </div>

        {/* ===================================================
            FORMAS DE PAGAMENTO
        =================================================== */}

        <div>

          <div className="flex items-center justify-between mb-2 gap-3">

            <label className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest">
              Forma de pagamento
            </label>

            <span className="text-[10px] font-bold text-primary truncate">
              {metodoAtual
                ? metodoAtual.title
                : "Nenhum método"}
            </span>

          </div>

          {paymentMethods.length === 0 ? (

            <div className="rounded-2xl border border-dashed border-border bg-card p-5 text-center">

              <CreditCard
                size={22}
                className="mx-auto text-muted-foreground"
                aria-hidden="true"
              />

              <p className="text-sm font-bold text-foreground mt-2">
                Nenhuma forma de pagamento cadastrada
              </p>

              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Cadastre um método de pagamento para continuar.
              </p>

            </div>

          ) : (

            <div className="space-y-2.5">

              {paymentMethods.map(
                (paymentMethod) => {

                  const selected =
                    selectedMethodId ===
                    paymentMethod.id;

                  const isWallet =
                    paymentMethod.type ===
                    "wallet";

                  const isCard =
                    paymentMethod.type ===
                    "card";

                  const disabled =
                    isWallet &&
                    !walletAvailable;

                  return (
                    <button
                      key={paymentMethod.id}
                      type="button"
                      disabled={
                        disabled ||
                        isProcessing
                      }
                      onClick={() =>
                        setSelectedMethodId(
                          paymentMethod.id
                        )
                      }
                      className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                        selected
                          ? "border-primary bg-primary/5"
                          : disabled
                          ? "border-border bg-muted/30 opacity-60 cursor-not-allowed"
                          : "border-border bg-card hover:bg-muted/40 active:scale-[0.99]"
                      }`}
                    >

                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          selected
                            ? "bg-primary/10"
                            : "bg-muted"
                        }`}
                      >

                        {paymentMethod.type ===
                          "pix" && (
                          <Zap
                            size={18}
                            className="text-green-500"
                            aria-hidden="true"
                          />
                        )}

                        {isCard && (
                          <CreditCard
                            size={18}
                            className="text-blue-500"
                            aria-hidden="true"
                          />
                        )}

                        {isWallet && (
                          <Wallet
                            size={18}
                            className="text-purple-500"
                            aria-hidden="true"
                          />
                        )}

                      </div>

                      <div className="flex-1 min-w-0">

                        <p className="font-bold text-sm text-foreground truncate">
                          {paymentMethod.title}
                        </p>

                        <p className="text-xs text-muted-foreground truncate">
                          {isWallet
                            ? `Saldo de teste: ${walletBalance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`
                            : paymentMethod.description}
                        </p>

                        {isWallet &&
                          !walletAvailable && (
                            <p className="text-[10px] text-red-500 mt-1 font-semibold">
                              Saldo insuficiente
                            </p>
                          )}

                        {isCard &&
                          paymentMethod.lastFour && (
                            <p className="text-[10px] text-muted-foreground mt-1">
                              Cartão terminado em{" "}
                              {paymentMethod.lastFour}
                            </p>
                          )}

                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          selected
                            ? "border-primary bg-primary"
                            : "border-border"
                        }`}
                      >

                        {selected && (
                          <Check
                            size={10}
                            className="text-white"
                            aria-hidden="true"
                          />
                        )}

                      </div>

                    </button>
                  );
                }
              )}

            </div>

          )}

        </div>

        {/* ===================================================
            NOVO CARTÃO
        =================================================== */}

        {tipoMetodo === "card" &&
          exigeDadosNovoCartao && (

          <div className="bg-card rounded-3xl border border-border p-4 space-y-3">

            <div>

              <p className="text-sm font-bold text-foreground">
                Dados do cartão
              </p>

              <p className="text-[11px] text-muted-foreground mt-0.5">
                Informe os dados do cartão para este pagamento.
              </p>

            </div>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              value={numeroCartaoFormatado}
              onChange={(e) =>
                setCardNumber(
                  e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 16)
                )
              }
              placeholder="Número do cartão"
              disabled={isProcessing}
              className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary disabled:opacity-60"
            />

            <div className="grid grid-cols-2 gap-3">

              <input
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={validadeFormatada}
                onChange={(e) =>
                  setCardExpiry(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 4)
                  )
                }
                placeholder="MM/AA"
                disabled={isProcessing}
                className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary disabled:opacity-60"
              />

              <input
                type="password"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={cvvFormatado}
                onChange={(e) =>
                  setCardCvv(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 4)
                  )
                }
                placeholder="CVV"
                disabled={isProcessing}
                className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary disabled:opacity-60"
              />

            </div>

            {cardNumber.length > 0 &&
              numeroCartaoLimpo.length < 16 && (
                <p className="text-[10px] text-red-500">
                  Digite os 16 números do cartão.
                </p>
              )}

            {cardExpiry.length > 0 &&
              (!validadeValida ||
                validadeLimpa.length < 4) && (
                <p className="text-[10px] text-red-500">
                  Informe uma validade válida no formato MM/AA.
                </p>
              )}

            {cardCvv.length > 0 &&
              cvvLimpo.length < 3 && (
                <p className="text-[10px] text-red-500">
                  Informe o CVV.
                </p>
              )}

          </div>
        )}

        {/* ===================================================
            MÉTODO SELECIONADO
        =================================================== */}

        {metodoAtual && (

          <div className="flex items-center gap-2 rounded-2xl bg-muted/60 border border-border p-3">

            <CheckCircle
              size={15}
              className="text-primary flex-shrink-0"
              aria-hidden="true"
            />

            <p className="text-[11px] text-muted-foreground">

              Método selecionado:{" "}

              <span className="font-bold text-foreground">
                {metodoAtual.title}
              </span>

            </p>

          </div>

        )}

        {/* ===================================================
            SEGURANÇA
        =================================================== */}

        <div className="flex items-start gap-2.5 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 rounded-2xl p-3.5">

          <Shield
            size={14}
            className="text-blue-600 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />

          <p className="text-[11px] text-blue-700 dark:text-blue-300 leading-relaxed">
            O pagamento acontece dentro do AurenService.
            Os dados financeiros do cliente não são
            exibidos ao prestador.
          </p>

        </div>

        {/* ===================================================
            CONFIRMAR
        =================================================== */}

        <button
          type="button"
          onClick={confirmarPagamento}
          disabled={
            !pagamentoPodeSerConfirmado ||
            isProcessing
          }
          className={`w-full py-4 rounded-2xl font-bold text-base shadow-lg transition-all ${
            pagamentoPodeSerConfirmado &&
            !isProcessing
              ? "bg-primary text-primary-foreground active:scale-[0.98]"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          {isProcessing
            ? "Processando..."
            : !metodoAtual
            ? "Cadastre uma forma de pagamento"
            : tipoMetodo === "wallet" &&
              !walletAvailable
            ? "Saldo insuficiente"
            : `Confirmar pagamento · ${total.toLocaleString(
                "pt-BR",
                {
                  style: "currency",
                  currency: "BRL",
                }
              )}`}
        </button>

      </div>
    </div>
  );
}
function PaySuccessScreen({
  proId,
  serviceName,
  totalAmount,
  onHome,
  onHistory,
  onBackToChat,
}: {
  proId: number;
  serviceName: string;
  totalAmount: number;
  onHome: () => void;
  onHistory?: () => void;
  onBackToChat: () => void;
}) {
  const pro = PROFESSIONALS.find(
    (professional) => professional.id === proId
  );

  const valorPago = Math.max(
    0,
    Number(totalAmount) || 0
  );

  const identificador =
    `AUR-${Date.now().toString().slice(-6)}`;

  if (!pro) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 bg-background text-center">

        <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center">
          <AlertTriangle
            size={34}
            className="text-red-600 dark:text-red-400"
            aria-hidden="true"
          />
        </div>

        <h1 className="text-xl font-extrabold text-foreground mt-5">
          Não foi possível concluir
        </h1>

        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Os dados do profissional não foram encontrados.
        </p>

        <button
          type="button"
          onClick={onHome}
          className="mt-6 w-full bg-primary text-primary-foreground py-4 rounded-2xl font-bold active:scale-[0.98] transition-all"
        >
          Voltar ao início
        </button>

      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 bg-background overflow-y-auto">

      <button
        type="button"
        onClick={onBackToChat}
        className="absolute left-4 top-14 z-20 flex h-10 w-10 items-center justify-center rounded-2xl bg-muted text-foreground active:scale-95 transition-all"
        aria-label="Voltar para conversa"
      >
        <ArrowLeft size={19} />
      </button>

      {/* =====================================================
          ÍCONE DE SUCESSO
      ===================================================== */}

      <motion.div
        initial={{
          scale: 0.5,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
        }}
        className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-950/30 flex items-center justify-center mb-6"
      >
        <CheckCircle
          size={44}
          className="text-green-600 dark:text-green-400"
          aria-hidden="true"
        />
      </motion.div>

      {/* =====================================================
          TÍTULO
      ===================================================== */}

      <h1
        className="text-2xl font-extrabold text-foreground text-center mb-2"
        style={{
          fontFamily:
            "'Plus Jakarta Sans', sans-serif",
        }}
      >
        Pagamento confirmado!
      </h1>

      <p className="text-muted-foreground text-sm text-center leading-relaxed max-w-sm">
        Sua contratação foi registrada e o profissional poderá acompanhar o serviço pelo AurenService.
      </p>

      {/* =====================================================
          RESUMO
      ===================================================== */}

      <div className="w-full bg-card rounded-3xl border border-border p-4 mt-6 space-y-3">

        {/* =================================================
            SERVIÇO
        ================================================= */}

        <div className="flex justify-between gap-4">

          <span className="text-sm text-muted-foreground">
            Serviço
          </span>

          <span className="text-sm font-bold text-foreground text-right">
            {serviceName}
          </span>

        </div>

        {/* =================================================
            PROFISSIONAL
        ================================================= */}

        <div className="flex justify-between gap-4">

          <span className="text-sm text-muted-foreground">
            Profissional
          </span>

          <span className="text-sm font-bold text-foreground text-right">
            {pro.name}
          </span>

        </div>

        {/* =================================================
            VALOR PAGO
        ================================================= */}

        <div className="flex justify-between gap-4">

          <span className="text-sm text-muted-foreground">
            Total pago
          </span>

          <span className="text-sm font-extrabold text-green-600 dark:text-green-400">
            {valorPago.toLocaleString(
              "pt-BR",
              {
                style: "currency",
                currency: "BRL",
              }
            )}
          </span>

        </div>

        {/* =================================================
            IDENTIFICADOR
        ================================================= */}

        <div className="flex justify-between gap-4 pt-3 border-t border-border">

          <span className="text-sm text-muted-foreground">
            Contratação
          </span>

          <span className="text-xs font-bold text-foreground text-right">
            #{identificador}
          </span>

        </div>

      </div>

      {/* =====================================================
          STATUS
      ===================================================== */}

      <div className="w-full mt-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 p-3.5">

        <div className="flex items-start gap-2.5">

          <CheckCircle
            size={15}
            className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />

          <div>

            <p className="text-xs font-extrabold text-blue-700 dark:text-blue-300">
              Contratação registrada
            </p>

            <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5 leading-relaxed">
              Você poderá acompanhar o serviço e consultar os detalhes no histórico.
            </p>

          </div>

        </div>

      </div>

      {/* =====================================================
          AÇÕES
      ===================================================== */}

      <div className="w-full mt-6 space-y-2.5">

        {onHistory && (
          <button
            type="button"
            onClick={onHistory}
            className="w-full border-2 border-primary text-primary py-4 rounded-2xl font-bold active:scale-[0.98] transition-all"
          >
            Ver histórico
          </button>
        )}

        <button
          type="button"
          onClick={onHome}
          className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-bold active:scale-[0.98] transition-all"
        >
          Voltar ao início
        </button>

      </div>

    </div>
  );
}
function ClientHistoryScreen({
  onNav,
}: {
  onNav?: (screen: Screen) => void;
}) {
  const [tab, setTab] = useState<
    "todos" | "concluido" | "cancelado"
  >("todos");

  const [detalheId, setDetalheId] =
    useState<number | null>(null);

  const itemDetalhe =
    detalheId !== null
      ? HISTORY_ITEMS.find((item) => item.id === detalheId) ?? null
      : null;

  const filtered =
    tab === "todos"
      ? HISTORY_ITEMS
      : HISTORY_ITEMS.filter(
          (item) => item.status === tab
        );

  const abrirDetalhes = (id: number) => {
    setDetalheId(id);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="px-4 pt-6 pb-4 flex-shrink-0">

        <div className="flex items-center gap-3 mb-4">

          <button
            type="button"
            onClick={() =>
              onNav?.("userProfile")
            }
            aria-label="Voltar"
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft
              className="w-5 h-5"
              aria-hidden="true"
            />
          </button>

          <div>

            <h1
              className="text-2xl font-extrabold text-foreground"
              style={{
                fontFamily:
                  "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Histórico
            </h1>

            <p className="text-xs text-muted-foreground mt-1">
              Consulte seus serviços e pagamentos anteriores.
            </p>

          </div>

        </div>

        {/* FILTROS */}

        <div className="flex gap-2 mt-4 overflow-x-auto">

          {[
            {
              key: "todos" as const,
              label: "Todos",
            },
            {
              key: "concluido" as const,
              label: "Concluídos",
            },
            {
              key: "cancelado" as const,
              label: "Cancelados",
            },
          ].map(({ key, label }) => {

            const active =
              tab === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setTab(key)
                }
                aria-pressed={active}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}

        </div>

      </div>


      {/* =====================================================
          LISTA
      ===================================================== */}

      <div
        className="flex-1 overflow-y-auto px-4 pb-24"
        style={{
          scrollbarWidth: "none",
        }}
      >

        {filtered.length > 0 ? (

          <div className="space-y-3">

            {filtered.map((item) => {

              const concluido =
                item.status === "concluido";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    abrirDetalhes(
                      item.id
                    )
                  }
                  className="w-full text-left bg-card rounded-3xl border border-border p-4 shadow-sm active:scale-[0.99] transition-all"
                >

                  {/* TOPO */}

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p className="font-bold text-sm text-foreground truncate">
                        {item.pro}
                      </p>

                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {item.service}
                      </p>

                    </div>

                    <span
                      className={`flex-shrink-0 text-[10px] font-bold px-2.5 py-1.5 rounded-full ${
                        concluido
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {concluido
                        ? "Concluído"
                        : "Cancelado"}
                    </span>

                  </div>


                  {/* INFORMAÇÕES */}

                  <div className="flex items-center justify-between gap-3 mt-3">

                    <div className="flex items-center gap-1.5 min-w-0">

                      <Calendar
                        size={11}
                        className="text-muted-foreground flex-shrink-0"
                        aria-hidden="true"
                      />

                      <span className="text-xs text-muted-foreground truncate">
                        {item.date}
                      </span>

                    </div>

                    <span className="text-sm font-extrabold text-primary flex-shrink-0">
                      {item.price}
                    </span>

                  </div>


                  {/* TAXA / VALOR LÍQUIDO */}

                  <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-border">

                    <div className="min-w-0">

                      <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">
                        Taxa AurenService (7%)
                      </p>

                      <p className="text-xs font-semibold text-foreground mt-0.5">
                        {item.fee}
                      </p>

                    </div>

                    <div className="text-right flex-shrink-0">

                      <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">
                        Valor líquido
                      </p>

                      <p className="text-xs font-extrabold text-foreground mt-0.5">
                        {item.net}
                      </p>

                    </div>

                  </div>


                  {/* AVALIAÇÃO */}

                  {item.rating > 0 && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">

                      <StarRow
                        rating={Number(
                          item.rating
                        )}
                      />

                      <span className="text-xs font-bold text-foreground">
                        {Number(
                          item.rating
                        ).toFixed(1)}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        sua avaliação
                      </span>

                    </div>
                  )}


                  {/* INDICADOR */}

                  <div className="flex items-center justify-end mt-3">

                    <span className="text-[10px] font-bold text-primary flex items-center gap-1">

                      Ver detalhes

                      <ChevronRight
                        size={13}
                        aria-hidden="true"
                      />

                    </span>

                  </div>

                </button>
              );
            })}

          </div>

        ) : (

          /* ESTADO VAZIO */

          <div className="rounded-3xl border border-border bg-card p-8 text-center">

            <div className="w-14 h-14 rounded-2xl bg-muted mx-auto flex items-center justify-center">

              <History
                size={22}
                className="text-muted-foreground"
                aria-hidden="true"
              />

            </div>

            <p className="mt-3 text-sm font-extrabold text-foreground">
              Nenhum serviço encontrado
            </p>

            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Não há registros nessa categoria do histórico.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}

function ClientMessagesScreen({
  onChat,
}: {
  onChat: (id: number) => void;
}) {
  const convs = PROFESSIONALS.slice(0, 4).map(
    (professional, index) => ({
      ...professional,

      lastMsg: [
        "Até amanhã!",
        "Vou levar o material.",
        "Aguardo confirmação.",
        "Às 9h estarei aí.",
      ][index],

      time: [
        "14:31",
        "11:20",
        "Ontem",
        "Seg",
      ][index],

      unread: [0, 2, 0, 1][index],
    })
  );

  const totalUnread = convs.reduce(
    (total, conversation) =>
      total + conversation.unread,
    0
  );

  return (
    <div className="absolute inset-0 flex flex-col bg-background">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="px-4 pt-14 pb-4 flex-shrink-0">

        <div className="flex items-end justify-between gap-3">

          <div className="min-w-0">

            <h1
              className="text-2xl font-extrabold text-foreground"
              style={{
                fontFamily:
                  "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Mensagens
            </h1>

            <p className="text-xs text-muted-foreground mt-1">
              Converse com profissionais sobre seus serviços.
            </p>

          </div>

          {totalUnread > 0 && (
            <span className="flex-shrink-0 rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold text-primary-foreground">
              {totalUnread}{" "}
              {totalUnread === 1
                ? "não lida"
                : "não lidas"}
            </span>
          )}

        </div>

      </div>

      {/* =====================================================
          CONVERSAS
      ===================================================== */}

      <div className="flex-1 overflow-y-auto px-4 pb-24">

        {convs.length > 0 ? (

          <div className="space-y-2">

            {convs.map((conversation) => {

              const hasUnread =
                conversation.unread > 0;

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() =>
                    onChat(conversation.id)
                  }
                  className={`w-full flex items-center gap-3 p-3.5 rounded-3xl border text-left transition-all active:scale-[0.99] ${
                    hasUnread
                      ? "bg-primary/5 border-primary/20"
                      : "bg-card border-border"
                  }`}
                  aria-label={`Abrir conversa com ${conversation.name}`}
                >

                  {/* FOTO */}

                  <div className="relative flex-shrink-0">

                    <img
                      src={conversation.photo}
                      alt={`Foto de ${conversation.name}`}
                      className="w-12 h-12 rounded-2xl object-cover"
                    />

                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${
                        conversation.available
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                      aria-hidden="true"
                    />

                  </div>

                  {/* INFORMAÇÕES */}

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center justify-between gap-3">

                      <p
                        className={`text-sm truncate ${
                          hasUnread
                            ? "font-extrabold text-foreground"
                            : "font-bold text-foreground"
                        }`}
                      >
                        {conversation.name}
                      </p>

                      <span
                        className={`flex-shrink-0 text-[10px] ${
                          hasUnread
                            ? "font-bold text-primary"
                            : "text-muted-foreground"
                        }`}
                      >
                        {conversation.time}
                      </span>

                    </div>

                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                      {conversation.category}
                    </p>

                    <p
                      className={`text-xs truncate mt-1 ${
                        hasUnread
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {conversation.lastMsg}
                    </p>

                  </div>

                  {/* NÃO LIDAS + SETA */}

                  <div className="flex items-center gap-2 flex-shrink-0">

                    {hasUnread && (
                      <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-extrabold flex items-center justify-center">
                        {conversation.unread > 9
                          ? "9+"
                          : conversation.unread}
                      </span>
                    )}

                    <ChevronRight
                      size={15}
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />

                  </div>

                </button>
              );
            })}

          </div>

        ) : (

          /* =================================================
             ESTADO VAZIO
          ================================================= */

          <div className="rounded-3xl border border-border bg-card p-8 text-center">

            <div className="w-14 h-14 rounded-2xl bg-muted mx-auto flex items-center justify-center">

              <MessageCircle
                size={22}
                className="text-muted-foreground"
                aria-hidden="true"
              />

            </div>

            <p className="mt-3 text-sm font-extrabold text-foreground">
              Você ainda não tem conversas
            </p>

            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Quando você conversar com um profissional,
              suas mensagens aparecerão aqui.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}
function UserProfileScreen({
  onSettings,
  onNav,
  clientProfile,
}: {
  onSettings: () => void;
  onNav: (s: Screen) => void;
  clientProfile: ClientProfile;
}) {
  const [showMoreHistory, setShowMoreHistory] =
    useState(false);

  const [profilePhoto, setProfilePhoto] = useState(() => {
    if (typeof window === "undefined") {
      return "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&h=200&fit=crop&auto=format";
    }

    return (
      window.localStorage.getItem("aurenservice-client-photo") ||
      "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&h=200&fit=crop&auto=format"
    );
  });

  const alterarFoto = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultado = typeof reader.result === "string" ? reader.result : "";
      if (!resultado) return;

      setProfilePhoto(resultado);
      try {
        window.localStorage.setItem("aurenservice-client-photo", resultado);
      } catch {
        // Se o navegador bloquear o armazenamento, a foto continua válida nesta sessão.
      }
    };
    reader.readAsDataURL(file);
  };

  /*
    Mock visual temporário.

    IMPORTANTE:
    Esse histórico deverá ser substituído posteriormente
    pelo mesmo estado/base de contratações usado no
    ClientHistoryScreen, evitando duas fontes diferentes.
  */
  const historico = [
    {
      id: 1,
      service: "Instalação elétrica",
      professional: "João da Silva",
      date: "15/07/2026",
      value: "R$ 300,00",
      status: "Concluído",
    },
    {
      id: 2,
      service: "Manutenção de freezer",
      professional: "Carlos Refrigeração",
      date: "10/07/2026",
      value: "R$ 250,00",
      status: "Concluído",
    },
    {
      id: 3,
      service: "Pintura interna",
      professional: "Marcos Pinturas",
      date: "03/07/2026",
      value: "R$ 480,00",
      status: "Concluído",
    },
  ];

  const historicoExibido = showMoreHistory
    ? historico
    : historico.slice(0, 2);


  return (
    <div
      className="absolute inset-0 flex flex-col bg-background overflow-y-auto"
      style={{
        paddingBottom: "90px",
        scrollbarWidth: "none",
      }}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <section
        className="relative overflow-hidden rounded-b-[34px]"
        style={{
          background:
            "linear-gradient(145deg, #0F2A6B 0%, #1D4ED8 52%, #38BDF8 100%)",
        }}
      >

        <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/10" />

        <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-cyan-300/10" />

        <div className="relative z-10 px-5 pt-14 pb-7">

          {/* TOPO */}

          <div className="flex items-start justify-between gap-4">

            <div className="min-w-0">

              <p className="text-blue-200 text-[10px] font-extrabold uppercase tracking-[0.2em]">
                AurenService
              </p>

              <h1
                className="text-[26px] leading-tight font-extrabold text-white mt-1"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Meu Perfil
              </h1>

              <p className="text-blue-100/80 text-xs mt-1">
                Gerencie sua conta e sua experiência
              </p>

            </div>

            <button
              type="button"
              onClick={onSettings}
              className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center active:scale-95 transition-all flex-shrink-0"
              aria-label="Configurações"
            >
              <Settings
                size={19}
                className="text-white"
                aria-hidden="true"
              />
            </button>

          </div>

          {/* =================================================
              PERFIL
          ================================================= */}

          <div className="mt-6 flex items-center gap-4">

            <div className="relative flex-shrink-0">

              <img
                src={profilePhoto}
                alt={`Foto do perfil de ${clientProfile.name || "Cliente"}`}
                className="w-[82px] h-[82px] rounded-[26px] object-cover border-2 border-white/30 shadow-xl"
              />

              <input
                id="client-profile-photo"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  alterarFoto(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />

              <label
                htmlFor="client-profile-photo"
                className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-white flex items-center justify-center shadow-lg active:scale-95 transition-all cursor-pointer"
                aria-label="Editar foto do perfil"
              >
                <Edit3
                  size={13}
                  className="text-blue-600"
                  aria-hidden="true"
                />
              </label>

            </div>

            <div className="flex-1 min-w-0">

              <h2 className="text-white text-xl font-extrabold truncate">
                {clientProfile.name || "Cliente"}
              </h2>

              <p className="text-blue-100 text-sm truncate mt-0.5">
                {clientProfile.email || "E-mail não informado"}
              </p>

              <p className="text-blue-200 text-[10px] mt-2">
                Conta criada em {new Date(clientProfile.createdAt).toLocaleDateString("pt-BR", {
                  month: "short",
                  year: "numeric",
                })}
              </p>

            </div>

          </div>

          {/* =================================================
              RESUMO
          ================================================= */}

          <div className="grid grid-cols-3 gap-2 mt-5">

            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">

              <p className="text-white text-base font-extrabold">
                12
              </p>

              <p className="text-blue-200 text-[9px] mt-0.5">
                Serviços
              </p>

            </div>

            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">

              <p className="text-white text-base font-extrabold">
                R$ 2,1k
              </p>

              <p className="text-blue-200 text-[9px] mt-0.5">
                Gastos
              </p>

            </div>

            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">

              <div className="flex items-center justify-center gap-1">

                <Star
                  size={12}
                  className="text-yellow-300 fill-yellow-300"
                  aria-hidden="true"
                />

                <p className="text-white text-base font-extrabold">
                  4.9
                </p>

              </div>

              <p className="text-blue-200 text-[9px] mt-0.5">
                Avaliações
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <main className="px-4 pt-5 pb-6">

        {/* =================================================
            MINHA CONTA
        ================================================= */}

        <div className="flex items-center justify-between mb-3 px-1">

          <div>

            <h2
              className="text-sm font-extrabold text-foreground"
              style={{
                fontFamily:
                  "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Minha conta
            </h2>

            <p className="text-[11px] text-muted-foreground mt-0.5">
              Dados e preferências
            </p>

          </div>

        </div>

        <div className="space-y-3">

          {/* DADOS PESSOAIS */}

          <button
            type="button"
            onClick={() =>
              onNav("privacySecurity")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center flex-shrink-0">

              <User
                size={18}
                className="text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Dados pessoais
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Nome, e-mail e telefone
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />

          </button>

          {/* ENDEREÇOS */}

          <button
            type="button"
            onClick={() =>
              onNav("clientAddresses")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center flex-shrink-0">

              <MapPin
                size={18}
                className="text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Meus endereços
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Casa, trabalho e outros locais
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

          {/* PAGAMENTOS */}

          <button
            type="button"
            onClick={() =>
              onNav("paymentMethods")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-violet-100 dark:bg-violet-950/40 flex items-center justify-center flex-shrink-0">

              <CreditCard
                size={18}
                className="text-violet-600 dark:text-violet-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Formas de pagamento
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Cartões e métodos salvos
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

          {/* NOTAS FISCAIS */}

          <button
            type="button"
            onClick={() =>
              onNav("clientInvoices")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center flex-shrink-0">

              <FileText
                size={18}
                className="text-red-600 dark:text-red-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Notas fiscais
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Consulte os documentos dos serviços contratados
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />

          </button>

          <button type="button" onClick={() => onNav("clientRefunds")} className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center flex-shrink-0">
              <History size={18} className="text-amber-700 dark:text-amber-400" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground">Meus reembolsos</p>
              <p className="text-xs text-muted-foreground mt-0.5">Saiba como o dinheiro volta para você</p>
            </div>
            <ChevronRight size={17} className="text-muted-foreground" aria-hidden="true" />
          </button>

          <button type="button" onClick={() => onNav("helpCenter")} className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center flex-shrink-0">
              <BookOpen size={18} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground">Ajuda e tutorial</p>
              <p className="text-xs text-muted-foreground mt-0.5">Aprenda a usar o AurenService</p>
            </div>
            <ChevronRight size={17} className="text-muted-foreground" aria-hidden="true" />
          </button>

          {/* CONFIGURAÇÕES */}

          <button
            type="button"
            onClick={onSettings}
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">

              <Settings
                size={18}
                className="text-slate-600 dark:text-slate-300"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Configurações
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Preferências e conta
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

        </div>

        {/* =================================================
            MINHA ATIVIDADE
        ================================================= */}

        <div className="flex items-center justify-between mt-8 mb-3 px-1">

          <div>

            <h2
              className="text-sm font-extrabold text-foreground"
              style={{
                fontFamily:
                  "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Minha atividade
            </h2>

            <p className="text-[11px] text-muted-foreground mt-0.5">
              Tudo que você já fez no AurenService
            </p>

          </div>

        </div>

        <div className="space-y-3">

          {/* SERVIÇOS */}

          <button
            type="button"
            onClick={() =>
              onNav("clientHistory")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center flex-shrink-0">

              <History
                size={18}
                className="text-orange-600 dark:text-orange-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1">

              <p className="text-sm font-bold text-foreground">
                Meus serviços
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Veja todos os serviços contratados
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

          {/* CONVERSAS */}

          <button
            type="button"
            onClick={() =>
              onNav("clientMessages")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-cyan-100 dark:bg-cyan-950/40 flex items-center justify-center flex-shrink-0">

              <MessageCircle
                size={18}
                className="text-cyan-600 dark:text-cyan-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1">

              <p className="text-sm font-bold text-foreground">
                Minhas conversas
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Fale com seus prestadores
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

                   {/* FAVORITOS */}

          <button
            type="button"
            onClick={() =>
              onNav("clientFavorites")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.99] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center flex-shrink-0">

              <Heart
                size={18}
                className="text-pink-600 dark:text-pink-400"
                aria-hidden="true"
              />

            </div>

            <div className="flex-1">

              <p className="text-sm font-bold text-foreground">
                Favoritos
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Profissionais que você salvou
              </p>

            </div>

            <ChevronRight
              size={17}
              className="text-muted-foreground"
              aria-hidden="true"
            />

          </button>

        </div>   {/* <-- FALTAVA ESTE */}

        {/* =================================================
            HISTÓRICO RECENTE
        ================================================= */}

        <div className="mt-8">

          <div className="flex items-center justify-between mb-3 px-1">

            <div>

              <h2
                className="text-sm font-extrabold text-foreground"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Histórico recente
              </h2>

              <p className="text-[11px] text-muted-foreground mt-0.5">
                Seus últimos serviços
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                onNav("clientHistory")
              }
              className="text-xs font-bold text-primary"
            >
              Ver tudo
            </button>

          </div>

          <div className="rounded-[26px] border border-border bg-card p-4 shadow-sm">

            <div className="space-y-3">

              {historicoExibido.map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3"
                  >

                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center flex-shrink-0">

                      <CheckCircle
                        size={17}
                        className="text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />

                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-xs font-bold text-foreground truncate">
                        {item.service}
                      </p>

                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                        {item.professional}
                      </p>

                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {item.date}
                      </p>

                    </div>

                    <div className="text-right flex-shrink-0">

                      <p className="text-xs font-extrabold text-foreground">
                        {item.value}
                      </p>

                      <p className="text-[9px] text-emerald-600 font-bold mt-0.5">
                        {item.status}
                      </p>

                    </div>

                  </div>
                )
              )}

            </div>

            {historico.length > 2 && (
              <button
                type="button"
                onClick={() =>
                  setShowMoreHistory(
                    (prev) => !prev
                  )
                }
                className="w-full mt-4 rounded-2xl bg-muted/50 py-3 text-xs font-bold text-primary"
              >
                {showMoreHistory
                  ? "Mostrar menos"
                  : "Mostrar mais"}
              </button>
            )}

          </div>

        </div>

        {/* =================================================
            SEGURANÇA
        ================================================= */}

        <div className="mt-8">

          <div className="flex items-center gap-2 mb-3 px-1">

            <Shield
              size={14}
              className="text-primary"
              aria-hidden="true"
            />

            <h2 className="text-sm font-extrabold text-foreground">
              Privacidade e segurança
            </h2>

          </div>

          <button
            type="button"
            onClick={onSettings}
            className="w-full rounded-[24px] border border-blue-100 bg-blue-50 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 text-left active:scale-[0.99] transition-all"
          >

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">

                <ShieldCheck
                  size={17}
                  className="text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />

              </div>

              <div className="flex-1">

                <p className="text-sm font-bold text-blue-900 dark:text-blue-100">
                  Gerencie sua segurança
                </p>

                <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5 leading-relaxed">
                  Acesse as configurações para gerenciar privacidade, segurança e conta.
                </p>

              </div>

              <ChevronRight
                size={16}
                className="text-blue-500"
                aria-hidden="true"
              />

            </div>

          </button>

        </div>

      </main>

    </div>
  );
}
function ProviderProfileScreen({
  providerProfile,
  onSettings,
  onNav,
}: {
  providerProfile: {
    name: string;
    category: string;
    photo: string;
    rating: number;
    completedJobs: number;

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

    acceptsEmergency: boolean;
    acceptsTravel: boolean;
    activeProfile: boolean;
  };

  onSettings: () => void;
  onNav: (s: Screen) => void;
}) {
  const nome =
    providerProfile.name.trim() || "Seu nome";

  const categoria =
    providerProfile.category.trim() ||
    "Profissional";

  const foto =
    providerProfile.photo.trim();

  const rating = Number(
    providerProfile.rating ?? 0
  );

  const completedJobs = Number(
    providerProfile.completedJobs ?? 0
  );

  return (
    <div
      className="absolute inset-0 bg-background overflow-y-auto"
      style={{
        paddingBottom: "100px",
        scrollbarWidth: "none",
      }}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <section
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, #0f1f4d 0%, #173b9e 48%, #2563eb 100%)",
        }}
      >

        {/* DECORAÇÕES */}

        <div className="absolute -top-24 -right-20 w-64 h-64 rounded-full bg-blue-400/20" />

        <div className="absolute -bottom-32 -left-24 w-72 h-72 rounded-full bg-indigo-400/15" />

        <div className="absolute top-24 right-20 w-3 h-3 rounded-full bg-white/20" />

        <div className="absolute top-40 right-10 w-2 h-2 rounded-full bg-cyan-300/30" />

        <div className="absolute bottom-20 left-10 w-2 h-2 rounded-full bg-white/20" />

        <div className="relative z-10 px-5 pt-7 pb-7">

          {/* =================================================
              TOPO
          ================================================= */}

          <div className="flex items-start justify-between gap-4">

            <div className="min-w-0">

              <p className="text-blue-200 text-[10px] font-extrabold uppercase tracking-[0.2em]">
                AurenService
              </p>

              <h1
                className="text-[27px] leading-tight font-extrabold text-white mt-1"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Meu Perfil
              </h1>

              <p className="text-blue-100/75 text-xs mt-1">
                Gerencie sua conta profissional
              </p>

            </div>

            <button
              type="button"
              onClick={onSettings}
              aria-label="Abrir configurações"
              className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center shadow-lg active:scale-95 transition-all flex-shrink-0"
            >
              <Settings
                size={20}
                className="text-white"
                aria-hidden="true"
              />
            </button>

          </div>

          {/* =================================================
              PERFIL
          ================================================= */}

          <div className="mt-6 rounded-[28px] bg-white/10 border border-white/20 backdrop-blur-xl p-4 shadow-2xl">

            <div className="flex items-center gap-4">

              {/* FOTO */}

              <div className="relative flex-shrink-0">

                {foto ? (
                  <img
                    src={foto}
                    alt={`Foto de ${nome}`}
                    className="w-[76px] h-[76px] rounded-[23px] object-cover border-2 border-white/40 shadow-xl"
                  />
                ) : (
                  <div className="w-[76px] h-[76px] rounded-[23px] bg-white/15 border-2 border-white/30 flex items-center justify-center shadow-xl">
                    <User
                      size={32}
                      className="text-white/80"
                      aria-hidden="true"
                    />
                  </div>
                )}

                <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 border-[3px] border-[#173b9e] flex items-center justify-center shadow-lg">
                  <CheckCircle
                    size={14}
                    className="text-white"
                    aria-hidden="true"
                  />
                </div>

              </div>

              {/* INFORMAÇÕES */}

              <div className="flex-1 min-w-0">

                <h2 className="text-white text-lg font-extrabold truncate">
                  {nome}
                </h2>

                <p className="text-blue-100 text-sm mt-0.5 truncate">
                  {categoria}
                </p>

                <div className="flex items-center gap-2 mt-2">

                  <div className="flex items-center gap-1">

                    <Star
                      size={14}
                      className="text-yellow-300 fill-yellow-300"
                      aria-hidden="true"
                    />

                    <span className="text-white text-xs font-extrabold">
                      {rating.toFixed(1)}
                    </span>

                  </div>

                  <span className="text-blue-200 text-xs">
                    •
                  </span>

                  <span className="text-blue-100 text-xs">
                    {completedJobs} serviços
                  </span>

                </div>

                <div className="flex items-center gap-1.5 mt-2">

                  <span
                    className={`w-2 h-2 rounded-full ${
                      providerProfile.activeProfile
                        ? "bg-emerald-400"
                        : "bg-slate-400"
                    }`}
                  />

                  <span className="text-[10px] font-semibold text-blue-100">
                    {providerProfile.activeProfile
                      ? "Perfil ativo"
                      : "Perfil inativo"}
                  </span>

                </div>

              </div>

            </div>

            {/* =================================================
                ESTATÍSTICAS
            ================================================= */}

            <div className="grid grid-cols-2 gap-2.5 mt-4">

              <div className="rounded-2xl bg-black/10 border border-white/10 p-3">

                <div className="flex items-center gap-2.5">

                  <div className="w-9 h-9 rounded-xl bg-yellow-400/15 flex items-center justify-center">

                    <Star
                      size={15}
                      className="text-yellow-300 fill-yellow-300"
                      aria-hidden="true"
                    />

                  </div>

                  <div>

                    <p className="text-blue-200 text-[9px] font-semibold">
                      Avaliação
                    </p>

                    <p className="text-white text-sm font-extrabold">
                      {rating.toFixed(1)}
                    </p>

                  </div>

                </div>

              </div>

              <div className="rounded-2xl bg-black/10 border border-white/10 p-3">

                <div className="flex items-center gap-2.5">

                  <div className="w-9 h-9 rounded-xl bg-emerald-400/15 flex items-center justify-center">

                    <CheckCircle
                      size={15}
                      className="text-emerald-300"
                      aria-hidden="true"
                    />

                  </div>

                  <div>

                    <p className="text-blue-200 text-[9px] font-semibold">
                      Serviços
                    </p>

                    <p className="text-white text-sm font-extrabold">
                      {completedJobs}
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <main className="px-4 pt-5">

        <div className="space-y-3">

          {/* EDITAR PERFIL */}

          <button
            type="button"
            onClick={() =>
              onNav("editarPerfilPrestador")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center flex-shrink-0">
              <Edit3
                size={18}
                className="text-blue-600 dark:text-blue-400"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Editar perfil
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Atualize seus dados e informações
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground group-hover:translate-x-0.5 transition-transform"
            />

          </button>

          {/* ESTATÍSTICAS */}

          <button
            type="button"
            onClick={() =>
              onNav("estatisticas")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-violet-100 dark:bg-violet-950/40 flex items-center justify-center flex-shrink-0">
              <BarChart2
                size={18}
                className="text-violet-600 dark:text-violet-400"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Estatísticas
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Veja o desempenho dos seus serviços
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground"
            />

          </button>

          {/* GANHOS */}

          <button
            type="button"
            onClick={() =>
              onNav("provEarnings")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center flex-shrink-0">
              <DollarSign
                size={18}
                className="text-emerald-600 dark:text-emerald-400"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Ganhos e comissões
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Acompanhe seus ganhos e extratos
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground"
            />

          </button>

          {/* NOTAS FISCAIS */}

          <button
            type="button"
            onClick={() =>
              onNav("provInvoices")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center flex-shrink-0">
              <FileText
                size={18}
                className="text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Notas fiscais
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Consulte os documentos dos serviços prestados
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />

          </button>

          {/* AGENDA */}

          <button
            type="button"
            onClick={() =>
              onNav("provCalendar")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center flex-shrink-0">
              <Calendar
                size={18}
                className="text-orange-600 dark:text-orange-400"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Agenda de serviços
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Organize seus atendimentos
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground"
            />

          </button>

          {/* CRIAR PUBLICAÇÃO */}

          <button
            type="button"
            onClick={() =>
              onNav("provNewPost")
            }
            className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
          >

            <div className="w-11 h-11 rounded-2xl bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center flex-shrink-0">
              <Plus
                size={18}
                className="text-pink-600 dark:text-pink-400"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-bold text-foreground">
                Apresentar meus serviços
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                Publique trabalhos na vitrine vista pelos clientes
              </p>

            </div>

            <ChevronRight
              size={18}
              className="text-muted-foreground"
            />

          </button>

        </div>

        {/* =================================================
            CONFIGURAÇÕES
        ================================================= */}

        <section className="pt-8 pb-6">

          <div className="flex items-center gap-3 mb-4 px-1">

            <div className="h-px flex-1 bg-border" />

            <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-[0.18em]">
              Configurações
            </span>

            <div className="h-px flex-1 bg-border" />

          </div>

          <div className="space-y-3">

            {/* RECEBIMENTO */}

            <button
              type="button"
              onClick={() =>
                onNav("receivingMethods")
              }
              className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] px-4 py-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
            >

              <div className="w-11 h-11 rounded-2xl bg-cyan-100 dark:bg-cyan-950/40 flex items-center justify-center flex-shrink-0">
                <Landmark
                  size={19}
                  className="text-cyan-600 dark:text-cyan-400"
                />
              </div>

              <div className="flex-1 min-w-0">

                <p className="text-sm font-bold text-foreground">
                  Formas de recebimento
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Conta bancária e dados para receber
                </p>

              </div>

              <ChevronRight
                size={18}
                className="text-muted-foreground"
              />

            </button>

            {/* REEMBOLSOS AO CLIENTE */}

            <button
              type="button"
              onClick={() => onNav("provRefunds")}
              className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] px-4 py-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
            >
              <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center flex-shrink-0">
                <History size={19} className="text-amber-700 dark:text-amber-400" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">Reembolsos ao cliente</p>
                <p className="text-xs text-muted-foreground mt-0.5">Acompanhe devoluções de serviços</p>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
            </button>

            {/* PRIVACIDADE */}

            <button type="button" onClick={() => onNav("helpCenter")} className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] px-4 py-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all">
              <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center flex-shrink-0">
                <BookOpen size={19} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">Ajuda e tutorial</p>
                <p className="text-xs text-muted-foreground mt-0.5">Aprenda a usar o AurenService</p>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() =>
                onNav("privacySecurity")
              }
              className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] px-4 py-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
            >

              <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-950/40 flex items-center justify-center flex-shrink-0">
                <Shield
                  size={19}
                  className="text-indigo-600 dark:text-indigo-400"
                />
              </div>

              <div className="flex-1 min-w-0">

                <p className="text-sm font-bold text-foreground">
                  Privacidade e segurança
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Senha e dados da conta
                </p>

              </div>

              <ChevronRight
                size={18}
                className="text-muted-foreground"
              />

            </button>

            {/* CONFIGURAÇÕES */}

            <button
              type="button"
              onClick={onSettings}
              className="group w-full flex items-center gap-3.5 bg-card border border-border rounded-[22px] p-4 text-left shadow-sm hover:bg-muted/40 active:scale-[0.985] transition-all"
            >

              <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                <Settings
                  size={19}
                  className="text-slate-600 dark:text-slate-300"
                />
              </div>

              <div className="flex-1 min-w-0">

                <p className="text-sm font-bold text-foreground">
                  Configurações
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Preferências e conta
                </p>

              </div>

              <ChevronRight
                size={18}
                className="text-muted-foreground"
              />

            </button>

          </div>

        </section>

      </main>

    </div>
  );
}
function ProviderRefundsScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
      <header className="flex items-center gap-3 px-4 pt-14 pb-5">
        <button type="button" onClick={onBack} aria-label="Voltar" className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-foreground">Reembolsos ao cliente</h1>
          <p className="text-xs text-muted-foreground">Devoluções de serviços pagos</p>
        </div>
      </header>
      <main className="flex-1 px-4 pb-10">
        <div className="rounded-3xl border border-border bg-card p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/40">
            <History size={25} className="text-amber-700 dark:text-amber-400" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-extrabold text-foreground">Nenhum reembolso em andamento</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Quando houver uma solicitação de reembolso de um serviço pago, você poderá acompanhá-la aqui.
          </p>
        </div>
        <p className="mt-4 rounded-2xl bg-blue-50 p-4 text-xs leading-relaxed text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
          A devolução ao cliente deve ser vinculada ao pagamento do serviço. Sua conta para saques fica em Formas de recebimento.
        </p>
      </main>
    </div>
  );
}

function ClientRefundsScreen({ onBack, onHistory }: { onBack: () => void; onHistory: () => void }) {
  const destinations = [
    { method: "Pix", destination: "Conta de onde saiu o Pix", detail: "A devolução é vinculada ao pagamento original." },
    { method: "Cartão", destination: "Fatura do cartão usado", detail: "O prazo para aparecer depende da administradora do cartão." },
    { method: "Carteira", destination: "Saldo da carteira usada", detail: "Quando esse meio de pagamento estiver disponível para reembolsos." },
  ];

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
      <header className="flex items-center gap-3 px-4 pt-14 pb-5">
        <button type="button" onClick={onBack} aria-label="Voltar" className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-foreground">Meus reembolsos</h1>
          <p className="text-xs text-muted-foreground">Como você recebe seu dinheiro de volta</p>
        </div>
      </header>
      <main className="space-y-5 px-4 pb-10">
        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="text-sm font-extrabold text-foreground">Para onde vai o reembolso?</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">O dinheiro volta pelo meio vinculado ao pagamento do serviço. Você não precisa cadastrar a conta bancária do prestador nem uma chave Pix nova para receber.</p>
          <div className="mt-4 space-y-3">
            {destinations.map(({ method, destination, detail }) => (
              <div key={method} className="rounded-2xl bg-muted/50 p-3">
                <p className="text-xs font-extrabold text-foreground">{method} · {destination}</p>
                <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-relaxed text-blue-700 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
          Ao cancelar um serviço pago ou abrir uma contestação, acompanhe os detalhes no histórico. O reembolso só deve aparecer como concluído após a confirmação do provedor de pagamento.
        </div>
        <button type="button" onClick={onHistory} className="w-full rounded-2xl bg-primary py-4 text-sm font-bold text-primary-foreground">Ver meus serviços</button>
      </main>
    </div>
  );
}

type HelpTopic = { title: string; steps: string[]; target?: Screen };

const CLIENT_HELP_TOPICS: HelpTopic[] = [
  { title: "Começar e configurar o perfil", steps: ["Escolha o modo Cliente e complete seu cadastro.", "Em Perfil, confira dados pessoais, endereços, notificações e segurança."], target: "userProfile" },
  { title: "Buscar um profissional", steps: ["Use Buscar para escolher uma macroárea e a profissão desejada.", "Compare os profissionais, avaliações, preços e detalhes do perfil."], target: "search" },
  { title: "Usar o Auren Assist", steps: ["Abra o Assist e descreva o problema ou serviço que você precisa.", "Use a recomendação para encontrar profissionais da categoria indicada."], target: "aurenAssist" },
  { title: "Conversar, pedir e aprovar orçamento", steps: ["Abra o perfil de um profissional e inicie uma conversa.", "Combine o serviço pelo chat; revise o orçamento antes de aprovar e pagar."], target: "clientMessages" },
  { title: "Pagar um serviço", steps: ["Após aprovar o orçamento, confira o total e as formas de pagamento disponíveis.", "Acompanhe a confirmação do pagamento e o serviço em Meus serviços."], target: "paymentMethods" },
  { title: "Acompanhar e confirmar o serviço", steps: ["Veja seus serviços no histórico e converse com o prestador pelo chat.", "O rastreamento aparece quando o serviço for aceito e o prestador iniciar o deslocamento.", "Confirme a conclusão somente após a realização do serviço."], target: "clientHistory" },
  { title: "Cancelamento e reembolso", steps: ["Acesse Meus serviços para consultar a contratação.", "O reembolso deve ser processado sobre o pagamento original: Pix volta à conta de origem e cartão à fatura.", "O prazo e o status dependem da confirmação do meio de pagamento."], target: "clientRefunds" },
  { title: "Histórico, notas e suporte", steps: ["Em Perfil, consulte serviços, conversas, favoritos e notas fiscais.", "Em Ajuda, releia estes passos sempre que precisar."], target: "clientInvoices" },
];

const PROVIDER_HELP_TOPICS: HelpTopic[] = [
  { title: "Cadastro e perfil profissional", steps: ["Escolha o modo Prestador, informe seus dados e selecione macroárea e profissão.", "Defina endereço, área atendida, dias e horários; depois complete seu perfil."], target: "provProfile" },
  { title: "Auren Pro", steps: ["Abra o Auren Pro para tirar dúvidas com outros prestadores.", "Pesquise perguntas, responda a comunidade e marque soluções quando uma resposta resolver sua dúvida."], target: "aurenPro" },
  { title: "Dúvidas e comunidade", steps: ["Use o Auren Pro para perguntar e responder.", "Filtre por categoria, veja dúvidas sem resposta e acompanhe as soluções da comunidade."], target: "aurenPro" },
  { title: "Chat e orçamento", steps: ["Em Chat, responda clientes e envie o orçamento do serviço.", "Acompanhe se o cliente aceitou, recusou ou pagou antes de começar."], target: "provMessages" },
  { title: "Agenda, deslocamento e conclusão", steps: ["Organize atendimentos na Agenda.", "Ao aceitar e iniciar um serviço, o cliente poderá acompanhar o deslocamento.", "Marque o serviço como concluído e aguarde a confirmação do cliente."], target: "provCalendar" },
  { title: "Ganhos, comissão e saque", steps: ["Em Ganhos, confira as parcelas e os pagamentos Pix recebidos.", "O saldo para saque é o valor líquido após a comissão de 7% da AurenService.", "Cadastre a conta em Formas de recebimento antes de solicitar um saque."], target: "provEarnings" },
  { title: "Reembolsar um cliente", steps: ["Consulte Reembolsos ao cliente para acompanhar solicitações ligadas a serviços pagos.", "A devolução deve ser feita pela transação original; a conta cadastrada para saques não é usada para reembolsar."], target: "provRefunds" },
  { title: "Ranking, notas e configurações", steps: ["Acompanhe sua posição no Ranking e a evolução dos seus serviços.", "No Perfil, consulte notas fiscais, estatísticas, privacidade e dados de recebimento."], target: "provProfile" },
];

function HelpCenterScreen({ mode, onBack, onNav }: { mode: UserMode; onBack: () => void; onNav: (screen: Screen) => void }) {
  const [search, setSearch] = useState("");
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const topics = mode === "cliente" ? CLIENT_HELP_TOPICS : PROVIDER_HELP_TOPICS;
  const filtered = topics.filter(({ title, steps }) => `${title} ${steps.join(" ")}`.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")));

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <header className="flex items-center gap-3 px-4 pt-14 pb-4">
        <button type="button" onClick={onBack} aria-label="Voltar" className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center"><ArrowLeft size={19} aria-hidden="true" /></button>
        <div><h1 className="text-lg font-extrabold text-foreground">Ajuda e tutorial</h1><p className="text-xs text-muted-foreground">Guia para {mode === "cliente" ? "clientes" : "prestadores"}</p></div>
      </header>
      <main className="flex-1 overflow-y-auto px-4 pb-10">
        <label className="relative block">
          <span className="sr-only">Buscar na ajuda</span>
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar no tutorial" className="w-full rounded-2xl border border-border bg-card py-3 pl-11 pr-4 text-sm text-foreground outline-none focus:border-primary" />
        </label>
        <p className="mt-5 mb-3 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Passo a passo</p>
        <div className="space-y-3">
          {filtered.map((topic) => (
            <section key={topic.title} className="rounded-2xl border border-border bg-card p-4">
              <button type="button" aria-expanded={openTopic === topic.title} onClick={() => setOpenTopic((current) => current === topic.title ? null : topic.title)} className="flex w-full items-center justify-between gap-3 text-left">
                <span className="text-sm font-bold text-foreground">{topic.title}</span>
                <ChevronRight size={18} className={`shrink-0 text-muted-foreground transition-transform ${openTopic === topic.title ? "rotate-90" : ""}`} aria-hidden="true" />
              </button>
              {openTopic === topic.title && (
                <div className="pt-3">
                  <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground">{topic.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  {topic.target && <button type="button" onClick={() => onNav(topic.target!)} className="mt-4 text-xs font-bold text-primary">Abrir esta área</button>}
                </div>
              )}
            </section>
          ))}
          {filtered.length === 0 && <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">Nenhum assunto encontrado. Tente outra palavra.</p>}
        </div>
      </main>
    </div>
  );
}

function ProviderSettingsScreen({
  onBack,
  dark,
  onToggleDark,
  onLogout,
  onModeSwitch,
  onNav,
}: {
  onBack: () => void;
  dark: boolean;
  onToggleDark: () => void;
  onLogout: () => void;
  onModeSwitch: () => void;
  onNav: (screen: Screen) => void;
}) {
  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">
      <header className="flex items-center gap-3 px-4 pt-14 pb-5">
        <button type="button" onClick={onBack} aria-label="Voltar" className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <h1 className="text-xl font-extrabold text-foreground">Configurações</h1>
      </header>
      <main className="space-y-3 px-4 pb-10">
        <button type="button" onClick={() => onNav("provRefunds")} className="w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left">
          <History size={20} className="text-amber-600" aria-hidden="true" />
          <span className="flex-1 text-sm font-bold text-foreground">Reembolsos ao cliente</span>
          <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onNav("receivingMethods")} className="w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left">
          <Landmark size={20} className="text-cyan-600" aria-hidden="true" />
          <span className="flex-1 text-sm font-bold text-foreground">Conta para saques</span>
          <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onNav("privacySecurity")} className="w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left">
          <Shield size={20} className="text-indigo-600" aria-hidden="true" />
          <span className="flex-1 text-sm font-bold text-foreground">Privacidade e segurança</span>
          <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onNav("helpCenter")} className="w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left">
          <BookOpen size={20} className="text-blue-600" aria-hidden="true" />
          <span className="flex-1 text-sm font-bold text-foreground">Ajuda e tutorial</span>
          <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
        </button>
        <button type="button" onClick={onToggleDark} aria-pressed={dark} className="w-full flex items-center justify-between rounded-2xl border border-border bg-card p-4 text-left">
          <span className="text-sm font-bold text-foreground">Modo escuro</span>
          <span className="text-xs text-muted-foreground">{dark ? "Ativado" : "Desativado"}</span>
        </button>
        <button type="button" onClick={onModeSwitch} className="w-full rounded-2xl border border-border bg-card p-4 text-left text-sm font-bold text-foreground">Trocar modo</button>
        <button type="button" onClick={onLogout} className="w-full rounded-2xl border border-red-200 bg-card p-4 text-left text-sm font-bold text-red-600">Sair da conta</button>
      </main>
    </div>
  );
}

function ClientFeedScreen({
  feedPosts,
  stories,
  onReels,
}: {
  feedPosts: typeof FEED_POSTS;
  stories: StoryPost[];
  onReels: (postId?: number) => void;
}) {
  /* =====================================================
     POSTS
  ===================================================== */

  const [selectedPost, setSelectedPost] =
    useState<typeof FEED_POSTS[number] | null>(null);

  /* =====================================================
     COMENTÁRIOS
  ===================================================== */

  const [commentText, setCommentText] =
    useState("");

  const [replyText, setReplyText] =
    useState("");

  const [replyingTo, setReplyingTo] =
    useState<number | null>(null);

  const [commentsByPost, setCommentsByPost] =
    useState<
      Record<
        number,
        typeof FEED_POSTS[number]["comments"]
      >
    >({});

  /* =====================================================
     CURTIDAS
  ===================================================== */

  const [likedPosts, setLikedPosts] =
    useState<number[]>([]);

  const [likedComments, setLikedComments] =
    useState<number[]>([]);

  /* =====================================================
     STORIES
  ===================================================== */

  const storyProfessionals =
    stories.filter(
      (post, index, self) =>
        index ===
        self.findIndex(
          (item) =>
            item.proId === post.proId
        )
    );

  const clientReels = feedPosts.filter(
    (post) => Boolean(post.video) && post.videoFormat === "reel"
  );

  const [selectedStory, setSelectedStory] =
    useState<StoryPost | null>(null);

  /* =====================================================
     COMENTÁRIOS DO POST
  ===================================================== */

  const getComments = (
    post: typeof FEED_POSTS[number]
  ) => {
    return (
      commentsByPost[post.id] ??
      post.comments ??
      []
    );
  };

  const selectedComments = selectedPost
    ? getComments(selectedPost)
    : [];

  /* =====================================================
     COMENTAR
  ===================================================== */

  const enviarComentario = () => {
    if (
      !selectedPost ||
      !commentText.trim()
    ) {
      return;
    }

    const texto = commentText.trim();

    const novoComentario = {
      id: Date.now(),
      name: "Você",
      text: texto,
      likes: 0,
      time: "agora",
      replies: [],
    };

    const comentariosAtuais =
      getComments(selectedPost);

    const novosComentarios = [
      ...comentariosAtuais,
      novoComentario,
    ];

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        novosComentarios,
    }));

    setSelectedPost({
      ...selectedPost,
      comments: novosComentarios,
    });

    setCommentText("");
  };

  /* =====================================================
     EXCLUIR COMENTÁRIO
  ===================================================== */

  const excluirComentario = (
    commentId: number
  ) => {
    if (!selectedPost) {
      return;
    }

    const comentariosAtuais =
      getComments(selectedPost);

    const comentario = comentariosAtuais.find(
      (item) => item.id === commentId
    );

    // Segurança: só permite excluir
    // comentários do próprio cliente.
    if (!comentario || comentario.name !== "Você") {
      return;
    }

    const comentariosAtualizados =
      comentariosAtuais.filter(
        (comment) =>
          comment.id !== commentId
      );

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });

    setLikedComments((anterior) =>
      anterior.filter(
        (id) => id !== commentId
      )
    );

    if (replyingTo === commentId) {
      setReplyingTo(null);
      setReplyText("");
    }
  };

  /* =====================================================
     EXCLUIR RESPOSTA
  ===================================================== */

  const excluirResposta = (
    commentId: number,
    replyId: number
  ) => {
    if (!selectedPost) {
      return;
    }

    const comentariosAtuais =
      getComments(selectedPost);

    const comentarioPai =
      comentariosAtuais.find(
        (comment) =>
          comment.id === commentId
      );

    if (!comentarioPai) {
      return;
    }

    const resposta =
      comentarioPai.replies?.find(
        (reply) => reply.id === replyId
      );

    // Segurança: só permite excluir
    // respostas feitas pelo próprio cliente.
    if (
      !resposta ||
      resposta.user !== "Você"
    ) {
      return;
    }

    const comentariosAtualizados =
      comentariosAtuais.map(
        (comment) => {
          if (comment.id !== commentId) {
            return comment;
          }

          return {
            ...comment,
            replies:
              (comment.replies ?? []).filter(
                (reply) =>
                  reply.id !== replyId
              ),
          };
        }
      );

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });
  };

  /* =====================================================
     RESPONDER COMENTÁRIO
  ===================================================== */

  const enviarResposta = (
    commentId: number
  ) => {
    if (
      !selectedPost ||
      !replyText.trim()
    ) {
      return;
    }

    const texto = replyText.trim();

    const comentariosAtualizados =
      getComments(selectedPost).map(
        (comment) => {
          if (comment.id !== commentId) {
            return comment;
          }

          return {
            ...comment,
            replies: [
              ...(comment.replies ?? []),
              {
                id: Date.now(),
                user: "Você",
                text: texto,
                likes: 0,
                time: "agora",
              },
            ],
          };
        }
      );

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });

    setReplyText("");
    setReplyingTo(null);
  };

  /* =====================================================
     FECHAR STORY
  ===================================================== */

  const fecharStory = () => {
    setSelectedStory(null);
  };

  /* =====================================================
     ABRIR COMENTÁRIOS
  ===================================================== */

  const abrirComentarios = (
    post: typeof FEED_POSTS[number]
  ) => {
    setSelectedPost(post);
    setCommentText("");
    setReplyText("");
    setReplyingTo(null);
  };

  /* =====================================================
     FECHAR COMENTÁRIOS
  ===================================================== */

  const fecharComentarios = () => {
    setSelectedPost(null);
    setCommentText("");
    setReplyText("");
    setReplyingTo(null);
  };

  /* =====================================================
     CURTIR POST
  ===================================================== */

  const alternarCurtidaPost = (
    postId: number
  ) => {
    setLikedPosts((anterior) =>
      anterior.includes(postId)
        ? anterior.filter(
            (id) => id !== postId
          )
        : [...anterior, postId]
    );
  };

  /* =====================================================
     CURTIR COMENTÁRIO
  ===================================================== */

  const alternarCurtidaComentario = (
    commentId: number
  ) => {
    setLikedComments((anterior) =>
      anterior.includes(commentId)
        ? anterior.filter(
            (id) => id !== commentId
          )
        : [...anterior, commentId]
    );
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

      {/* =================================================
          CABEÇALHO
      ================================================= */}

      <div className="px-4 pt-14 pb-3 bg-background flex-shrink-0">

        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-foreground">Feed</h1>
          <button type="button" onClick={() => onReels()} className="rounded-2xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Reels</button>
        </div>

        <p className="text-xs text-muted-foreground mt-0.5">
          Veja novidades dos profissionais
        </p>

      </div>

      {/* =================================================
          STORIES
      ================================================= */}

      {storyProfessionals.length > 0 && (
        <div className="bg-background border-b border-border flex-shrink-0">

          <div
            className="flex gap-4 overflow-x-auto px-4 py-3"
            style={{
              scrollbarWidth: "none",
            }}
          >

            {storyProfessionals.map(
              (story) => (
                <button
                  key={story.proId}
                  type="button"
                  onClick={() =>
                    setSelectedStory(story)
                  }
                  className="flex flex-col items-center gap-1.5 flex-shrink-0 active:scale-95 transition-transform"
                  aria-label={`Abrir story de ${story.proName}`}
                >

                  <div className="w-[66px] h-[66px] rounded-full p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">

                    <div className="w-full h-full rounded-full bg-background p-[2px]">

                      <img
                        src={story.proPhoto}
                        alt={`Foto de ${story.proName}`}
                        className="w-full h-full rounded-full object-cover"
                      />

                    </div>

                  </div>

                  <span className="text-[10px] font-semibold text-foreground max-w-[68px] truncate">
                    {story.proName}
                  </span>

                </button>
              )
            )}

          </div>

        </div>
      )}

      {/* =================================================
          FEED
      ================================================= */}

      <div
        className="flex-1 overflow-y-auto pb-24"
        style={{
          scrollbarWidth: "none",
        }}
      >

        {/* REELS DOS PROFISSIONAIS */}

        <section className="border-b border-border bg-background px-4 py-4" aria-labelledby="client-reels-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 id="client-reels-heading" className="text-sm font-extrabold text-foreground">
                Reels dos profissionais
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Vídeos curtos para conhecer os serviços
              </p>
            </div>
            <button
              type="button"
              onClick={() => onReels()}
              className="shrink-0 text-xs font-bold text-primary"
            >
              Ver todos
            </button>
          </div>

          {clientReels.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              {clientReels.slice(0, 8).map((reel) => (
                <button
                  type="button"
                  key={reel.id}
                  onClick={() => onReels(reel.id)}
                  aria-label={`Assistir ao Reel de ${reel.proName}`}
                  className="relative aspect-[9/16] w-28 shrink-0 overflow-hidden rounded-2xl bg-black text-left text-white"
                >
                  <video
                    src={reel.video}
                    preload="metadata"
                    muted
                    playsInline
                    aria-hidden="true"
                    className="pointer-events-none h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20" aria-hidden="true">
                    <Play size={28} fill="currentColor" />
                  </span>
                  <span className="absolute bottom-0 left-0 right-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pb-2 pt-5 text-[11px] font-bold">
                    {reel.proName}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
              Os Reels aparecerão aqui quando os profissionais publicarem vídeos curtos.
            </p>
          )}
        </section>

        {feedPosts.length > 0 ? (
          feedPosts.map((post) => {

            const isLiked =
              likedPosts.includes(post.id);

            const comments =
              getComments(post);

            return (
              <article
                key={post.id}
                className="bg-card border-b border-border"
              >

                {/* AUTOR */}

                <div className="flex items-center gap-3 p-4">

                  <button
                    type="button"
                    onClick={() => {
                      const story = storyProfessionals.find((item) => item.proId === post.proId);
                      if (story) setSelectedStory(story);
                    }}
                    disabled={!storyProfessionals.some((item) => item.proId === post.proId)}
                    className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex-shrink-0 active:scale-95 transition-transform disabled:bg-muted"
                    aria-label={`Abrir story de ${post.proName}`}
                  >

                    <div className="w-full h-full rounded-full bg-background p-[2px]">

                      <img
                        src={post.proPhoto}
                        alt={`Foto de ${post.proName}`}
                        className="w-full h-full rounded-full object-cover"
                      />

                    </div>

                  </button>

                  <div className="flex-1 min-w-0">

                    <p className="font-extrabold text-sm text-foreground truncate">
                      {post.proName}
                    </p>

                    <div className="flex items-center gap-1.5 min-w-0">

                      <p className="text-xs text-muted-foreground truncate">
                        {post.category}
                      </p>

                      <span className="text-xs text-muted-foreground">
                        •
                      </span>

                      <p className="text-xs text-muted-foreground flex-shrink-0">
                        {post.time}
                      </p>

                    </div>

                  </div>

                </div>

                {/* TEXTO */}

                {post.text && (
                  <div className="px-4 pb-4">

                    <p className="text-sm text-foreground leading-relaxed">
                      {post.text}
                    </p>

                  </div>
                )}

                {/* FOTO */}

                {post.photos && post.photos.length > 1 ? (
                  <div className="grid grid-cols-2 gap-1 p-1">
                    {post.photos.map((url, index) => (
                      <img key={index} src={url} alt={`Foto ${index + 1} de ${post.proName}`} className="aspect-square w-full rounded-lg object-cover" />
                    ))}
                  </div>
                ) : post.photo && (
                  <img
                    src={post.photo}
                    alt={`Publicação de ${post.proName}`}
                    className="w-full max-h-[500px] object-cover"
                  />
                )}

                {/* VÍDEO */}

                {post.video && (
                  <div className={`relative w-full overflow-hidden bg-black ${post.videoFormat === "long" ? "aspect-video" : "aspect-[9/16] max-h-[620px]"}`}>

                    <video
                      src={post.video}
                      className="w-full h-full object-contain"
                      controls
                      playsInline
                      preload="metadata"
                    />

                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white text-[10px] font-extrabold">
                      {post.videoFormat === "long" ? "VÍDEO LONGO" : "REEL"}
                    </div>
                    {post.videoFormat !== "long" && (
                      <button type="button" onClick={() => onReels(post.id)} className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white">Ver na vertical</button>
                    )}

                  </div>
                )}

                {/* AÇÕES */}

                <div className="flex items-center gap-6 px-4 py-3 border-t border-border">

                  <button
                    type="button"
                    onClick={() =>
                      alternarCurtidaPost(
                        post.id
                      )
                    }
                    className={`flex items-center gap-2 ${
                      isLiked
                        ? "text-red-500"
                        : "text-muted-foreground"
                    }`}
                    aria-label={
                      isLiked
                        ? "Remover curtida"
                        : "Curtir publicação"
                    }
                  >

                    <Heart
                      size={18}
                      className={
                        isLiked
                          ? "fill-red-500"
                          : ""
                      }
                    />

                    <span className="text-xs font-bold">
                      {post.likes +
                        (isLiked ? 1 : 0)}
                    </span>

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      abrirComentarios(post)
                    }
                    className="flex items-center gap-2 text-muted-foreground"
                    aria-label={`Abrir comentários de ${post.proName}`}
                  >

                    <MessageCircle size={18} />

                    <span className="text-xs font-bold">
                      {comments.length}
                    </span>

                  </button>

                </div>

              </article>
            );
          })
        ) : (

          <div className="px-5 py-12 text-center">

            <div className="w-16 h-16 rounded-3xl bg-muted mx-auto flex items-center justify-center">

              <Grid
                size={24}
                className="text-muted-foreground"
                aria-hidden="true"
              />

            </div>

            <p className="mt-4 text-sm font-extrabold text-foreground">
              O feed está vazio
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Quando os profissionais publicarem novidades,
              elas aparecerão aqui.
            </p>

          </div>
        )}

      </div>

      {/* =================================================
          STORY ABERTO
      ================================================= */}

      {selectedStory && (
        <div
          className="fixed inset-0 z-[10000] bg-black flex items-center justify-center"
          onClick={fecharStory}
        >

          <div
            className="relative w-full h-full max-w-md bg-black flex items-center justify-center"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="absolute top-5 left-4 right-4 z-20 h-1 bg-white/30 rounded-full overflow-hidden">

              <div className="h-full w-full bg-white rounded-full" />

            </div>

            <div className="absolute top-9 left-4 z-20 flex items-center gap-2">

              <img
                src={selectedStory.proPhoto}
                alt={`Foto de ${selectedStory.proName}`}
                className="w-9 h-9 rounded-full object-cover border-2 border-white"
              />

              <div>

                <p className="text-white text-xs font-bold">
                  {selectedStory.proName}
                </p>

                <p className="text-white/70 text-[10px]">
                  {selectedStory.time}
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={fecharStory}
              className="absolute top-12 right-4 z-30 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center active:scale-95 transition-transform"
              aria-label="Fechar story"
            >
              <span className="text-2xl leading-none">
                ×
              </span>
            </button>

            <button type="button" onClick={() => {
              const authorStories = stories.filter((item) => item.proId === selectedStory.proId);
              setSelectedStory(authorStories[authorStories.findIndex((item) => item.id === selectedStory.id) + 1] ?? null);
            }} className="absolute right-4 top-1/2 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white" aria-label="Próximo Story"><ChevronRight size={22} /></button>

            {selectedStory.video ? (
              <video
                src={selectedStory.video}
                className="w-full h-full object-contain"
                autoPlay
                controls
                playsInline
              />
            ) : selectedStory.photo ? (
              <img
                src={selectedStory.photo}
                alt={`Publicação de ${selectedStory.proName}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="px-8 text-center max-w-md">

                <p className="text-white text-lg font-semibold leading-relaxed">
                  {selectedStory.text}
                </p>

              </div>
            )}

            {selectedStory.text && (selectedStory.photo || selectedStory.video) && (
              <p className="absolute bottom-8 left-4 right-4 z-20 rounded-xl bg-black/60 p-3 text-sm text-white backdrop-blur-sm">{selectedStory.text}</p>
            )}

          </div>

        </div>
      )}

      {/* =================================================
          MODAL DE COMENTÁRIOS
      ================================================= */}

      {selectedPost && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-end justify-center"
          onClick={fecharComentarios}
        >

          <div
            className="bg-card w-full max-w-lg rounded-t-[2rem] h-[75vh] flex flex-col shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* CABEÇALHO */}

            <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">

              <div>

                <h2 className="text-lg font-extrabold text-foreground">
                  Comentários
                </h2>

                <p className="text-xs text-muted-foreground">
                  {selectedComments.length}{" "}
                  {selectedComments.length === 1
                    ? "comentário"
                    : "comentários"}
                </p>

              </div>

              <button
                type="button"
                onClick={fecharComentarios}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Fechar comentários"
              >
                <span className="text-lg text-muted-foreground">
                  ×
                </span>
              </button>

            </div>

            {/* LISTA */}

            <div className="flex-1 overflow-y-auto p-5 space-y-5">

              {selectedComments.length === 0 ? (

                <div className="text-center py-10">

                  <MessageCircle
                    size={30}
                    className="mx-auto text-muted-foreground mb-3"
                    aria-hidden="true"
                  />

                  <p className="text-sm font-bold text-foreground">
                    Nenhum comentário ainda
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    Seja o primeiro a comentar.
                  </p>

                </div>

              ) : (

                selectedComments.map(
                  (comment) => {

                    const commentLiked =
                      likedComments.includes(
                        comment.id
                      );

                    const isOwnComment =
                      comment.name === "Você";

                    return (
                      <div
                        key={comment.id}
                        className="border-b border-border pb-4"
                      >

                        <div className="flex gap-3">

                          {/* AVATAR */}

                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">

                            <User
                              size={16}
                              className="text-primary"
                              aria-hidden="true"
                            />

                          </div>

                          <div className="flex-1 min-w-0">

                            {/* CABEÇALHO */}

                            <div className="flex items-center justify-between gap-2">

                              <p className="font-extrabold text-xs text-foreground truncate">
                                {comment.name}
                              </p>

                              <span className="text-[9px] text-muted-foreground flex-shrink-0">
                                {comment.time}
                              </span>

                            </div>

                            {/* TEXTO */}

                            <p className="text-sm text-muted-foreground mt-1 leading-relaxed break-words">
                              {comment.text}
                            </p>

                            {/* AÇÕES */}

                            <div className="flex items-center gap-4 mt-3">

                              <button
                                type="button"
                                onClick={() =>
                                  alternarCurtidaComentario(
                                    comment.id
                                  )
                                }
                                className={`flex items-center gap-1.5 ${
                                  commentLiked
                                    ? "text-red-500"
                                    : "text-muted-foreground"
                                }`}
                                aria-label={
                                  commentLiked
                                    ? "Remover curtida do comentário"
                                    : "Curtir comentário"
                                }
                              >

                                <Heart
                                  size={15}
                                  className={
                                    commentLiked
                                      ? "fill-red-500"
                                      : ""
                                  }
                                />

                                <span className="text-[10px] font-bold">
                                  {comment.likes +
                                    (commentLiked
                                      ? 1
                                      : 0)}
                                </span>

                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingTo(
                                    comment.id
                                  );
                                  setReplyText("");
                                }}
                                className="text-[10px] text-primary font-bold"
                              >
                                Responder
                              </button>

                              {/* EXCLUIR COMENTÁRIO DO CLIENTE */}

                              {isOwnComment && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    excluirComentario(
                                      comment.id
                                    )
                                  }
                                  className="flex items-center gap-1 text-red-500 text-[10px] font-bold"
                                  aria-label="Excluir comentário"
                                >
                                  <Trash2 size={15} />
                                  <span>
                                    Excluir
                                  </span>
                                </button>
                              )}

                            </div>

                            {/* RESPOSTA */}

                            {replyingTo ===
                              comment.id && (
                              <div className="flex gap-2 mt-3">

                                <input
                                  value={replyText}
                                  onChange={(
                                    event
                                  ) =>
                                    setReplyText(
                                      event.target
                                        .value
                                    )
                                  }
                                  onKeyDown={(
                                    event
                                  ) => {
                                    if (
                                      event.key ===
                                      "Enter"
                                    ) {
                                      event.preventDefault();

                                      enviarResposta(
                                        comment.id
                                      );
                                    }
                                  }}
                                  placeholder="Responder comentário..."
                                  className="flex-1 min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    enviarResposta(
                                      comment.id
                                    )
                                  }
                                  disabled={
                                    !replyText.trim()
                                  }
                                  className="bg-primary text-primary-foreground px-3 rounded-xl text-xs font-bold disabled:opacity-40"
                                >
                                  Enviar
                                </button>

                              </div>
                            )}

                            {/* RESPOSTAS */}

                            {comment.replies &&
                              comment.replies.length >
                                0 && (
                                <div className="ml-4 mt-3 space-y-3">

                                  {comment.replies.map(
                                    (reply) => {

                                      const isOwnReply =
                                        reply.user ===
                                        "Você";

                                      return (
                                        <div
                                          key={reply.id}
                                          className="border-l-2 border-border pl-3"
                                        >

                                          <div className="flex items-center justify-between gap-2">

                                            <p className="font-bold text-xs text-foreground">
                                              {reply.user}
                                            </p>

                                            <span className="text-[9px] text-muted-foreground">
                                              {reply.time}
                                            </span>

                                          </div>

                                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                            {reply.text}
                                          </p>

                                          {/* EXCLUIR RESPOSTA DO CLIENTE */}

                                          {isOwnReply && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                excluirResposta(
                                                  comment.id,
                                                  reply.id
                                                )
                                              }
                                              className="mt-2 flex items-center gap-1 text-red-500 text-[10px] font-bold"
                                              aria-label="Excluir resposta"
                                            >
                                              <Trash2
                                                size={13}
                                              />
                                              <span>
                                                Excluir
                                              </span>
                                            </button>
                                          )}

                                        </div>
                                      );
                                    }
                                  )}

                                </div>
                              )}

                          </div>

                        </div>

                      </div>
                    );
                  }
                )
              )}

            </div>

            {/* NOVO COMENTÁRIO */}

            <div
              className="border-t border-border p-4 flex-shrink-0"
              style={{
                paddingBottom:
                  "max(1rem, env(safe-area-inset-bottom))",
              }}
            >

              <div className="flex gap-2">

                <input
                  value={commentText}
                  onChange={(event) =>
                    setCommentText(
                      event.target.value
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter"
                    ) {
                      event.preventDefault();
                      enviarComentario();
                    }
                  }}
                  placeholder="Escreva um comentário..."
                  maxLength={500}
                  className="flex-1 min-w-0 rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                />

                <button
                  type="button"
                  onClick={enviarComentario}
                  disabled={
                    !commentText.trim()
                  }
                  className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 active:scale-95 transition-all"
                  aria-label="Enviar comentário"
                >
                  <Send
                    size={17}
                    aria-hidden="true"
                  />
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}


function ReelsScreen({
  posts,
  initialReelId,
  onBack,
}: {
  posts: FeedPost[];
  initialReelId: number | null;
  onBack: () => void;
}) {
  const reelPosts = posts.filter((post) => Boolean(post.video) && post.videoFormat === "reel");
  const firstIndex = reelPosts.findIndex((post) => post.id === initialReelId);
  const orderedReels = firstIndex > 0
    ? [...reelPosts.slice(firstIndex), ...reelPosts.slice(0, firstIndex)]
    : reelPosts;
  const videoElements = useRef(new Map<number, HTMLVideoElement>());

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      }
    }, { threshold: 0.7 });
    for (const video of videoElements.current.values()) observer.observe(video);
    return () => {
      observer.disconnect();
      for (const video of videoElements.current.values()) video.pause();
    };
  }, [posts, initialReelId]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black text-white">
      <div className="absolute left-4 right-4 top-14 z-30 flex items-center gap-3">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60" aria-label="Voltar ao feed"><ArrowLeft size={21} /></button>
        <h1 className="text-lg font-extrabold">Reels</h1>
      </div>
      {orderedReels.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <Video size={36} />
          <p className="mt-4 text-base font-bold">Ainda não há Reels</p>
          <p className="mt-2 text-sm text-white/70">Os vídeos curtos publicados pelos prestadores aparecerão aqui.</p>
        </div>
      ) : (
        <div className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain">
          {orderedReels.map((post) => (
            <article key={post.id} className="relative h-full w-full snap-start snap-always bg-black">
              <video
                ref={(node) => { if (node) videoElements.current.set(post.id, node); else videoElements.current.delete(post.id); }}
                src={post.video}
                className="h-full w-full object-contain"
                controls
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`Reel de ${post.proName}`}
              />
              <div className="pointer-events-none absolute bottom-20 left-4 right-4 rounded-2xl bg-black/50 p-3">
                <p className="text-sm font-extrabold">{post.proName}</p>
                {post.text && <p className="mt-1 line-clamp-3 text-sm">{post.text}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function NewStoryScreen({
  onBack,
  onPublish,
}: {
  onBack: () => void;
  onPublish: (story: StoryPost) => void;
}) {
  const professional = PROFESSIONALS[0];
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"photo" | "video" | null>(null);
  const [caption, setCaption] = useState("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const draftVideoUrl = useRef<string | null>(null);
  const selectionId = useRef(0);

  useEffect(() => () => {
    selectionId.current += 1;
    if (draftVideoUrl.current) URL.revokeObjectURL(draftVideoUrl.current);
  }, []);

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    const selection = ++selectionId.current;
    const isPhoto = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isPhoto && !isVideo) { setFeedback("Escolha uma foto ou um vídeo."); setPending(false); return; }
    if (file.size > (isPhoto ? 8 : 50) * 1024 * 1024) {
      setFeedback(isPhoto ? "A foto deve ter no máximo 8 MB." : "O vídeo deve ter no máximo 50 MB.");
      setPending(false);
      return;
    }
    setPending(true);
    setFeedback("");

    const setValidMedia = (url: string, kind: "photo" | "video") => {
      if (selection !== selectionId.current) {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
        return;
      }
      if (draftVideoUrl.current) URL.revokeObjectURL(draftVideoUrl.current);
      draftVideoUrl.current = kind === "video" ? url : null;
      setMediaUrl(url);
      setMediaKind(kind);
      setPending(false);
      setFeedback(kind === "video" ? "Vídeo curto pronto para o Story." : "Foto pronta para o Story.");
    };

    if (isPhoto) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setValidMedia(reader.result, "photo");
        else if (selection === selectionId.current) { setPending(false); setFeedback("Não foi possível carregar a foto."); }
      };
      reader.onerror = () => { if (selection === selectionId.current) { setPending(false); setFeedback("Não foi possível carregar a foto."); } };
      reader.readAsDataURL(file);
      return;
    }

    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      const duration = probe.duration;
      probe.onloadedmetadata = null;
      probe.onerror = null;
      probe.removeAttribute("src");
      probe.load();
      if (selection !== selectionId.current) { URL.revokeObjectURL(url); return; }
      if (!Number.isFinite(duration) || duration <= 0 || duration > 60) {
        URL.revokeObjectURL(url);
        setPending(false);
        setFeedback("O vídeo do Story precisa ter até 60 segundos.");
        return;
      }
      setValidMedia(url, "video");
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      if (selection === selectionId.current) { setPending(false); setFeedback("Não foi possível ler este vídeo."); }
    };
    probe.src = url;
  };

  const publish = () => {
    if (!mediaUrl || !mediaKind || pending) return;
    const now = Date.now();
    if (mediaKind === "video") draftVideoUrl.current = null; // O feed mantém esta URL até a página fechar.
    onPublish({
      id: now,
      proId: professional.id,
      proName: professional.name,
      proPhoto: professional.photo,
      category: professional.category,
      time: "agora",
      text: caption.trim(),
      photo: mediaKind === "photo" ? mediaUrl : undefined,
      video: mediaKind === "video" ? mediaUrl : undefined,
      createdAt: now,
    });
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-14">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted" aria-label="Cancelar Story"><ArrowLeft size={19} /></button>
        <div><h1 className="text-lg font-extrabold text-foreground">Criar Story</h1><p className="text-xs text-muted-foreground">Visível por 24 horas na faixa de Stories</p></div>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-20 pt-5">
        <label htmlFor="story-media-upload" className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-primary/40 bg-primary/5 px-5 py-7 text-center">
          <ImagePlus size={25} className="text-primary" />
          <span className="mt-2 text-sm font-extrabold text-foreground">Escolher foto ou vídeo curto</span>
          <span className="mt-1 text-xs text-muted-foreground">Foto até 8 MB · vídeo de até 60 s e 50 MB</span>
        </label>
        <input id="story-media-upload" type="file" accept="image/*,video/*" className="hidden" onChange={(event) => { chooseFile(event.target.files?.[0]); event.currentTarget.value = ""; }} />
        {feedback && <p role="status" className="rounded-2xl bg-muted px-4 py-3 text-xs text-foreground">{feedback}</p>}
        {pending && <p className="text-sm text-muted-foreground">Verificando mídia...</p>}
        {mediaUrl && mediaKind === "photo" && <img src={mediaUrl} alt="Prévia do Story" className="mx-auto max-h-[430px] w-full rounded-3xl bg-black object-contain" />}
        {mediaUrl && mediaKind === "video" && <video src={mediaUrl} controls playsInline preload="metadata" className="mx-auto aspect-[9/16] max-h-[430px] w-full rounded-3xl bg-black object-contain" />}
        <label className="block text-sm font-bold text-foreground">Legenda opcional
          <textarea value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={200} rows={3} placeholder="Conte algo sobre o serviço..." className="mt-2 w-full resize-none rounded-2xl border border-border bg-card p-3 text-sm font-normal" />
        </label>
        <button type="button" onClick={publish} disabled={!mediaUrl || pending} className="w-full rounded-2xl bg-primary py-4 text-sm font-bold text-primary-foreground disabled:opacity-40">Publicar Story</button>
      </div>
    </div>
  );
}

function NewPostScreen({
  onBack,
  onPublish,
  onNewStory,
}: {
  onBack: () => void;
  onPublish: (post: typeof FEED_POSTS[number]) => void;
  onNewStory: () => void;
}) {
  const professional = PROFESSIONALS[0];

  const [text, setText] = useState("");

  const [mediaType, setMediaType] =
    useState<"none" | "photo" | "long" | "reel">("none");

  const [notificacao, setNotificacao] =
    useState<string | null>(null);

  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [mediaDuration, setMediaDuration] = useState<number | null>(null);
  const [isValidatingMedia, setIsValidatingMedia] = useState(false);
  const selectionId = useRef(0);

  const carregarFotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const selection = ++selectionId.current;
    const chosen = Array.from(files);
    if (chosen.length > 5 || chosen.some((file) => !file.type.startsWith("image/") || file.size > 8 * 1024 * 1024)) {
      setIsValidatingMedia(false);
      setNotificacao("Escolha até 5 fotos, com no máximo 8 MB cada.");
      return;
    }
    setIsValidatingMedia(true);
    try {
      const urls = await Promise.all(chosen.map((file) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject();
        reader.onerror = () => reject();
        reader.readAsDataURL(file);
      })));
      if (selection !== selectionId.current) return;
      if (mediaUrl?.startsWith("blob:")) URL.revokeObjectURL(mediaUrl);
      setPhotoUrls(urls);
      setMediaUrl(urls[0]);
      setMediaType("photo");
      setMediaDuration(null);
      setNotificacao(`${urls.length} ${urls.length === 1 ? "foto pronta" : "fotos prontas"} para publicar.`);
    } catch {
      if (selection === selectionId.current) setNotificacao("Não foi possível carregar as fotos.");
    } finally {
      if (selection === selectionId.current) setIsValidatingMedia(false);
    }
  };

  const carregarMidia = (
    file: File | undefined,
    type: "long" | "reel"
  ) => {
    if (!file) return;

    const currentSelection = ++selectionId.current;
    setIsValidatingMedia(true);

    if (!file.type.startsWith("video/")) {
      setIsValidatingMedia(false);
      setNotificacao("Selecione um arquivo de vídeo válido.");
      return;
    }

    const limite = (type === "reel" ? 50 : 200) * 1024 * 1024;
    if (file.size > limite) {
      setIsValidatingMedia(false);
      setNotificacao(
        type === "reel"
          ? "O Reel deve ter no máximo 50 MB."
          : "O vídeo longo deve ter no máximo 200 MB."
      );
      return;
    }

    const salvarMidia = (resultado: string, duration: number | null) => {
      if (currentSelection !== selectionId.current) {
        if (resultado.startsWith("blob:")) URL.revokeObjectURL(resultado);
        return;
      }
      if (mediaUrl?.startsWith("blob:")) URL.revokeObjectURL(mediaUrl);
      setMediaType(type);
      setMediaUrl(resultado);
      setPhotoUrls([]);
      setMediaDuration(duration);
      setIsValidatingMedia(false);
      setNotificacao(type === "reel" ? "Reel curto pronto para publicar." : "Vídeo longo pronto para publicar.");
    };

    // URLs temporárias evitam carregar vídeos grandes inteiros na memória como base64.
    const videoUrl = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      const duration = probe.duration;
      probe.onloadedmetadata = null;
      probe.onerror = null;
      probe.removeAttribute("src");
      probe.load();
      if (currentSelection !== selectionId.current) { URL.revokeObjectURL(videoUrl); return; }
      if (!Number.isFinite(duration) || duration <= 0 ||
          (type === "reel" && duration > 60) ||
          (type === "long" && (duration <= 60 || duration > 600))) {
        URL.revokeObjectURL(videoUrl);
        setIsValidatingMedia(false);
        setNotificacao(type === "reel"
          ? "Reels precisam ter até 60 segundos. Para vídeos maiores, use Vídeo longo."
          : "Vídeos longos devem ter mais de 60 segundos e no máximo 10 minutos.");
        return;
      }
      salvarMidia(videoUrl, duration);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(videoUrl);
      if (currentSelection === selectionId.current) {
        setIsValidatingMedia(false);
        setNotificacao("Não foi possível ler a duração deste vídeo.");
      }
    };
    probe.src = videoUrl;
  };

  /* =====================================================
     PUBLICAR
  ===================================================== */

  const handlePublish = () => {
    const texto = text.trim();

    if (!texto && !mediaUrl) {
      setNotificacao(
        "Escreva algo ou selecione uma foto ou vídeo antes de publicar."
      );
      return;
    }
    if (isValidatingMedia) return;

    const newPost: typeof FEED_POSTS[number] = {
      id: Date.now(),
      proId: professional.id,
      proName: professional.name,
      proPhoto: professional.photo,
      category: professional.category,
      time: "agora",
      text: texto,
      photo: mediaType === "photo" ? mediaUrl : null,
      photos: mediaType === "photo" ? photoUrls : undefined,
      video: mediaType === "long" || mediaType === "reel" ? mediaUrl ?? undefined : undefined,
      videoFormat: mediaType === "long" || mediaType === "reel" ? mediaType : undefined,
      likes: 0,
      comments: [],
    };

    onPublish(newPost);

    setText("");
    setMediaType("none");
    setMediaUrl(null);
    setPhotoUrls([]);
    setMediaDuration(null);
    setNotificacao(null);
  };

  /* =====================================================
     SELECIONAR MÍDIA
  ===================================================== */

  const selecionarMidia = (
    type: "photo" | "long" | "reel"
  ) => {
    const input = document.getElementById(
      `new-post-${type}`
    ) as HTMLInputElement | null;

    input?.click();
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="flex items-center justify-between px-4 pt-14 pb-4 border-b border-border flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-muted-foreground active:opacity-70 transition"
        >
          Cancelar
        </button>

        <h1 className="text-sm font-extrabold text-foreground">
          Apresentar serviços
        </h1>

        <button
          type="button"
          onClick={handlePublish}
          disabled={isValidatingMedia || (!text.trim() && !mediaUrl)}
          className={`text-sm font-bold transition ${
            !isValidatingMedia && (text.trim() || mediaUrl)
              ? "text-primary"
              : "text-muted-foreground"
          } disabled:opacity-50`}
        >
          {isValidatingMedia ? "Verificando..." : "Publicar"}
        </button>

      </div>

      {/* =====================================================
          CONTEÚDO
      ===================================================== */}

      <div className="flex-1 overflow-y-auto p-4 space-y-5">

        {/* =================================================
            AUTOR + TEXTO
        ================================================= */}

        <div className="flex gap-3">

          <img
            src={professional.photo}
            alt={`Foto de ${professional.name}`}
            className="w-11 h-11 rounded-2xl object-cover flex-shrink-0"
          />

          <div className="flex-1 min-w-0">

            <div className="mb-2">

              <p className="text-xs font-extrabold text-foreground">
                {professional.name}
              </p>

              <p className="text-[10px] text-muted-foreground">
                {professional.category}
              </p>

            </div>

            <textarea
              value={text}
              onChange={(e) =>
                setText(e.target.value)
              }
              maxLength={1000}
              placeholder="Apresente seu serviço, mostre resultados e conte ao cliente como você pode ajudar..."
              rows={7}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none leading-relaxed"
            />

            <div className="flex justify-end mt-1">

              <span className="text-[10px] text-muted-foreground">
                {text.length}/1000
              </span>

            </div>

          </div>

        </div>

        {/* =================================================
            NOTIFICAÇÃO
        ================================================= */}

        {notificacao && (
          <div className="rounded-2xl bg-primary/5 border border-primary/10 p-3">

            <div className="flex items-start gap-2.5">

              <Info
                size={15}
                className="text-primary flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />

              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {notificacao}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            MÍDIA
        ================================================= */}

        <div className="border-t border-border pt-4">

          <p className="text-xs font-bold text-foreground/60 mb-3 uppercase tracking-wide">
            Adicionar à publicação
          </p>

          <button type="button" onClick={onNewStory} className="mb-4 flex w-full items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-left">
            <span>
              <span className="block text-sm font-bold text-foreground">Criar Story</span>
              <span className="block text-xs text-muted-foreground">Foto ou vídeo curto na faixa de Stories por 24 horas</span>
            </span>
            <ChevronRight size={18} className="text-primary" />
          </button>

          <div className="flex gap-3 flex-wrap">

            <input
              id="new-post-photo"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => {
                void carregarFotos(event.target.files);
                event.currentTarget.value = "";
              }}
            />

            <input
              id="new-post-long"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(event) => {
                carregarMidia(event.target.files?.[0], "long");
                event.currentTarget.value = "";
              }}
            />

            <input
              id="new-post-reel"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(event) => {
                carregarMidia(event.target.files?.[0], "reel");
                event.currentTarget.value = "";
              }}
            />

            {/* FOTO */}

            <button
              type="button"
              onClick={() =>
                selecionarMidia("photo")
              }
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition active:scale-95 ${
                mediaType === "photo"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-muted text-foreground"
              }`}
            >

              <ImagePlus
                size={14}
                aria-hidden="true"
              />

              Fotos

            </button>

            {/* VÍDEO LONGO */}

            <button
              type="button"
              onClick={() =>
                selecionarMidia("long")
              }
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition active:scale-95 ${
                mediaType === "long"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-muted text-foreground"
              }`}
            >

              <Video
                size={14}
                aria-hidden="true"
              />

              Vídeo longo

            </button>

            {/* REEL CURTO */}

            <button
              type="button"
              onClick={() => selecionarMidia("reel")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition active:scale-95 ${
                mediaType === "reel"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-muted text-foreground"
              }`}
            >

              <Video size={14} aria-hidden="true" />

              Reel curto

            </button>

          </div>

        </div>

        {mediaType === "photo" && mediaUrl && (
          <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-3xl border border-border bg-muted p-2">
            {photoUrls.map((url, index) => (
              <img key={index} src={url} alt={`Prévia da foto ${index + 1}`} className="h-40 w-full rounded-xl object-cover" />
            ))}
          </div>
        )}

        {/* =================================================
            INFORMAÇÃO DE VÍDEO
        ================================================= */}

        {(mediaType === "long" || mediaType === "reel") && (
          <div className="rounded-2xl bg-primary/5 border border-primary/10 p-4">

            <div className="flex items-start gap-3">

              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">

                <Video
                  size={17}
                  className="text-primary"
                  aria-hidden="true"
                />

              </div>

              <div>

                <p className="text-xs font-extrabold text-foreground">
                  {mediaType === "reel" ? "Reel curto" : "Vídeo longo"}
                </p>

                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {mediaUrl
                    ? `Pronto para publicar · ${Math.round(mediaDuration ?? 0)} segundos.`
                    : "Selecione um vídeo para adicionar à publicação."}
                </p>

              </div>

            </div>

          </div>
        )}

        {(mediaType === "long" || mediaType === "reel") && mediaUrl && (
          <video
            src={mediaUrl}
            className={`w-full rounded-2xl bg-black ${mediaType === "reel" ? "aspect-[9/16] max-h-[420px] object-contain" : "aspect-video object-contain"}`}
            controls
            playsInline
            preload="metadata"
          />
        )}

        {/* =================================================
            RASCUNHO / STATUS
        ================================================= */}

        <div className="rounded-2xl bg-muted/50 border border-border p-3">

          <div className="flex items-start gap-2.5">

            <Info
              size={14}
              className="text-muted-foreground flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />

            <p className="text-[10px] text-muted-foreground leading-relaxed">
              {mediaUrl
                ? "A mídia selecionada será incluída nesta publicação."
                : "Publique texto, foto, vídeo longo (1 a 10 min) ou Reel curto (até 60 s)."}
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}
function ProviderQuestionsScreen({
  questions,
  onBack,
  onAsk,
  onAnswer,
  onDeleteQuestion,
  onDeleteAnswer,
}: {
  questions: ProviderQuestion[];
  onBack: () => void;
  onAsk: (title: string, details: string) => void;
  onAnswer: (questionId: number, answer: string) => void;
  onDeleteQuestion: (questionId: number) => void;
  onDeleteAnswer: (questionId: number, answerId: number) => void;
}) {
  const [search, setSearch] = useState("");
  const [asking, setAsking] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: "question"; questionId: number } |
    { kind: "answer"; questionId: number; answerId: number } | null
  >(null);
  const currentProviderId = PROFESSIONALS[0].id;

  const normalize = (value: string) => value.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const visibleQuestions = questions.filter((question) =>
    normalize(`${question.title} ${question.details} ${question.category} ${question.answers.map((answer) => answer.text).join(" ")}`)
      .includes(normalize(search.trim()))
  );

  const publishQuestion = () => {
    if (!title.trim() || !details.trim()) return;
    onAsk(title.trim(), details.trim());
    setTitle("");
    setDetails("");
    setSearch("");
    setAsking(false);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-14">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted" aria-label="Voltar à vitrine de serviços">
          <ArrowLeft size={19} />
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-foreground">Dúvidas entre prestadores</h1>
          <p className="text-xs text-muted-foreground">Aprenda, pergunte e compartilhe experiências</p>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-24 pt-4">
        <div className="rounded-3xl border border-border bg-card p-4">
          <p className="text-sm font-bold text-foreground">Precisa de ajuda em um serviço?</p>
          <p className="mt-1 text-xs text-muted-foreground">As perguntas desta área aparecem apenas para prestadores.</p>
          <button type="button" onClick={() => setAsking((previous) => !previous)} className="mt-3 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground">
            {asking ? "Cancelar pergunta" : "Fazer uma pergunta"}
          </button>
          {asking && (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-bold text-foreground">Sua dúvida
                <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Ex.: como preparar um orçamento?" className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm" />
              </label>
              <label className="block text-xs font-bold text-foreground">Explique o contexto
                <textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={3} placeholder="Conte o que você já tentou e o que precisa saber" className="mt-1 w-full resize-none rounded-xl border border-border bg-background p-3 text-sm" />
              </label>
              <button type="button" onClick={publishQuestion} disabled={!title.trim() || !details.trim()} className="w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground disabled:opacity-40">Publicar dúvida</button>
            </div>
          )}
        </div>

        <label className="block text-xs font-bold text-foreground">Buscar dúvidas e respostas
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquise um assunto" className="mt-2 w-full rounded-2xl border border-border bg-card p-3 text-sm" />
        </label>

        {visibleQuestions.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            {search ? "Nenhuma dúvida encontrada. Tente outra busca." : "Ainda não há dúvidas. Faça a primeira pergunta."}
          </p>
        )}

        {visibleQuestions.map((question) => (
          <article key={question.id} className="rounded-3xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-primary">{question.category} · {question.author}</p>
            <h2 className="mt-2 text-base font-extrabold text-foreground">{question.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{question.details}</p>
            {question.authorId === currentProviderId && (
              <button type="button" onClick={() => setDeleteTarget({ kind: "question", questionId: question.id })} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-destructive" aria-label={`Excluir dúvida: ${question.title}`}><Trash2 size={14} /> Excluir dúvida</button>
            )}
            <div className="mt-4 border-t border-border pt-3">
              <p className="text-xs font-bold text-foreground">{question.answers.length} {question.answers.length === 1 ? "resposta" : "respostas"}</p>
              {question.answers.map((answer) => (
                <div key={answer.id} className="mt-3 rounded-2xl bg-muted/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">{answer.author}</p>
                    {answer.authorId === currentProviderId && (
                      <button type="button" onClick={() => setDeleteTarget({ kind: "answer", questionId: question.id, answerId: answer.id })} className="inline-flex items-center gap-1 text-xs font-bold text-destructive" aria-label="Excluir minha resposta"><Trash2 size={14} /> Excluir</button>
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{answer.text}</p>
                </div>
              ))}
              {answeringId === question.id ? (
                <div className="mt-3 space-y-2">
                  <label className="block text-xs font-bold text-foreground">Sua resposta
                    <textarea value={answerText} onChange={(event) => setAnswerText(event.target.value)} maxLength={1000} rows={3} className="mt-1 w-full resize-none rounded-xl border border-border bg-background p-3 text-sm" />
                  </label>
                  <button type="button" disabled={!answerText.trim()} onClick={() => { onAnswer(question.id, answerText.trim()); setAnsweringId(null); setAnswerText(""); }} className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-40">Enviar resposta</button>
                  <button type="button" onClick={() => { setAnsweringId(null); setAnswerText(""); }} className="ml-2 text-xs font-bold text-muted-foreground">Cancelar</button>
                </div>
              ) : (
                <button type="button" onClick={() => setAnsweringId(question.id)} className="mt-3 text-xs font-bold text-primary">Responder dúvida</button>
              )}
            </div>
          </article>
        ))}
      </div>

      {deleteTarget && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 px-5" role="presentation" onClick={() => setDeleteTarget(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="delete-community-title" className="w-full max-w-sm rounded-3xl bg-card p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <h2 id="delete-community-title" className="text-lg font-extrabold text-foreground">{deleteTarget.kind === "question" ? "Excluir dúvida?" : "Excluir resposta?"}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{deleteTarget.kind === "question" ? "A dúvida e todas as respostas dela serão removidas." : "Sua resposta será removida desta dúvida."}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl bg-muted py-3 text-sm font-bold text-foreground">Cancelar</button>
              <button type="button" onClick={() => {
                if (deleteTarget.kind === "question") onDeleteQuestion(deleteTarget.questionId);
                else onDeleteAnswer(deleteTarget.questionId, deleteTarget.answerId);
                setDeleteTarget(null);
              }} className="rounded-xl bg-destructive py-3 text-sm font-bold text-destructive-foreground">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProviderFeedScreen({
  onNewPost,
  onNewStory,
  onReels,
  onQuestions,
  feedPosts,
  stories,
}: {
  onNewPost: () => void;
  onNewStory: () => void;
  onReels: (postId?: number) => void;
  onQuestions: () => void;
  feedPosts: typeof FEED_POSTS;
  stories: StoryPost[];
}) {
  /* =====================================================
     CURTIDAS
  ===================================================== */

  const [likedPosts, setLikedPosts] =
    useState<number[]>([]);

  const [likedComments, setLikedComments] =
    useState<number[]>([]);

  /* =====================================================
     POST SELECIONADO
  ===================================================== */

  const [selectedPost, setSelectedPost] =
    useState<
      typeof FEED_POSTS[number] | null
    >(null);

  /* =====================================================
     COMENTÁRIO
  ===================================================== */

  const [commentText, setCommentText] =
    useState("");

  /* =====================================================
     RESPOSTA
  ===================================================== */

  const [replyText, setReplyText] =
    useState("");

  const [replyingTo, setReplyingTo] =
    useState<number | null>(null);

  /* =====================================================
     STORY
  ===================================================== */

  const [selectedStory, setSelectedStory] =
    useState<StoryPost | null>(null);

  /* =====================================================
     COMENTÁRIOS PERSONALIZADOS
  ===================================================== */

  const [commentsByPost, setCommentsByPost] =
    useState<
      Record<
        number,
        typeof FEED_POSTS[number]["comments"]
      >
    >({});

  /* =====================================================
     PROFISSIONAIS COM STORIES/CONTEÚDOS
  ===================================================== */

  const storyProfessionals =
    stories.filter(
      (post, index, self) =>
        index ===
        self.findIndex(
          (item) =>
            item.proId === post.proId
        )
    );

  /* =====================================================
     COMENTÁRIOS
  ===================================================== */

  const getComments = (
    post: typeof FEED_POSTS[number]
  ) => {
    return (
      commentsByPost[post.id] ??
      post.comments ??
      []
    );
  };

  /* =====================================================
     COMENTÁRIOS DO POST ABERTO
  ===================================================== */

  const selectedComments =
    selectedPost
      ? getComments(selectedPost)
      : [];

  /* =====================================================
     CURTIR POST
  ===================================================== */

  const alternarCurtidaPost = (
    postId: number
  ) => {
    setLikedPosts((anterior) =>
      anterior.includes(postId)
        ? anterior.filter(
            (id) => id !== postId
          )
        : [...anterior, postId]
    );
  };

  /* =====================================================
     CURTIR COMENTÁRIO
  ===================================================== */

  const alternarCurtidaComentario = (
    commentId: number
  ) => {
    setLikedComments((anterior) =>
      anterior.includes(commentId)
        ? anterior.filter(
            (id) => id !== commentId
          )
        : [...anterior, commentId]
    );
  };

  /* =====================================================
     ENVIAR COMENTÁRIO
  ===================================================== */

  const enviarComentario = () => {
    if (
      !selectedPost ||
      !commentText.trim()
    ) {
      return;
    }

    const novoComentario = {
      id: Date.now(),
      name: "Você",
      text: commentText.trim(),
      likes: 0,
      time: "agora",
      replies: [],
    };

    const comentariosAtuais =
      getComments(selectedPost);

    const comentariosAtualizados = [
      ...comentariosAtuais,
      novoComentario,
    ];

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });

    setCommentText("");
  };

  /* =====================================================
     EXCLUIR COMENTÁRIO
  ===================================================== */

  const excluirComentario = (
    commentId: number
  ) => {
    if (!selectedPost) {
      return;
    }

    const comentariosAtualizados =
      getComments(selectedPost).filter(
        (comment) =>
          comment.id !== commentId
      );

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });

    if (
      replyingTo === commentId
    ) {
      setReplyingTo(null);
      setReplyText("");
    }
  };

  /* =====================================================
     ENVIAR RESPOSTA
  ===================================================== */

  const enviarResposta = (
    commentId: number
  ) => {
    if (
      !selectedPost ||
      !replyText.trim()
    ) {
      return;
    }

    const comentariosAtuais =
      getComments(selectedPost);

    const comentariosAtualizados =
      comentariosAtuais.map(
        (comment) => {

          if (
            comment.id !==
            commentId
          ) {
            return comment;
          }

          return {
            ...comment,
            replies: [
              ...(comment.replies ??
                []),
              {
                id: Date.now(),
                user: "Você",
                text:
                  replyText.trim(),
                likes: 0,
                time: "agora",
              },
            ],
          };
        }
      );

    setCommentsByPost((anterior) => ({
      ...anterior,
      [selectedPost.id]:
        comentariosAtualizados,
    }));

    setSelectedPost({
      ...selectedPost,
      comments:
        comentariosAtualizados,
    });

    setReplyText("");
    setReplyingTo(null);
  };

  /* =====================================================
     FECHAR STORY
  ===================================================== */

  const fecharStory = () => {
    setSelectedStory(null);
  };

  /* =====================================================
     FECHAR COMENTÁRIOS
  ===================================================== */

  const fecharComentarios = () => {
    setSelectedPost(null);
    setCommentText("");
    setReplyText("");
    setReplyingTo(null);
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-hidden">

      {/* =================================================
          CABEÇALHO
      ================================================= */}

      <div className="px-4 pt-14 pb-4 bg-background flex items-center justify-between flex-shrink-0">

        <div>

          <h1
            className="text-2xl font-extrabold text-foreground"
            style={{
              fontFamily:
                "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Vitrine de serviços
          </h1>

          <p className="text-xs text-muted-foreground mt-0.5">
            Publicações para apresentar seu trabalho aos clientes
          </p>

        </div>

        <button
          type="button"
          onClick={onNewPost}
          className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg active:scale-95 transition-transform"
          aria-label="Criar publicação"
        >
          <PlusSquare
            size={18}
            className="text-white"
            aria-hidden="true"
          />
        </button>

      </div>

      <div className="px-4 pb-4">
        <button type="button" onClick={() => onReels()} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-left">
          <span><span className="block text-sm font-extrabold text-foreground">Reels verticais</span><span className="block text-xs text-muted-foreground">Assista aos vídeos curtos em tela cheia</span></span>
          <ChevronRight size={18} className="text-primary" />
        </button>
        <button
          type="button"
          onClick={onQuestions}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-left active:scale-[0.99]"
        >
          <span>
            <span className="block text-sm font-extrabold text-foreground">Dúvidas entre prestadores</span>
            <span className="mt-1 block text-xs text-muted-foreground">Pergunte, responda e aprenda com a comunidade</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-primary" />
        </button>
      </div>

      {/* =================================================
          STORIES / RESULTADOS
      ================================================= */}

      {(
        <div className="bg-background border-b border-border flex-shrink-0">

          <div className="px-4 pt-2 pb-3">

            <div className="flex items-center justify-between mb-2">

              <p className="text-xs font-extrabold text-foreground">
                Stories de profissionais
              </p>

              <span className="text-[10px] text-muted-foreground">
                Toque para assistir
              </span>

            </div>

            <div className="flex gap-4 overflow-x-auto pb-1">

              <button type="button" onClick={onNewStory} className="flex flex-shrink-0 flex-col items-center gap-1.5 active:scale-95" aria-label="Adicionar Story">
                <span className="flex h-[66px] w-[66px] items-center justify-center rounded-full border-2 border-dashed border-primary bg-primary/5 text-primary"><Plus size={24} /></span>
                <span className="text-[10px] font-semibold text-foreground">Seu Story</span>
              </button>

              {storyProfessionals.map(
                (story) => (
                  <button
                    key={story.proId}
                    type="button"
                    onClick={() =>
                      setSelectedStory(
                        story
                      )
                    }
                    className="flex flex-col items-center gap-1.5 flex-shrink-0 active:scale-95 transition"
                    aria-label={`Abrir conteúdo de ${story.proName}`}
                  >

                    <div className="w-[66px] h-[66px] rounded-full p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">

                      <div className="w-full h-full rounded-full bg-background p-[2px]">

                        <img
                          src={story.proPhoto}
                          alt={`Foto de ${story.proName}`}
                          className="w-full h-full rounded-full object-cover"
                        />

                      </div>

                    </div>

                    <span className="text-[10px] font-semibold text-foreground max-w-[68px] truncate">
                      {story.proName}
                    </span>

                  </button>
                )
              )}

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          PUBLICAÇÕES PARA CLIENTES
      ================================================= */}

      <div className="flex-1 overflow-y-auto pb-24">

        {feedPosts.length > 0 ? (
          feedPosts.map(
            (post) => {

              const isLiked =
                likedPosts.includes(
                  post.id
                );

              const comments =
                getComments(post);

              return (
                <article
                  key={post.id}
                  className="bg-card border-b border-border"
                >

                  {/* AUTOR */}

                  <div className="flex items-center gap-3 px-4 py-4">

                    <button
                      type="button"
                      onClick={() => {
                        const story = storyProfessionals.find((item) => item.proId === post.proId);
                        if (story) setSelectedStory(story);
                      }}
                      disabled={!storyProfessionals.some((item) => item.proId === post.proId)}
                      className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex-shrink-0 active:scale-95 transition-transform disabled:bg-muted"
                      aria-label={`Abrir conteúdo de ${post.proName}`}
                    >

                      <div className="w-full h-full rounded-full bg-background p-[2px]">

                        <img
                          src={post.proPhoto}
                          alt={`Foto de ${post.proName}`}
                          className="w-full h-full rounded-full object-cover"
                        />

                      </div>

                    </button>

                    <div className="flex-1 min-w-0">

                      <p className="text-sm font-extrabold text-foreground truncate">
                        {post.proName}
                      </p>

                      <div className="flex items-center gap-1.5 mt-0.5">

                        <span className="text-[10px] text-muted-foreground truncate">
                          {post.category}
                        </span>

                        <span className="text-[10px] text-muted-foreground">
                          •
                        </span>

                        <span className="text-[10px] text-muted-foreground flex-shrink-0">
                          {post.time}
                        </span>

                      </div>

                    </div>

                  </div>

                  {/* TEXTO */}

                  {post.text && (
                    <div className="px-4 pb-3">

                      <p className="text-sm text-foreground leading-relaxed">
                        {post.text}
                      </p>

                    </div>
                  )}

                  {/* FOTO */}

                  {post.photos && post.photos.length > 1 ? (
                    <div className="grid grid-cols-2 gap-1 p-1">
                      {post.photos.map((url, index) => (
                        <img key={index} src={url} alt={`Foto ${index + 1} de ${post.proName}`} className="aspect-square w-full rounded-lg object-cover" />
                      ))}
                    </div>
                  ) : post.photo && (
                    <img
                      src={post.photo}
                      alt={`Publicação de ${post.proName}`}
                      className="w-full max-h-[500px] object-cover"
                    />
                  )}

                  {/* VÍDEO */}

                  {post.video && (
                    <div className={`relative w-full overflow-hidden bg-black ${post.videoFormat === "long" ? "aspect-video" : "aspect-[9/16] max-h-[620px]"}`}>

                      <video
                        src={post.video}
                        className="w-full h-full object-contain"
                        controls
                        playsInline
                        preload="metadata"
                      />

                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white text-[10px] font-extrabold">
                        {post.videoFormat === "long" ? "VÍDEO LONGO" : "REEL"}
                      </div>
                      {post.videoFormat !== "long" && (
                        <button type="button" onClick={() => onReels(post.id)} className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white">Ver na vertical</button>
                      )}

                    </div>
                  )}

                  {/* AÇÕES */}

                  <div className="px-4 py-3">

                    <div className="flex items-center gap-5">

                      {/* CURTIR */}

                      <button
                        type="button"
                        onClick={() =>
                          alternarCurtidaPost(
                            post.id
                          )
                        }
                        className={`flex items-center gap-1.5 transition ${
                          isLiked
                            ? "text-red-500"
                            : "text-muted-foreground"
                        }`}
                        aria-label={
                          isLiked
                            ? "Remover curtida"
                            : "Curtir publicação"
                        }
                      >

                        <Heart
                          size={19}
                          className={
                            isLiked
                              ? "fill-red-500"
                              : ""
                          }
                        />

                        <span className="text-xs font-bold">
                          {post.likes +
                            (isLiked
                              ? 1
                              : 0)}
                        </span>

                      </button>

                      {/* COMENTÁRIOS */}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPost(
                            post
                          );
                          setCommentText("");
                          setReplyText("");
                          setReplyingTo(null);
                        }}
                        className="flex items-center gap-1.5 text-muted-foreground"
                        aria-label={`Abrir comentários de ${post.proName}`}
                      >

                        <MessageCircle
                          size={19}
                        />

                        <span className="text-xs font-bold">
                          {comments.length}
                        </span>

                      </button>

                    </div>

                  </div>

                </article>
              );
            }
          )
        ) : (
          <div className="px-5 py-12 text-center">

            <div className="w-16 h-16 rounded-3xl bg-muted mx-auto flex items-center justify-center">

              <Grid
                size={24}
                className="text-muted-foreground"
                aria-hidden="true"
              />

            </div>

            <p className="mt-4 text-sm font-extrabold text-foreground">
              O feed está vazio
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Quando houver publicações, elas aparecerão aqui.
            </p>

          </div>
        )}

      </div>

      {/* =================================================
          STORY
      ================================================= */}

      {selectedStory && (
        <div
          className="fixed inset-0 z-[10000] bg-black flex items-center justify-center"
          onClick={fecharStory}
        >

          <div
            className="relative w-full h-full max-w-md bg-black flex items-center justify-center"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* BARRA */}

            <div className="absolute top-5 left-4 right-4 z-20 h-1 bg-white/30 rounded-full overflow-hidden">

              <div className="h-full w-full bg-white rounded-full" />

            </div>

            {/* AUTOR */}

            <div className="absolute top-9 left-4 z-20 flex items-center gap-2">

              <img
                src={selectedStory.proPhoto}
                alt={`Foto de ${selectedStory.proName}`}
                className="w-9 h-9 rounded-full object-cover border-2 border-white"
              />

              <div>

                <p className="text-white text-xs font-bold">
                  {selectedStory.proName}
                </p>

                <p className="text-white/70 text-[10px]">
                  {selectedStory.time}
                </p>

              </div>

            </div>

            {/* FECHAR */}

            <button
              type="button"
              onClick={fecharStory}
              className="absolute top-12 right-4 z-30 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center active:scale-95 transition-transform"
              aria-label="Fechar story"
            >
              <span className="text-2xl leading-none">
                ×
              </span>
            </button>

            <button type="button" onClick={() => {
              const authorStories = stories.filter((item) => item.proId === selectedStory.proId);
              setSelectedStory(authorStories[authorStories.findIndex((item) => item.id === selectedStory.id) + 1] ?? null);
            }} className="absolute right-4 top-1/2 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white" aria-label="Próximo Story"><ChevronRight size={22} /></button>

            {/* CONTEÚDO */}

            {selectedStory.video ? (
              <video
                src={selectedStory.video}
                className="w-full h-full object-contain"
                autoPlay
                controls
                playsInline
              />
            ) : selectedStory.photo ? (
              <img
                src={selectedStory.photo}
                alt={`Publicação de ${selectedStory.proName}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="px-8 text-center">

                <p className="text-white text-lg font-semibold leading-relaxed">
                  {selectedStory.text}
                </p>

              </div>
            )}

            {selectedStory.text && (selectedStory.photo || selectedStory.video) && (
              <p className="absolute bottom-16 left-4 right-4 z-20 rounded-xl bg-black/60 p-3 text-sm text-white backdrop-blur-sm">{selectedStory.text}</p>
            )}

            {/* CATEGORIA */}

            <div className="absolute bottom-8 left-4 right-4 z-20">

              <span className="inline-flex px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold">
                {selectedStory.category}
              </span>

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          COMENTÁRIOS
      ================================================= */}

      {selectedPost && (
        <div
          className="absolute inset-0 z-50 flex items-end bg-black/40 backdrop-blur-[1px]"
          onClick={fecharComentarios}
        >

          <div
            className="w-full bg-background rounded-t-[2rem] max-h-[80%] flex flex-col shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* CABEÇALHO */}

            <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">

              <div>

                <h2 className="font-extrabold text-foreground">
                  Comentários
                </h2>

                <p className="text-xs text-muted-foreground">
                  {selectedComments.length}{" "}
                  {selectedComments.length === 1
                    ? "comentário"
                    : "comentários"}
                </p>

              </div>

              <button
                type="button"
                onClick={fecharComentarios}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Fechar comentários"
              >
                <span className="text-lg text-muted-foreground">
                  ×
                </span>
              </button>

            </div>

            {/* LISTA */}

            <div className="flex-1 overflow-y-auto p-5 space-y-5">

              {selectedComments.length ===
              0 ? (
                <div className="text-center py-10">

                  <MessageCircle
                    size={30}
                    className="mx-auto text-muted-foreground mb-3"
                    aria-hidden="true"
                  />

                  <p className="text-sm font-bold text-foreground">
                    Nenhum comentário ainda
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    Seja o primeiro a comentar.
                  </p>

                </div>
              ) : (
                selectedComments.map(
                  (comment) => {

                    const commentLiked =
                      likedComments.includes(
                        comment.id
                      );

                    return (
                      <div
                        key={comment.id}
                        className="border-b border-border pb-4"
                      >

                        <div className="flex gap-3">

                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">

                            <User
                              size={16}
                              className="text-primary"
                              aria-hidden="true"
                            />

                          </div>

                          <div className="flex-1 min-w-0">

                            <div className="flex items-center justify-between gap-2">

                              <p className="text-xs font-extrabold text-foreground truncate">
                                {comment.name}
                              </p>

                              <span className="text-[9px] text-muted-foreground flex-shrink-0">
                                {comment.time}
                              </span>

                            </div>

                            <p className="text-sm text-muted-foreground mt-1 leading-relaxed break-words">
                              {comment.text}
                            </p>

                            <div className="flex items-center gap-4 mt-3">

                              {/* CURTIR */}

                              <button
                                type="button"
                                onClick={() =>
                                  alternarCurtidaComentario(
                                    comment.id
                                  )
                                }
                                className={`flex items-center gap-1.5 ${
                                  commentLiked
                                    ? "text-red-500"
                                    : "text-muted-foreground"
                                }`}
                                aria-label={
                                  commentLiked
                                    ? "Remover curtida"
                                    : "Curtir comentário"
                                }
                              >

                                <Heart
                                  size={14}
                                  className={
                                    commentLiked
                                      ? "fill-red-500"
                                      : ""
                                  }
                                />

                                <span className="text-[10px] font-bold">
                                  {comment.likes +
                                    (commentLiked
                                      ? 1
                                      : 0)}
                                </span>

                              </button>

                              {/* RESPONDER */}

                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingTo(
                                    comment.id
                                  );
                                  setReplyText("");
                                }}
                                className="text-[10px] font-bold text-primary"
                              >
                                Responder
                              </button>

                              {/* EXCLUIR */}

                              {comment.name ===
                                "Você" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    excluirComentario(
                                      comment.id
                                    )
                                  }
                                  className="text-red-500"
                                  aria-label="Excluir comentário"
                                >
                                  <Trash2
                                    size={14}
                                  />
                                </button>
                              )}

                            </div>

                            {/* CAMPO DE RESPOSTA */}

                            {replyingTo ===
                              comment.id && (
                              <div className="flex gap-2 mt-3">

                                <input
                                  value={replyText}
                                  onChange={(event) =>
                                    setReplyText(
                                      event.target.value
                                    )
                                  }
                                  onKeyDown={(event) => {
                                    if (
                                      event.key ===
                                      "Enter"
                                    ) {
                                      event.preventDefault();
                                      enviarResposta(
                                        comment.id
                                      );
                                    }
                                  }}
                                  placeholder="Responder comentário..."
                                  maxLength={500}
                                  className="flex-1 min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    enviarResposta(
                                      comment.id
                                    )
                                  }
                                  disabled={
                                    !replyText.trim()
                                  }
                                  className="bg-primary text-primary-foreground px-3 rounded-xl text-xs font-bold disabled:opacity-40"
                                >
                                  Enviar
                                </button>

                              </div>
                            )}

                            {/* RESPOSTAS */}

                            {comment.replies &&
                              comment.replies.length >
                                0 && (
                                <div className="ml-4 mt-3 space-y-3">

                                  {comment.replies.map(
                                    (reply) => (
                                      <div
                                        key={reply.id}
                                        className="border-l-2 border-border pl-3"
                                      >

                                        <div className="flex items-center justify-between gap-2">

                                          <p className="font-bold text-xs text-foreground">
                                            {reply.user}
                                          </p>

                                          <span className="text-[9px] text-muted-foreground">
                                            {reply.time}
                                          </span>

                                        </div>

                                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                          {reply.text}
                                        </p>

                                      </div>
                                    )
                                  )}

                                </div>
                              )}

                          </div>

                        </div>

                      </div>
                    );
                  }
                )
              )}

            </div>

            {/* NOVO COMENTÁRIO */}

            <div
              className="p-4 border-t border-border flex items-center gap-2 flex-shrink-0"
              style={{
                paddingBottom:
                  "max(1rem, env(safe-area-inset-bottom))",
              }}
            >

              <input
                value={commentText}
                onChange={(event) =>
                  setCommentText(
                    event.target.value
                  )
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter"
                  ) {
                    event.preventDefault();
                    enviarComentario();
                  }
                }}
                placeholder="Escreva um comentário..."
                maxLength={500}
                className="flex-1 min-w-0 h-11 px-4 rounded-2xl bg-muted border border-border outline-none text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
              />

              <button
                type="button"
                onClick={enviarComentario}
                disabled={
                  !commentText.trim()
                }
                className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center disabled:opacity-40 active:scale-95 transition"
                aria-label="Enviar comentário"
              >

                <Send
                  size={17}
                  className="text-white"
                  aria-hidden="true"
                />

              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
type ProviderReceivingAccount = {
  bank: string;
  accountType: "corrente" | "poupanca";
  agency: string;
  account: string;
  accountDigit: string;
  holderName: string;
  document: string;
};

function ReceivingMethodsScreen({
  onBack,
  registeredAccount,
  onSave,
  onOpenEarnings,
}: {
  onBack: () => void;
  registeredAccount: ProviderReceivingAccount | null;
  onSave: (account: ProviderReceivingAccount) => void;
  onOpenEarnings: () => void;
}) {
  /* =====================================================
     ESTADOS
  ===================================================== */

  const [accountType, setAccountType] =
    useState<"corrente" | "poupanca">(
      registeredAccount?.accountType ?? "corrente"
    );

  const [bank, setBank] =
    useState(registeredAccount?.bank ?? "");

  const [agency, setAgency] =
    useState(registeredAccount?.agency ?? "");

  const [account, setAccount] =
    useState(registeredAccount?.account ?? "");

  const [accountDigit, setAccountDigit] =
    useState(registeredAccount?.accountDigit ?? "");

  const [holderName, setHolderName] =
    useState(registeredAccount?.holderName ?? "");

  const [document, setDocument] =
    useState(registeredAccount?.document ?? "");

  const [saved, setSaved] =
    useState(Boolean(registeredAccount));

  const [message, setMessage] =
    useState<string | null>(null);

  /* =====================================================
     FORMATAÇÃO
  ===================================================== */

  const formatarDocumento = (
    value: string
  ) => {
    const digits = value
      .replace(/\D/g, "")
      .slice(0, 14);

    if (digits.length <= 11) {
      return digits
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(
          /(\d{3})(\d)/,
          "$1.$2"
        )
        .replace(
          /(\d{3})(\d{1,2})$/,
          "$1-$2"
        );
    }

    return digits
      .replace(
        /^(\d{2})(\d)/,
        "$1.$2"
      )
      .replace(
        /^(\d{2})\.(\d{3})(\d)/,
        "$1.$2.$3"
      )
      .replace(
        /\.(\d{3})(\d)/,
        ".$1/$2"
      )
      .replace(
        /(\d{4})(\d{1,2})$/,
        "$1-$2"
      );
  };

  /* =====================================================
     VALIDAÇÃO
  ===================================================== */

  const documentoLimpo =
    document.replace(/\D/g, "");

  const formularioValido =
    bank.trim().length >= 2 &&
    agency.replace(/\D/g, "").length > 0 &&
    account.replace(/\D/g, "").length > 0 &&
    accountDigit.trim().length === 1 &&
    holderName.trim().length >= 3 &&
    (documentoLimpo.length === 11 ||
      documentoLimpo.length === 14);

  /* =====================================================
     SALVAR
  ===================================================== */

  const salvarConta = () => {
    if (!formularioValido) {
      setMessage(
        "Preencha todos os dados corretamente antes de salvar."
      );

      setSaved(false);

      return;
    }

    // Compartilha a conta entre as abas durante esta sessão de demonstração.
    onSave({
      bank: bank.trim(),
      accountType,
      agency: agency.trim(),
      account: account.trim(),
      accountDigit: accountDigit.trim(),
      holderName: holderName.trim(),
      document: documentoLimpo,
    });

    setSaved(true);

    setMessage(
      "Conta bancária salva para a simulação de saques."
    );
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background overflow-y-auto">

      {/* =====================================================
          CABEÇALHO
      ===================================================== */}

      <div className="flex items-center gap-3 px-4 pt-14 pb-4 flex-shrink-0">

        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-transform"
        >
          <ArrowLeft
            size={18}
            className="text-foreground"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0">

          <h1
            className="text-lg font-extrabold text-foreground truncate"
            style={{
              fontFamily:
                "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Formas de recebimento
          </h1>

          <p className="text-xs text-muted-foreground">
            Configure onde receber seus pagamentos
          </p>

        </div>

      </div>

      <div className="px-4 pb-10 space-y-5">

        {/* =================================================
            MENSAGEM
        ================================================= */}

        {message && (
          <div
            className={`rounded-2xl border p-3.5 ${
              saved
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >

            <div className="flex items-start gap-2.5">

              <CheckCircle
                size={16}
                className={
                  saved
                    ? "text-green-600 flex-shrink-0"
                    : "text-red-500 flex-shrink-0"
                }
              />

              <p
                className={`text-xs font-semibold leading-relaxed ${
                  saved
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {message}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            CONTA BANCÁRIA
        ================================================= */}

        <div className="bg-card rounded-3xl border border-border p-5 space-y-4">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">

              <Landmark
                size={20}
                className="text-primary"
                aria-hidden="true"
              />

            </div>

            <div className="min-w-0">

              <p className="font-extrabold text-sm text-foreground">
                Conta bancária
              </p>

              <p className="text-xs text-muted-foreground">
                Conta onde você receberá seus ganhos
              </p>

            </div>

          </div>

          {/* BANCO */}

          <div>

            <label
              htmlFor="bank"
              className="text-xs font-bold text-foreground mb-1.5 block"
            >
              Banco
            </label>

            <input
              id="bank"
              type="text"
              value={bank}
              onChange={(event) =>
                setBank(event.target.value)
              }
              placeholder="Ex.: Banco do Brasil"
              autoComplete="organization"
              className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
            />

          </div>

          {/* TIPO DE CONTA */}

          <div>

            <label className="text-xs font-bold text-foreground mb-1.5 block">
              Tipo de conta
            </label>

            <div className="grid grid-cols-2 gap-2">

              <button
                type="button"
                onClick={() =>
                  setAccountType(
                    "corrente"
                  )
                }
                className={`py-3 rounded-2xl border-2 text-sm font-bold transition-all active:scale-[0.98] ${
                  accountType ===
                  "corrente"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-muted text-foreground"
                }`}
                aria-pressed={
                  accountType ===
                  "corrente"
                }
              >
                Conta corrente
              </button>

              <button
                type="button"
                onClick={() =>
                  setAccountType(
                    "poupanca"
                  )
                }
                className={`py-3 rounded-2xl border-2 text-sm font-bold transition-all active:scale-[0.98] ${
                  accountType ===
                  "poupanca"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-muted text-foreground"
                }`}
                aria-pressed={
                  accountType ===
                  "poupanca"
                }
              >
                Poupança
              </button>

            </div>

          </div>

          {/* AGÊNCIA */}

          <div>

            <label
              htmlFor="agency"
              className="text-xs font-bold text-foreground mb-1.5 block"
            >
              Agência
            </label>

            <input
              id="agency"
              type="text"
              inputMode="numeric"
              value={agency}
              onChange={(event) =>
                setAgency(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10)
                )
              }
              placeholder="0000"
              maxLength={10}
              autoComplete="off"
              className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
            />

          </div>

          {/* CONTA + DÍGITO */}

          <div className="grid grid-cols-[1fr_90px] gap-3">

            <div>

              <label
                htmlFor="account"
                className="text-xs font-bold text-foreground mb-1.5 block"
              >
                Conta
              </label>

              <input
                id="account"
                type="text"
                inputMode="numeric"
                value={account}
                onChange={(event) =>
                  setAccount(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 20)
                  )
                }
                placeholder="00000000"
                maxLength={20}
                autoComplete="off"
                className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
              />

            </div>

            <div>

              <label
                htmlFor="accountDigit"
                className="text-xs font-bold text-foreground mb-1.5 block"
              >
                Dígito
              </label>

              <input
                id="accountDigit"
                type="text"
                inputMode="numeric"
                value={accountDigit}
                onChange={(event) =>
                  setAccountDigit(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 1)
                  )
                }
                placeholder="0"
                maxLength={1}
                autoComplete="off"
                className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
              />

            </div>

          </div>

        </div>

        {/* =================================================
            TITULAR
        ================================================= */}

        <div className="bg-card rounded-3xl border border-border p-5 space-y-4">

          <div>

            <p className="font-extrabold text-sm text-foreground">
              Dados do titular
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              A conta deve estar no nome do titular cadastrado.
            </p>

          </div>

          {/* NOME */}

          <div>

            <label
              htmlFor="holderName"
              className="text-xs font-bold text-foreground mb-1.5 block"
            >
              Nome completo
            </label>

            <input
              id="holderName"
              type="text"
              value={holderName}
              onChange={(event) =>
                setHolderName(
                  event.target.value
                )
              }
              placeholder="Nome do titular"
              autoComplete="name"
              className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
            />

          </div>

          {/* CPF / CNPJ */}

          <div>

            <label
              htmlFor="document"
              className="text-xs font-bold text-foreground mb-1.5 block"
            >
              CPF ou CNPJ
            </label>

            <input
              id="document"
              type="text"
              inputMode="numeric"
              value={document}
              onChange={(event) =>
                setDocument(
                  formatarDocumento(
                    event.target.value
                  )
                )
              }
              placeholder="CPF ou CNPJ"
              maxLength={18}
              autoComplete="off"
              className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary"
            />

            <p className="text-[10px] text-muted-foreground mt-1">
              Informe 11 dígitos para CPF ou 14 para CNPJ.
            </p>

          </div>

        </div>

        {/* =================================================
            CONTA PRINCIPAL
        ================================================= */}

        {saved && <div className="flex items-center gap-3 bg-card rounded-2xl border border-border p-4">

          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-950/30 flex items-center justify-center flex-shrink-0">

            <CheckCircle
              size={18}
              className="text-green-600 dark:text-green-400"
              aria-hidden="true"
            />

          </div>

          <div className="flex-1 min-w-0">

            <p className="text-sm font-bold text-foreground">
              Conta principal
            </p>

            <p className="text-xs text-muted-foreground">
              Esta será a conta usada para seus recebimentos.
            </p>

          </div>

          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">

            <Check
              size={11}
              className="text-white"
              aria-hidden="true"
            />

          </div>

        </div>}

        {/* =================================================
            SEGURANÇA
        ================================================= */}

        <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-2xl p-4">

          <Shield
            size={16}
            className="text-blue-600 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />

          <div>

            <p className="text-xs font-bold text-blue-800 dark:text-blue-200">
              Seus dados estão protegidos
            </p>

            <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-1 leading-relaxed">
              No aplicativo real, os dados bancários deverão ser
              enviados de forma segura para o backend e não
              armazenados diretamente no dispositivo.
            </p>

          </div>

        </div>

        {/* =================================================
            SALVAR
        ================================================= */}

        <button
          type="button"
          onClick={salvarConta}
          disabled={!formularioValido}
          className={`w-full py-4 rounded-2xl font-bold text-base shadow-lg transition-all ${
            formularioValido
              ? "bg-primary text-primary-foreground active:scale-[0.98]"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          {saved
            ? "Conta salva"
            : "Salvar conta bancária"}
        </button>

        {saved && registeredAccount && (
          <button
            type="button"
            onClick={onOpenEarnings}
            className="w-full py-4 rounded-2xl border-2 border-primary text-primary font-bold text-base active:scale-[0.98] transition-all"
          >
            Ir para saque
          </button>
        )}

      </div>
    </div>
  );
}
// =====================================================
// CLIENTE — FAVORITOS
// =====================================================

function ClientFavoritesScreen({
  onBack,
  favoriteIds,
  onPro,
  onToggleFavorite,
}: {
  onBack: () => void;
  favoriteIds: number[];
  onPro: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}) {
  const favoritos = PROFESSIONALS.filter((pro) =>
    favoriteIds.includes(pro.id)
  );

  return (
    <div className="absolute inset-0 bg-background overflow-y-auto">
      <div className="px-4 pt-14 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition-all"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1 className="text-lg font-extrabold text-foreground">
              Favoritos
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {favoritos.length} profissional{favoritos.length === 1 ? "" : "is"} salvo{favoritos.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {favoritos.length === 0 ? (
          <div className="mt-8 text-center py-12">
            <div className="w-16 h-16 rounded-3xl bg-pink-100 dark:bg-pink-950/30 mx-auto flex items-center justify-center">
              <Heart size={26} className="text-pink-600 dark:text-pink-400" />
            </div>
            <p className="mt-4 text-sm font-extrabold text-foreground">
              Nenhum favorito ainda
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Salve profissionais pelo coração no perfil deles.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {favoritos.map((pro) => (
              <div
                key={pro.id}
                className="flex items-center gap-3 rounded-3xl border border-border bg-card p-3 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => onPro(pro.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <img
                    src={pro.photo}
                    alt={`Foto de ${pro.name}`}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-foreground">
                      {pro.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pro.category} • ⭐ {pro.rating}
                    </p>
                    <p className="mt-1 text-xs font-bold text-primary">
                      {pro.price}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(pro.id)}
                  className="h-10 w-10 rounded-2xl bg-pink-50 flex items-center justify-center"
                  aria-label={`Remover ${pro.name} dos favoritos`}
                >
                  <Heart size={18} className="fill-pink-500 text-pink-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


function ClientNotificationsScreen({
  onBack,
  onNav,
  notifications,
  setNotifications,
}: {
  onBack: () => void;
  onNav: (screen: Screen) => void;
  notifications: ClientNotification[];
  setNotifications: Dispatch<
    SetStateAction<ClientNotification[]>
  >;
}) {
  type NotificationFilter =
    | "all"
    | "message"
    | "quote"
    | "payment"
    | "service"
    | "alert";

  const [filter, setFilter] =
    useState<NotificationFilter>("all");

  const unread =
    notifications.filter((item) => !item.read).length;

  const filteredNotifications =
    filter === "all"
      ? notifications
      : filter === "alert"
        ? notifications.filter(
            (item) =>
              item.type === "alert" ||
              item.type === "invoice"
          )
        : notifications.filter(
            (item) => item.type === filter
          );

  const filters: {
    id: NotificationFilter;
    label: string;
  }[] = [
    { id: "all", label: "Todas" },
    { id: "message", label: "Mensagens" },
    { id: "quote", label: "Orçamentos" },
    { id: "payment", label: "Pagamentos" },
    { id: "service", label: "Serviços" },
    { id: "alert", label: "Avisos" },
  ];

  const getIcon = (
    type: ClientNotificationType
  ) => {
    switch (type) {
      case "message":
        return MessageCircle;
      case "quote":
        return FileText;
      case "payment":
        return CreditCard;
      case "service":
        return Wrench;
      case "invoice":
        return FileText;
      case "alert":
      default:
        return Info;
    }
  };

  const getLabel = (
    type: ClientNotificationType
  ) => {
    switch (type) {
      case "message":
        return "Mensagem";
      case "quote":
        return "Orçamento";
      case "payment":
        return "Pagamento";
      case "service":
        return "Serviço";
      case "invoice":
        return "Nota fiscal";
      case "alert":
      default:
        return "Aviso";
    }
  };

  const abrirNotificacao = (
    notification: ClientNotification
  ) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id
          ? { ...item, read: true }
          : item
      )
    );

    if (notification.target) {
      onNav(notification.target);
    }
  };

  const removerNotificacao = (
    notificationId: number
  ) => {
    setNotifications((prev) =>
      prev.filter(
        (item) => item.id !== notificationId
      )
    );
  };

  const marcarTodasComoLidas = () => {
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  const limparLidas = () => {
    setNotifications((prev) =>
      prev.filter((item) => !item.read)
    );
  };

  return (
    <div className="absolute inset-0 overflow-y-auto bg-background">
      <div className="mx-auto min-h-full w-full max-w-3xl px-4 pb-24 pt-14">

        {/* CABEÇALHO */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-muted transition active:scale-95"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold text-foreground">
              Notificações
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {unread === 0
                ? "Você está em dia"
                : `${unread} notificação${unread === 1 ? "" : "ões"} não lida${unread === 1 ? "" : "s"}`}
            </p>
          </div>

          {unread > 0 && (
            <button
              type="button"
              onClick={marcarTodasComoLidas}
              className="rounded-xl px-2 py-2 text-[10px] font-extrabold text-primary transition active:scale-95"
            >
              Marcar todas
            </button>
          )}
        </div>

        {/* RESUMO */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-primary p-4 text-primary-foreground shadow-sm">
            <Bell size={19} />
            <p className="mt-4 text-2xl font-black">
              {unread}
            </p>
            <p className="text-[11px] font-semibold text-primary-foreground/75">
              Não lidas
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-4 shadow-sm">
            <CheckCircle size={19} className="text-emerald-500" />
            <p className="mt-4 text-2xl font-black text-foreground">
              {notifications.length}
            </p>
            <p className="text-[11px] font-semibold text-muted-foreground">
              Total de notificações
            </p>
          </div>
        </div>

        {/* FILTROS */}
        <div
          className="mt-5 flex gap-2 overflow-x-auto pb-1"
          style={{ scrollbarWidth: "none" }}
        >
          {filters.map((item) => {
            const active = filter === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-bold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-card text-muted-foreground"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* AÇÕES */}
        {notifications.some((item) => item.read) && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={limparLidas}
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"
            >
              <Trash2 size={13} />
              Limpar lidas
            </button>
          </div>
        )}

        {/* LISTA */}
        <div className="mt-4 space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map(
              (notification) => {
                const Icon =
                  getIcon(notification.type);

                return (
                  <div
                    key={notification.id}
                    className={`relative overflow-hidden rounded-3xl border p-4 shadow-sm transition ${
                      notification.read
                        ? "border-border bg-card"
                        : "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/20"
                    }`}
                  >
                    {!notification.read && (
                      <div className="absolute left-0 top-0 h-full w-1 bg-primary" />
                    )}

                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          abrirNotificacao(
                            notification
                          )
                        }
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                            notification.read
                              ? "bg-muted text-muted-foreground"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          <Icon size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-muted-foreground">
                              {getLabel(
                                notification.type
                              )}
                            </span>

                            {!notification.read && (
                              <span className="h-2 w-2 rounded-full bg-primary" />
                            )}
                          </div>

                          <p className="mt-2 text-sm font-extrabold text-foreground">
                            {notification.title}
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {notification.desc}
                          </p>

                          <div className="mt-3 flex items-center gap-2">
                            <Clock
                              size={12}
                              className="text-muted-foreground"
                            />
                            <span className="text-[10px] font-semibold text-muted-foreground">
                              {notification.time}
                            </span>

                            {notification.target && (
                              <>
                                <span className="text-[10px] text-muted-foreground">
                                  •
                                </span>
                                <span className="text-[10px] font-extrabold text-primary">
                                  Abrir
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          removerNotificacao(
                            notification.id
                          )
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-red-50 hover:text-red-500"
                        aria-label={`Excluir notificação: ${notification.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              }
            )
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Bell
                  size={22}
                  className="text-muted-foreground"
                />
              </div>

              <p className="mt-4 text-sm font-extrabold text-foreground">
                Nenhuma notificação aqui
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Quando houver novidades, elas aparecerão nesta área.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 rounded-3xl bg-muted/60 p-4">
          <p className="text-xs font-bold text-foreground">
            O que aparece aqui?
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            Mensagens, novos orçamentos, atualizações de serviços,
            confirmações de pagamento, notas fiscais e avisos importantes
            da plataforma.
          </p>
        </div>
      </div>
    </div>
  );
}

function ClientAddressesScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  type Address = {
    id: number;
    label: string;
    address: string;
  };

  const storageKey = "aurenservice-client-addresses-v1";

  const [addresses, setAddresses] = useState<Address[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Address[]) : [];
    } catch {
      return [];
    }
  });

  const [label, setLabel] = useState("Casa");
  const [address, setAddress] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(addresses));
    } catch {
      // Persistência local indisponível.
    }
  }, [addresses]);

  const adicionar = () => {
    const endereco = address.trim();
    if (!endereco) return;

    setAddresses((prev) => [
      ...prev,
      {
        id: Date.now(),
        label: label.trim() || "Endereço",
        address: endereco,
      },
    ]);

    setAddress("");
  };

  return (
    <div className="absolute inset-0 overflow-y-auto bg-background">
      <div className="px-4 pt-14 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-10 w-10 rounded-2xl bg-muted flex items-center justify-center"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-extrabold text-foreground">Meus endereços</h1>
            <p className="text-xs text-muted-foreground">Locais usados nos serviços</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-card p-4 space-y-3">
          <input
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Nome do local: Casa, Trabalho..."
            className="w-full rounded-2xl border border-border bg-muted px-4 py-3 text-sm outline-none"
          />
          <textarea
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Rua, número, bairro, cidade..."
            rows={3}
            className="w-full resize-none rounded-2xl border border-border bg-muted px-4 py-3 text-sm outline-none"
          />
          <button
            type="button"
            onClick={adicionar}
            disabled={!address.trim()}
            className="w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-40"
          >
            Adicionar endereço
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {addresses.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-8 text-center">
              <MapPin size={24} className="mx-auto text-muted-foreground" />
              <p className="mt-3 text-sm font-bold text-foreground">Nenhum endereço salvo</p>
            </div>
          ) : (
            addresses.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-3xl border border-border bg-card p-4"
              >
                <MapPin size={18} className="mt-1 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{item.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAddresses((prev) => prev.filter((addressItem) => addressItem.id !== item.id))
                  }
                  className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-500"
                  aria-label={`Excluir endereço ${item.label}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
function App() {
  /* =====================================================
     ESTADOS PRINCIPAIS
  ===================================================== */

  const [screen, setScreen] =
    useState<Screen>("splash");

  const [mode, setMode] =
    useState<UserMode>("cliente");

  const [activeTab, setActiveTab] =
    useState<TabId>("home");

  const [dark, setDark] =
    useState(false);

  const [selCat, setSelCat] =
    useState<string>("");

  const [selPro, setSelPro] =
    useState<number>(1);

  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("aurenservice-favorites-v1");
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [walletBalance, setWalletBalance] = useState(() => {
    if (typeof window === "undefined") return 0;
    const savedBalance = Number(
      window.localStorage.getItem("aurenservice-wallet-balance") ?? "0"
    );
    return Number.isFinite(savedBalance) ? Math.max(0, savedBalance) : 0;
  });

  // Dados bancários ficam apenas na memória deste protótipo.
  // Em produção, o backend deve manter a conta vinculada ao prestador.
  const [providerReceivingAccount, setProviderReceivingAccount] =
    useState<ProviderReceivingAccount | null>(null);
  const [demoWithdrawnCents, setDemoWithdrawnCents] = useState(0);

  const [clientNotifications, setClientNotifications] =
    useState<ClientNotification[]>(() => {
      if (typeof window === "undefined") {
        return INITIAL_CLIENT_NOTIFICATIONS;
      }

      try {
        const raw = window.localStorage.getItem(
          "aurenservice-client-notifications-v1"
        );

        return raw
          ? (JSON.parse(raw) as ClientNotification[])
          : INITIAL_CLIENT_NOTIFICATIONS;
      } catch {
        return INITIAL_CLIENT_NOTIFICATIONS;
      }
    });

  const unreadClientNotifications =
    clientNotifications.filter(
      (item) => !item.read
    ).length;

  const [clientProfile, setClientProfile] = useState<ClientProfile>(() => {
    const fallback: ClientProfile = {
      name: "",
      email: "",
      phone: "",
      birthDate: "",
      cep: "",
      street: "",
      number: "",
      neighborhood: "",
      complement: "",
      city: "",
      state: "SC",
      notifications: true,
      acceptedTerms: false,
      acceptedPrivacy: false,
      termsVersion: CLIENT_VERSAO_TERMOS,
      privacyVersion: CLIENT_VERSAO_PRIVACIDADE,
      legalAcceptedAt: "",
      createdAt: new Date().toISOString(),
    };

    if (typeof window === "undefined") return fallback;

    try {
      const raw = window.localStorage.getItem("aurenservice-client-profile-v1");
      return raw ? { ...fallback, ...(JSON.parse(raw) as ClientProfile) } : fallback;
    } catch {
      return fallback;
    }
  });

  /* =====================================================
     PAGAMENTO ATUAL
  ===================================================== */

  const [paymentResult, setPaymentResult] =
    useState<{
      proId: number;
      serviceName: string;
      serviceAmount: number;
      platformFee: number;
      totalAmount: number;
      paymentMethodId: string;
      clientName?: string;
      serviceAddress?: string;
      serviceLocation?: { lat: number; lng: number };
      scheduledDate?: string;
      scheduledTime?: string;
    } | null>(null);

  /* =====================================================
     CONCLUSÃO DO SERVIÇO E RETENÇÃO DO VALOR

     O frontend apenas solicita as mudanças de etapa.
     Em produção, pagamento, retenção e repasse devem ser
     confirmados pelo backend e pelos webhooks do provedor.
  ===================================================== */

  const [serviceCompletions, setServiceCompletions] =
    useState<ServiceCompletionMap>({});

  const [serviceTrackings, setServiceTrackings] =
    useState<ServiceTrackingMap>({});

  const [selectedTrackingService, setSelectedTrackingService] =
    useState<string | null>(null);

  const providerLocationWatchId = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (
        providerLocationWatchId.current !== null &&
        typeof navigator !== "undefined" &&
        navigator.geolocation
      ) {
        navigator.geolocation.clearWatch(
          providerLocationWatchId.current
        );
      }
    };
  }, []);

  /* =====================================================
     PERFIL DO PRESTADOR
  ===================================================== */

  const [providerProfile, setProviderProfile] =
    useState({
      name: PROFESSIONALS[0]?.name ?? "",
      category: PROFESSIONALS[0]?.category ?? "",
      photo: PROFESSIONALS[0]?.photo ?? "",

      rating: Number(
        PROFESSIONALS[0]?.rating ?? 0
      ),

      completedJobs: Number(
        PROFESSIONALS[0]?.completedJobs ?? 0
      ),

      phone: "",
      email: "",
      description: "",
      experience: "",

      city: "",
      state: "",
      neighborhood: "",
      address: "",
      number: "",
      zipCode: "",

      services: [] as string[],
      specialties: [] as string[],

      instagram: "",
      whatsapp: "",

      priceFrom: "",
      priceTo: "",

      availableWeekdays: [] as string[],
      availableStart: "",
      availableEnd: "",

      acceptsEmergency: false,
      acceptsTravel: false,
      activeProfile: true,
    });

  /* =====================================================
     MÉTODOS DE PAGAMENTO
  ===================================================== */

  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>([
      {
        id: "card-1",
        type: "card",
        title: "Cartão de crédito",
        description: "•••• 4521",
        lastFour: "4521",
      },
    ]);

  /* =====================================================
     NAVEGAÇÃO
  ===================================================== */

  const [stack, setStack] =
    useState<Screen[]>([]);

  /* =====================================================
     FEED
  ===================================================== */

  const [feedPosts, setFeedPosts] =
    useState(FEED_POSTS);

  const [selectedReelId, setSelectedReelId] = useState<number | null>(null);

  // Stories têm dados e publicação próprios; não são gerados a partir de novos posts do feed.
  const [storyPosts, setStoryPosts] = useState<StoryPost[]>(() =>
    FEED_POSTS.filter((post) => Boolean(post.photo)).slice(0, 4).map((post) => ({
      id: 100000 + post.id,
      proId: post.proId,
      proName: post.proName,
      proPhoto: post.proPhoto,
      category: post.category,
      time: "agora",
      text: "",
      photo: post.photo ?? undefined,
      createdAt: Date.now(),
    }))
  );

  const [storyClock, setStoryClock] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setStoryClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const activeStories = storyPosts.filter((story) => storyClock - story.createdAt < 24 * 60 * 60 * 1000);

  const [providerQuestions, setProviderQuestions] =
    useState<ProviderQuestion[]>(INITIAL_PROVIDER_QUESTIONS);

  const addProviderQuestion = (title: string, details: string, image?: string) => {
    const professional = PROFESSIONALS[0];

    setProviderQuestions((previous) => [{
      id: Date.now(),
      author: professional.name,
      authorId: professional.id,
      category: professional.category,
      title,
      details,
      image,
      createdAt: new Date().toISOString(),
      answers: [],
    }, ...previous]);
  };

  const answerProviderQuestion = (questionId: number, answer: string) => {
    setProviderQuestions((previous) => previous.map((question) =>
      question.id === questionId
        ? {
            ...question,
            answers: [
              ...question.answers,
              {
                id: Date.now(),
                author: PROFESSIONALS[0].name,
                authorId: PROFESSIONALS[0].id,
                text: answer,
                likes: 0,
                isSolution: false,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : question
    ));
  };

  const deleteProviderQuestion = (questionId: number) => {
    setProviderQuestions((previous) => previous.filter((question) =>
      question.id !== questionId || question.authorId !== PROFESSIONALS[0].id
    ));
  };

  const deleteProviderAnswer = (questionId: number, answerId: number) => {
    setProviderQuestions((previous) => previous.map((question) =>
      question.id === questionId
        ? {
            ...question,
            answers: question.answers.filter((answer) =>
              answer.id !== answerId || answer.authorId !== PROFESSIONALS[0].id
            ),
          }
        : question
    ));
  };

  const toggleProviderAnswerLike = (questionId: number, answerId: number) => {
    setProviderQuestions((previous) => previous.map((question) =>
      question.id === questionId
        ? {
            ...question,
            answers: question.answers.map((answer) =>
              answer.id === answerId
                ? { ...answer, likes: (answer.likes ?? 0) + 1 }
                : answer
            ),
          }
        : question
    ));
  };

  const markProviderSolution = (questionId: number, answerId: number) => {
    setProviderQuestions((previous) => previous.map((question) =>
      question.id === questionId && question.authorId === PROFESSIONALS[0].id
        ? {
            ...question,
            answers: question.answers.map((answer) => ({
              ...answer,
              isSolution: answer.id === answerId,
            })),
          }
        : question
    ));
  };

  const addPost = (
    newPost: typeof FEED_POSTS[number]
  ) => {
    setFeedPosts((prev) => [
      newPost,
      ...prev,
    ]);
  };

  /* =====================================================
     TEMA
  ===================================================== */

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      dark
    );
  }, [dark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "aurenservice-favorites-v1",
        JSON.stringify(favoriteIds)
      );
    } catch {
      // Persistência local indisponível.
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "aurenservice-wallet-balance",
        String(walletBalance)
      );
    } catch {
      // Persistência local indisponível.
    }
  }, [walletBalance]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "aurenservice-client-notifications-v1",
        JSON.stringify(clientNotifications)
      );
    } catch {
      // Persistência local indisponível.
    }
  }, [clientNotifications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "aurenservice-client-profile-v1",
        JSON.stringify(clientProfile)
      );
    } catch {
      // Persistência local indisponível.
    }
  }, [clientProfile]);

  const toggleFavorite = (id: number) => {
    setFavoriteIds((prev) =>
      prev.includes(id)
        ? prev.filter((favoriteId) => favoriteId !== id)
        : [...prev, id]
    );
  };

  /* =====================================================
     CRIAR PAGAMENTO
     
     IMPORTANTE:
     O cliente paga somente o valor do serviço.
     Os 7% são descontados do prestador.
  ===================================================== */

  const createPaymentResult = (data: {
    proId: number;
    serviceName: string;
    serviceAmount: number;
    clientName?: string;
    serviceAddress?: string;
    serviceLocation?: { lat: number; lng: number };
    scheduledDate?: string;
    scheduledTime?: string;
  }) => {
    const serviceAmount = Number(
      data.serviceAmount ?? 0
    );

    const platformFee = Number(
      (
        serviceAmount *
        AURENSERVICE_FEE_RATE
      ).toFixed(2)
    );

    // NÃO adicionar a comissão ao cliente.
    const totalAmount = serviceAmount;

    setPaymentResult({
      proId: data.proId,
      serviceName:
        data.serviceName || "Serviço",
      serviceAmount,
      platformFee,
      totalAmount,
      paymentMethodId:
        paymentMethods[0]?.id ?? "",
      clientName: data.clientName,
      serviceAddress: data.serviceAddress,
      serviceLocation: data.serviceLocation,
      scheduledDate: data.scheduledDate,
      scheduledTime: data.scheduledTime,
    });

    go("payment");
  };

  const registrarServicoPagoRetido = (
    payload: ServiceCompletionPayload
  ) => {
    const serviceKey = createServiceKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceCompletions((anterior: ServiceCompletionMap) => ({
      ...anterior,
      [serviceKey]: createHeldService(payload),
    }));

    /*
      O orçamento definitivo deve enviar data, horário, endereço e
      coordenadas junto do pagamento. Estes valores mantêm o exemplo
      atual ligado ao primeiro serviço da agenda.
    */
    const agora = new Date();
    const dataAgendada = [
      agora.getFullYear(),
      String(agora.getMonth() + 1).padStart(2, "0"),
      String(agora.getDate()).padStart(2, "0"),
    ].join("-");

    const trackingKey = createTrackingKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceTrackings((anterior) => ({
      ...anterior,
      [trackingKey]: createScheduledTracking({
        providerId: payload.providerId,
        serviceName: payload.serviceName,
        clientName:
          paymentResult?.clientName ||
          payload.clientName ||
          clientProfile.name ||
          "Cliente",
        serviceAddress:
          paymentResult?.serviceAddress ||
          "Endereço do serviço",
        serviceLocation:
          paymentResult?.serviceLocation,
        scheduledDate:
          paymentResult?.scheduledDate || dataAgendada,
        scheduledTime:
          paymentResult?.scheduledTime || "14:00",
      }),
    }));
  };

  const iniciarRastreamentoDoServico = (
    payload: ServiceTrackingPayload
  ) => {
    if (!isScheduledForToday(payload.scheduledDate)) {
      window.alert(
        "O atendimento só pode ser iniciado no dia agendado."
      );
      return;
    }

    if (!navigator.geolocation) {
      window.alert(
        "Este dispositivo não oferece suporte à localização."
      );
      return;
    }

    const trackingKey = createTrackingKey(
      payload.providerId,
      payload.serviceName
    );

    const completionKey = createServiceKey(
      payload.providerId,
      payload.serviceName
    );

    if (!serviceCompletions[completionKey]) {
      window.alert(
        "Este serviço ainda aguarda aprovação e pagamento do cliente."
      );
      return;
    }

    if (providerLocationWatchId.current !== null) {
      navigator.geolocation.clearWatch(
        providerLocationWatchId.current
      );
      providerLocationWatchId.current = null;
    }

    const receberPosicao = (position: GeolocationPosition) => {
      const providerLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      setServiceTrackings((anterior) => ({
        ...anterior,
        [trackingKey]: anterior[trackingKey]?.status === "sharing"
          ? updateProviderLocation(
              anterior[trackingKey],
              providerLocation
            )
          : startServiceTracking(
              anterior[trackingKey],
              payload,
              providerLocation
            ),
      }));

      setSelectedTrackingService(trackingKey);
    };

    const tratarErro = (error: GeolocationPositionError) => {
      const mensagens: Record<number, string> = {
        1: "Permita o acesso à localização para iniciar o serviço.",
        2: "Não foi possível obter sua localização atual.",
        3: "O GPS demorou para responder. Tente novamente.",
      };

      window.alert(
        mensagens[error.code] ??
          "Não foi possível iniciar o compartilhamento do GPS."
      );
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        receberPosicao(position);

        providerLocationWatchId.current =
          navigator.geolocation.watchPosition(
            receberPosicao,
            tratarErro,
            {
              enableHighAccuracy: true,
              timeout: 15000,
              maximumAge: 3000,
            }
          );

        setClientNotifications((anterior: ClientNotification[]) => [
          {
            id: Date.now(),
            type: "service",
            title: "Prestador iniciou o atendimento",
            desc: `O GPS em tempo real de “${payload.serviceName}” já está disponível.`,
            time: "Agora",
            read: false,
            target: "clientTracking",
          },
          ...anterior,
        ]);
      },
      tratarErro,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 3000,
      }
    );
  };

  const atualizarAgendamentoDoServico = (
    payload: ServiceTrackingPayload
  ) => {
    const trackingKey = createTrackingKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceTrackings((anterior) => ({
      ...anterior,
      [trackingKey]: {
        ...(anterior[trackingKey] ??
          createScheduledTracking(payload)),
        ...payload,
        updatedAt: new Date().toISOString(),
      },
    }));

    setClientNotifications((anterior: ClientNotification[]) => [
      {
        id: Date.now(),
        type: "service",
        title: "Agendamento atualizado",
        desc: `O prestador alterou “${payload.serviceName}” para ${payload.scheduledDate ?? "a nova data"} às ${payload.scheduledTime ?? "horário combinado"}.`,
        time: "Agora",
        read: false,
        target: "chat",
      },
      ...anterior,
    ]);
  };

  const solicitarConfirmacaoDoCliente = (
    payload: ServiceCompletionPayload
  ) => {
    const serviceKey = createServiceKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceCompletions((anterior: ServiceCompletionMap) => ({
      ...anterior,
      [serviceKey]: markProviderCompleted(
        anterior[serviceKey],
        payload
      ),
    }));

    const trackingKey = createTrackingKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceTrackings((anterior) => {
      const registro = anterior[trackingKey];

      if (!registro) {
        return anterior;
      }

      return {
        ...anterior,
        [trackingKey]: finishServiceTracking(registro),
      };
    });

    if (
      providerLocationWatchId.current !== null &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(
        providerLocationWatchId.current
      );
      providerLocationWatchId.current = null;
    }

    setClientNotifications((anterior: ClientNotification[]) => [
      {
        id: Date.now(),
        type: "service",
        title: "Confirme a conclusão do serviço",
        desc: `O prestador marcou “${payload.serviceName}” como concluído. Confirme para enviar o repasse para aprovação.`,
        time: "Agora",
        read: false,
        target: "chat",
      },
      ...anterior,
    ]);
  };

  const confirmarConclusaoPeloCliente = (
    payload: ServiceCompletionPayload
  ) => {
    const serviceKey = createServiceKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceCompletions((anterior: ServiceCompletionMap) => ({
      ...anterior,
      [serviceKey]: markClientCompleted(
        anterior[serviceKey],
        payload
      ),
    }));

    const trackingKey = createTrackingKey(
      payload.providerId,
      payload.serviceName
    );

    setServiceTrackings((anterior) => {
      const registro = anterior[trackingKey];

      return registro
        ? {
            ...anterior,
            [trackingKey]: finishServiceTracking(registro),
          }
        : anterior;
    });

    if (
      providerLocationWatchId.current !== null &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(
        providerLocationWatchId.current
      );
      providerLocationWatchId.current = null;
    }

    setClientNotifications((anterior: ClientNotification[]) => [
      {
        id: Date.now(),
        type: "payment",
        title: "Liberação enviada para aprovação",
        desc: `A conclusão de “${payload.serviceName}” foi confirmada. O valor continua retido até a aprovação do repasse.`,
        time: "Agora",
        read: false,
        target: "clientHistory",
      },
      ...anterior,
    ]);
  };

  /* =====================================================
     NAVEGAÇÃO PARA UMA TELA
  ===================================================== */

  const go = (nextScreen: Screen) => {
    const targetScreen = mode === "prestador" && nextScreen === "paymentMethods"
      ? "provRefunds"
      : nextScreen;

    if (targetScreen === screen) {
      return;
    }

    setStack((prev) => [
      ...prev,
      screen,
    ]);

    setScreen(targetScreen);
  };

  /* =====================================================
     VOLTAR
  ===================================================== */

  const back = () => {
    if (stack.length > 0) {
      const previous =
        stack[stack.length - 1];

      setScreen(previous);

      setStack((prev) =>
        prev.slice(0, -1)
      );

      return;
    }

    if (mode === "prestador") {
      setActiveTab("dashboard");
      setScreen("provDashboard");
    } else {
      setActiveTab("home");
      setScreen("clientHome");
    }
  };

  /* =====================================================
     TABS CLIENTE
  ===================================================== */

  const clientTabs: Partial<
    Record<TabId, Screen>
  > = {
    home: "clientHome",
    feed: "aurenAssist",
    search: "search",
    messages: "clientMessages",
    profile: "userProfile",
  };

  /* =====================================================
     TABS PRESTADOR
  ===================================================== */

  const provTabs: Partial<
    Record<TabId, Screen>
  > = {
    dashboard: "provDashboard",
    messages: "provMessages",
    feed: "aurenPro",
    ranking: "provRanking",
    provProfile: "provProfile",
  };

  /* =====================================================
     TROCA DE TAB
  ===================================================== */

  const handleTab = (tab: TabId) => {
    setActiveTab(tab);
    setStack([]);

    if (
      tab === "search" &&
      mode === "cliente"
    ) {
      setSelCat("");
    }

    const tabs =
      mode === "cliente"
        ? clientTabs
        : provTabs;

    const nextScreen =
      tabs[tab];

    if (nextScreen) {
      setScreen(nextScreen);
    }
  };

  /* =====================================================
     SELEÇÃO DE MODO
  ===================================================== */

  const selectMode = (
    selectedMode: UserMode
  ) => {
    setMode(selectedMode);
    setStack([]);
    setSelCat("");

    if (selectedMode === "cliente") {
      setActiveTab("home");
      setScreen("cadastroCliente");
      return;
    }

    setActiveTab("dashboard");
    setScreen("cadastroPrestador");
  };

  /* =====================================================
     TELAS COM BOTTOM NAV
  ===================================================== */

  const navScreens: Screen[] = [
    // Cliente
    "clientHome",
    "aurenAssist",
    "clientFeed",
    "clientMessages",
    "userProfile",
    "search",

    // Prestador
    "provDashboard",
    "aurenPro",
    "provFeed",
    "provRanking",
    "provProfile",
    "provMessages",
  ];

  const showNav =
    navScreens.includes(screen);

  /* =====================================================
     BOTTOM NAV CLIENTE
  ===================================================== */

  const clientBottomTabs = [
    {
      id: "home" as TabId,
      label: "Início",
      icon: Home,
    },
    {
      id: "feed" as TabId,
      label: "Assist",
      icon: Zap,
    },
    {
      id: "search" as TabId,
      label: "Buscar",
      icon: Search,
    },
    {
      id: "messages" as TabId,
      label: "Chat",
      icon: MessageCircle,
    },
    {
      id: "profile" as TabId,
      label: "Perfil",
      icon: User,
    },
  ];

  /* =====================================================
     BOTTOM NAV PRESTADOR
  ===================================================== */

  const provBottomTabs = [
    {
      id: "dashboard" as TabId,
      label: "Painel",
      icon: BarChart2,
    },
    {
      id: "messages" as TabId,
      label: "Chat",
      icon: MessageCircle,
    },
    {
      id: "feed" as TabId,
      label: "Auren Pro",
      icon: BookOpen,
    },
    {
      id: "ranking" as TabId,
      label: "Ranking",
      icon: Award,
    },
    {
      id: "provProfile" as TabId,
      label: "Perfil",
      icon: User,
    },
  ];

  const activeTrackingRecord =
    (selectedTrackingService
      ? serviceTrackings[selectedTrackingService]
      : undefined) ??
    Object.values(serviceTrackings).find(
      (record) => record.status === "sharing"
    );

  const CurrentSettingsScreen = mode === "prestador" ? ProviderSettingsScreen : SettingsScreen;

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background: dark
          ? "#020617"
          : "#f8fafc",
        fontFamily:
          "'Inter', sans-serif",
      }}
    >

      {/* =================================================
          IDENTIFICAÇÃO SUPERIOR
      ================================================= */}

      <div className="absolute top-5 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-3">

        <span
          className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-2"
          style={{
            background: dark
              ? "rgba(96,165,250,0.12)"
              : "rgba(30,58,138,0.1)",
            color: dark
              ? "#60A5FA"
              : "#1E3A8A",
          }}
        >
          <Wrench size={11} />
          AurenService
        </span>

        <span
          className="text-xs font-bold px-3 py-1.5 rounded-full"
          style={{
            background:
              mode === "cliente"
                ? "#DBEAFE"
                : "#D1FAE5",
            color:
              mode === "cliente"
                ? "#1E3A8A"
                : "#065F46",
          }}
        >
          {mode === "cliente"
            ? "👤 Modo Cliente"
            : "🔧 Modo Prestador"}
        </span>

      </div>

      {/* =================================================
          CELULAR
      ================================================= */}

      <div
        className="relative flex-shrink-0 overflow-hidden"
        style={{
          width: "390px",
          height: "844px",
          borderRadius: "54px",
          background: dark
            ? "#0f172a"
            : "#ffffff",
          border: dark
            ? "2px solid rgba(96,165,250,0.2)"
            : "2px solid rgba(30,58,138,0.12)",
          boxShadow: dark
            ? "0 40px 100px rgba(0,0,0,0.6),0 0 0 8px #1a2640"
            : "0 40px 100px rgba(30,58,138,0.12),0 0 0 8px rgba(255,255,255,0.9)",
        }}
      >

        {/* =================================================
            STATUS BAR
        ================================================= */}

        <div
          className="absolute top-0 left-0 right-0 h-12 z-50 flex items-center justify-between px-8 pointer-events-none"
          style={{
            paddingTop: "14px",
          }}
        >

          <span
            className="text-[11px] font-bold"
            style={{
              color:
                [
                  "splash",
                  "onboarding",
                ].includes(screen) ||
                screen === "profProfile"
                  ? "white"
                  : dark
                  ? "#E8F0FE"
                  : "#0F1724",
            }}
          >
            9:41
          </span>

          <div className="flex items-center gap-1.5">

            <svg
              width="14"
              height="10"
              viewBox="0 0 16 12"
              aria-hidden="true"
            >
              <rect
                x="0"
                y="4"
                width="3"
                height="8"
                rx="1"
                fill={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
                opacity="0.4"
              />

              <rect
                x="4.5"
                y="2.5"
                width="3"
                height="9.5"
                rx="1"
                fill={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
                opacity="0.7"
              />

              <rect
                x="9"
                y="0.5"
                width="3"
                height="11.5"
                rx="1"
                fill={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
              />
            </svg>

            <svg
              width="20"
              height="11"
              viewBox="0 0 22 12"
              aria-hidden="true"
            >
              <rect
                x="0"
                y="1"
                width="18"
                height="10"
                rx="2.5"
                stroke={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
                strokeWidth="1.2"
                fill="none"
                opacity="0.8"
              />

              <rect
                x="1"
                y="2"
                width="13"
                height="8"
                rx="1.5"
                fill={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
              />

              <rect
                x="19.5"
                y="3.5"
                width="2"
                height="5"
                rx="1"
                fill={
                  [
                    "splash",
                    "onboarding",
                  ].includes(screen)
                    ? "white"
                    : dark
                    ? "#E8F0FE"
                    : "#0F1724"
                }
                opacity="0.6"
              />
            </svg>

          </div>

        </div>

        {/* =================================================
            NOTCH
        ================================================= */}

        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-9 rounded-b-3xl z-50"
          style={{
            background: dark
              ? "#0f172a"
              : "#ffffff",
          }}
        />

        {/* =================================================
            TELAS
        ================================================= */}

        <AnimatePresence mode="wait">

          <motion.div
            key={screen}
            initial={{
              opacity: 0,
              x: 18,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              x: -18,
            }}
            transition={{
              duration: 0.2,
              ease: "easeOut",
            }}
            className="absolute inset-0"
          >

            {/* =================================================
                SPLASH
            ================================================= */}

            {screen === "splash" && (
              <SplashScreen
                onNext={() =>
                  setScreen("onboarding")
                }
              />
            )}

            {/* =================================================
                ONBOARDING
            ================================================= */}

           {screen === "onboarding" && (
  <OnboardingScreen
    onDone={() =>
      setScreen("modeSelect")
    }
  />
)}

            {/* =================================================
                MODO
            ================================================= */}

            {screen === "modeSelect" && (
              <ModeSelectScreen
                onSelect={selectMode}
              />
            )}

            {/* =================================================
                CADASTRO CLIENTE
            ================================================= */}

            {screen === "cadastroCliente" && (
              <CadastroClienteScreen
                onBack={() => {
                  setStack([]);
                  setScreen("modeSelect");
                }}
                initialData={clientProfile}
                onComplete={(profile) => {
                  setClientProfile(profile);
                  setStack([]);
                  setMode("cliente");
                  setActiveTab("home");
                  setScreen("clientHome");
                }}
              />
            )}

            {/* =================================================
                CADASTRO PRESTADOR
            ================================================= */}

            {screen === "cadastroPrestador" && (
              <CadastroPrestadorScreen
                onBack={() => {
                  setStack([]);
                  setMode("cliente");
                  setActiveTab("home");
                  setScreen("modeSelect");
                }}
                onComplete={() => {
                  setStack([]);
                  setMode("prestador");
                  setActiveTab("dashboard");
                  setScreen("provDashboard");
                }}
              />
            )}

            {/* =================================================
                EDITAR PERFIL DO PRESTADOR
            ================================================= */}

            {screen === "editarPerfilPrestador" && (
              <EditarPerfilPrestadorScreen
                onBack={back}
                providerProfile={
                  providerProfile
                }
                onSave={(dados) => {
                  setProviderProfile((prev) => ({
                    ...prev,
                    ...dados,
                    photo:
                      dados.photo ||
                      prev.photo,
                    rating:
                      prev.rating,
                    completedJobs:
                      prev.completedJobs,
                  }));

                  setStack([]);
                  setActiveTab("provProfile");
                  setScreen("provProfile");
                }}
              />
            )}

            {/* =================================================
                CALENDÁRIO
            ================================================= */}

            {screen === "provCalendar" && (
              <ProvCalendarScreen
                onBack={back}
                providerId={PROFESSIONALS[0]?.id ?? 1}
                completionRecords={serviceCompletions}
                trackingRecords={serviceTrackings}
                onStartService={iniciarRastreamentoDoServico}
                onScheduleChange={atualizarAgendamentoDoServico}
              />
            )}

            {/* =================================================
                BUSCA
            ================================================= */}

            {screen === "search" && (
              <SearchScreen
                onBack={back}
                onPro={(id) => {
                  setSelPro(id);
                  go("profProfile");
                }}
                selectedCategory={selCat}
              />
            )}

            {/* =================================================
                CATEGORIAS
            ================================================= */}

            {screen === "categories" && (
              <CategoriesScreen
                onBack={back}
                onCategory={(category) => {
                  setSelCat(category);
                  go("search");
                }}
              />
            )}

            {/* =================================================
                PERFIL PROFISSIONAL
            ================================================= */}

            {screen === "profProfile" && (
              <ProfProfileScreen
                proId={selPro}
                onBack={back}
                onChat={() =>
                  go("chat")
                }
                onQuote={() =>
                  go("quote")
                }
                saved={favoriteIds.includes(selPro)}
                onToggleSaved={() => toggleFavorite(selPro)}
              />
            )}

            {/* =================================================
                CHAT
            ================================================= */}

            {screen === "chat" && (
  <ChatScreen
    proId={selPro}
    professional={PROFESSIONALS.find(
      (professional) => professional.id === selPro
    )}
    onBack={back}
    onPay={createPaymentResult}
    completionRecords={serviceCompletions}
    onClientComplete={confirmarConclusaoPeloCliente}
    trackingRecords={serviceTrackings}
    onOpenTracking={(serviceName: string) => {
      setSelectedTrackingService(
        createTrackingKey(selPro, serviceName)
      );
      go("clientTracking");
    }}
  />
)}

            {/* =================================================
                ORÇAMENTO
            ================================================= */}

            {screen === "quote" && (
              <QuoteScreen
                proId={selPro}
                onBack={back}
                onPay={(data) =>
                  createPaymentResult(data)
                }
              />
            )}

            {/* =================================================
                PAGAMENTO
            ================================================= */}

            {screen === "payment" &&
              paymentResult && (
                <PaymentScreen
                  proId={
                    paymentResult.proId
                  }
                  serviceAmount={
                    paymentResult.serviceAmount
                  }
                  serviceName={
                    paymentResult.serviceName
                  }
                  walletBalance={walletBalance}
                  onBack={back}
                  onDone={(data) => {
                    registrarServicoPagoRetido({
                      providerId: data.proId ?? selPro,
                      serviceName:
                        paymentResult?.serviceName ?? "Serviço",
                      clientName:
                        clientProfile.name || "Cliente",
                      amount: data.serviceAmount ?? 0,
                    });

                    setPaymentResult(
                      (prev) => ({
                        proId:
                          data.proId ??
                          prev?.proId ??
                          selPro,

                        serviceName:
                          prev?.serviceName ??
                          "Serviço",

                        serviceAmount:
                          data.serviceAmount ??
                          prev?.serviceAmount ??
                          0,

                        platformFee:
                          data.platformFee ??
                          prev?.platformFee ??
                          0,

                        totalAmount:
                          data.totalAmount ??
                          prev?.totalAmount ??
                          0,

                        paymentMethodId:
                          data.paymentMethodId ??
                          prev?.paymentMethodId ??
                          "",
                      })
                    );

                    go("paySuccess");
                  }}
                  paymentMethods={
                    paymentMethods
                  }
                />
              )}

            {/* =================================================
                PAGAMENTO CONCLUÍDO
            ================================================= */}

            {screen === "paySuccess" &&
              paymentResult && (
                <PaySuccessScreen
                  proId={
                    paymentResult.proId
                  }
                  onBackToChat={() => {
                    setSelPro(paymentResult.proId);
                    setMode("cliente");
                    setActiveTab("messages");
                    setStack(["clientMessages"]);
                    setScreen("chat");
                    setPaymentResult(null);
                  }}
                  serviceName={
                    paymentResult.serviceName
                  }
                  totalAmount={
                    paymentResult.totalAmount
                  }
                  onHome={() => {
                    setScreen("clientHome");
                    setStack([]);
                    setActiveTab("home");
                    setMode("cliente");
                    setSelCat("");
                    setPaymentResult(null);
                  }}
                  onHistory={() => {
                    setStack([]);
                    setActiveTab("profile");
                    setScreen("clientHistory");
                  }}
                />
              )}

            {/* =================================================
                CONFIGURAÇÕES
            ================================================= */}

            {screen === "settings" && (
              <CurrentSettingsScreen
                onBack={back}
                dark={dark}
                onToggleDark={() =>
                  setDark((prev) => !prev)
                }
                onLogout={() => {
                  setScreen("modeSelect");
                  setStack([]);
                  setMode("cliente");
                  setActiveTab("home");
                  setSelCat("");
                  setPaymentResult(null);
                }}
                onModeSwitch={() => {
                  setStack([]);
                  setSelCat("");
                  setScreen("modeSelect");
                }}
                onNav={go}
              />
            )}

            {/* =================================================
                MÉTODOS DE PAGAMENTO
            ================================================= */}

            {screen === "paymentMethods" && mode === "cliente" && (
              <PaymentMethodsScreen
                onBack={back}
                methods={paymentMethods}
                walletBalance={walletBalance}
                onTopUpDemo={(amount) => {
                  setWalletBalance((current) =>
                    Math.round((current + amount) * 100) / 100
                  );
                }}
                onAddMethod={(method) => {
                  setPaymentMethods(
                    (prev) => [
                      ...prev,
                      method,
                    ]
                  );
                }}
                onRemoveMethod={(id) => {
                  setPaymentMethods(
                    (prev) =>
                      prev.filter(
                        (method) =>
                          method.id !== id
                      )
                  );
                }}
              />
            )}

            {/* =================================================
                PRIVACIDADE
            ================================================= */}

            {screen === "privacySecurity" && (
              <PrivacySecurityScreen
                onBack={back}
              />
            )}

            {/* =================================================
                CLIENTE — FAVORITOS
            ================================================= */}

            {screen === "clientFavorites" && (
              <ClientFavoritesScreen
                onBack={back}
                favoriteIds={favoriteIds}
                onPro={(id) => {
                  setSelPro(id);
                  go("profProfile");
                }}
                onToggleFavorite={toggleFavorite}
              />
            )}

            {screen === "clientNotifications" && (
              <ClientNotificationsScreen
                onBack={back}
                onNav={go}
                notifications={clientNotifications}
                setNotifications={setClientNotifications}
              />
            )}

            {screen === "clientAddresses" && (
              <ClientAddressesScreen onBack={back} />
            )}

            {screen === "clientInvoices" && (
              <InvoicesScreen onBack={back} mode="client" />
            )}

            {screen === "provInvoices" && (
              <InvoicesScreen onBack={back} mode="provider" />
            )}

            {/* =================================================
                CLIENTE — HOME
            ================================================= */}

            {screen === "clientHome" && (
              <ClientHomeScreen
                onNav={go}
                onCategory={(category) => {
                  setSelCat(category);
                  go("search");
                }}
                selectedCategory={selCat}
                clientName={clientProfile.name}
                unreadNotifications={unreadClientNotifications}
              />
            )}

            {/* =================================================
                CLIENTE — ACOMPANHAR SERVIÇO
            ================================================= */}

            {screen === "clientTracking" && (
              <ClientTrackingScreen
                onBack={back}
                serviceAddress={
                  activeTrackingRecord?.serviceAddress ??
                  "Local do serviço"
                }
                serviceLocation={
                  activeTrackingRecord?.serviceLocation
                }
                providerName={
                  PROFESSIONALS.find(
                    (professional) =>
                      professional.id ===
                      activeTrackingRecord?.providerId
                  )?.name ?? "Prestador"
                }
                providerCategory={
                  PROFESSIONALS.find(
                    (professional) =>
                      professional.id ===
                      activeTrackingRecord?.providerId
                  )?.category ?? "Profissional"
                }
                providerPhoto={
                  PROFESSIONALS.find(
                    (professional) =>
                      professional.id ===
                      activeTrackingRecord?.providerId
                  )?.photo ?? ""
                }
                providerLocation={
                  activeTrackingRecord?.providerLocation
                }
                providerSharingLocation={
                  canClientSeeProvider(activeTrackingRecord)
                }
                serviceStatus={
                  activeTrackingRecord?.status === "sharing"
                    ? "onTheWay"
                    : activeTrackingRecord?.status === "finished"
                      ? "finished"
                      : "accepted"
                }
              />
            )}

            {/* =================================================
                CLIENTE — AUREN ASSIST
            ================================================= */}

            {screen === "aurenAssist" && (
              <AurenAssistScreen
                onFindProfessionals={(category) => {
                  setSelCat(category);
                  setActiveTab("search");
                  setStack([]);
                  setScreen("search");
                }}
              />
            )}

            {/* =================================================
                CLIENTE — FEED ANTIGO (mantido temporariamente)
            ================================================= */}

            {screen === "clientFeed" && (
              <ClientFeedScreen
                feedPosts={feedPosts}
                stories={activeStories}
                onReels={(postId) => {
                  setSelectedReelId(postId ?? null);
                  go("reels");
                }}
              />
            )}

            {screen === "reels" && (
              <ReelsScreen posts={feedPosts} initialReelId={selectedReelId} onBack={back} />
            )}

            {/* =================================================
                CLIENTE — HISTÓRICO
            ================================================= */}

            {screen === "clientHistory" && (
              <ClientHistoryScreen
                onNav={go}
              />
            )}

            {/* =================================================
                CLIENTE — MENSAGENS
            ================================================= */}

            {screen === "clientMessages" && (
              <ClientMessagesScreen
                onChat={(id) => {
                  setSelPro(id);
                  go("chat");
                }}
              />
            )}

            {/* =================================================
                CLIENTE — PERFIL
            ================================================= */}

            {screen === "userProfile" && (
              <UserProfileScreen
                onSettings={() =>
                  go("settings")
                }
                onNav={go}
                clientProfile={clientProfile}
              />
            )}

            {screen === "clientRefunds" && mode === "cliente" && (
              <ClientRefundsScreen onBack={back} onHistory={() => go("clientHistory")} />
            )}

            {screen === "helpCenter" && (
              <HelpCenterScreen mode={mode} onBack={back} onNav={go} />
            )}

            {/* =================================================
                PRESTADOR — DASHBOARD
            ================================================= */}

            {screen === "provDashboard" && (
              <ProviderDashboardScreen
                onNav={go}
              />
            )}

            {/* =================================================
                PRESTADOR — CHAT
            ================================================= */}

            {screen === "provMessages" && (
              <ProviderMessagesScreen
                onBack={back}
                providerId={PROFESSIONALS[0]?.id ?? 1}
                completionRecords={serviceCompletions}
                onProviderComplete={solicitarConfirmacaoDoCliente}
                trackingRecords={serviceTrackings}
                onProviderStartService={iniciarRastreamentoDoServico}
              />
            )}

            {/* =================================================
                PRESTADOR — NOTIFICAÇÕES
            ================================================= */}

            {screen === "provNotifications" && (
              <ProviderNotificationsScreen
                onBack={back}
              />
            )}

            {/* =================================================
                PRESTADOR — AUREN PRO
            ================================================= */}

            {screen === "aurenPro" && (
              <AurenProScreen
                questions={providerQuestions}
                currentProviderId={PROFESSIONALS[0]?.id ?? 1}
                currentProviderName={PROFESSIONALS[0]?.name ?? "Prestador"}
                currentProviderCategory={PROFESSIONALS[0]?.category ?? "Profissional"}
                onAsk={addProviderQuestion}
                onAnswer={answerProviderQuestion}
                onDeleteQuestion={deleteProviderQuestion}
                onDeleteAnswer={deleteProviderAnswer}
                onToggleAnswerLike={toggleProviderAnswerLike}
                onMarkSolution={markProviderSolution}
              />
            )}

            {/* =================================================
                PRESTADOR — FEED ANTIGO (mantido temporariamente)
            ================================================= */}

            {screen === "provFeed" && (
              <ProviderFeedScreen
                feedPosts={feedPosts}
                stories={activeStories}
                onReels={(postId) => {
                  setSelectedReelId(postId ?? null);
                  go("reels");
                }}
                onNewPost={() =>
                  go("provNewPost")
                }
                onNewStory={() => go("provNewStory")}
                onQuestions={() => go("provQuestions")}
              />
            )}

            {screen === "provQuestions" && (
              <ProviderQuestionsScreen
                questions={providerQuestions}
                onBack={back}
                onAsk={addProviderQuestion}
                onAnswer={answerProviderQuestion}
                onDeleteQuestion={deleteProviderQuestion}
                onDeleteAnswer={deleteProviderAnswer}
              />
            )}

            {/* =================================================
                PRESTADOR — NOVA PUBLICAÇÃO
            ================================================= */}

            {screen === "provNewPost" && (
              <NewPostScreen
                onBack={back}
                onNewStory={() => go("provNewStory")}
                onPublish={(post) => {
                  addPost(post);

                  setStack([]);
                  setActiveTab("feed");
                  setScreen("provFeed");
                }}
              />
            )}

            {screen === "provNewStory" && (
              <NewStoryScreen
                onBack={back}
                onPublish={(story) => {
                  setStoryPosts((previous) => [story, ...previous]);
                  setStoryClock(Date.now());
                  setStack([]);
                  setActiveTab("feed");
                  setScreen("provFeed");
                }}
              />
            )}

           {/* =================================================
    PRESTADOR — RANKING
================================================= */}

{screen === "provRanking" && (
  <ProviderRankingScreen
    professionals={PROFESSIONALS}
    currentProviderId={PROFESSIONALS[0]?.id ?? null}
    onPro={(id) => {
      setSelPro(id);
      go("profProfile");
    }}
  />
)}
            {/* =================================================
                PRESTADOR — PERFIL
            ================================================= */}

            {screen === "provProfile" && (
              <ProviderProfileScreen
                providerProfile={
                  providerProfile
                }
                onSettings={() =>
                  go("settings")
                }
                onNav={go}
              />
            )}

            {screen === "provRefunds" && mode === "prestador" && (
              <ProviderRefundsScreen onBack={back} />
            )}

            {/* =================================================
                FORMAS DE RECEBIMENTO
            ================================================= */}

            {screen === "receivingMethods" && (
              <ReceivingMethodsScreen
                onBack={back}
                registeredAccount={providerReceivingAccount}
                onSave={setProviderReceivingAccount}
                onOpenEarnings={() => {
                  if (stack[stack.length - 1] === "provEarnings") {
                    back();
                  } else {
                    go("provEarnings");
                  }
                }}
              />
            )}

            {/* =================================================
                ESTATÍSTICAS
            ================================================= */}

            {screen === "estatisticas" && (
              <EstatisticasPrestador
                onBack={back}
              />
            )}

            {/* =================================================
                GANHOS
            ================================================= */}

            {screen === "provEarnings" && (
              <ProviderEarningsScreen
                onBack={back}
                receivingAccount={providerReceivingAccount
                  ? {
                      bank: providerReceivingAccount.bank,
                      accountEnding: providerReceivingAccount.account.slice(-4),
                      accountType: providerReceivingAccount.accountType,
                    }
                  : null}
                onOpenReceivingMethods={() => go("receivingMethods")}
                demoWithdrawnCents={demoWithdrawnCents}
                onDemoWithdrawal={(amountInCents) =>
                  setDemoWithdrawnCents((previous) => previous + amountInCents)
                }
              />
            )}

          </motion.div>
        </AnimatePresence>

        {/* =================================================
            BOTTOM NAV
        ================================================= */}

        {showNav && (
          <div className="absolute bottom-0 left-0 right-0 z-40">

            <BottomNavBase
              tabs={
                mode === "cliente"
                  ? clientBottomTabs
                  : provBottomTabs
              }
              active={activeTab}
              onTab={handleTab}
              dark={dark}
            />

          </div>
        )}

        {/* =================================================
            HOME INDICATOR
        ================================================= */}

        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full z-50"
          style={{
            background: dark
              ? "rgba(255,255,255,0.25)"
              : "rgba(0,0,0,0.18)",
          }}
        />

      </div>

    </div>
  );
}

export default App;
