import { useMemo, useState } from "react";

import {
  CATEGORIES_BY_GROUP,
  CATEGORY_GROUPS,
  normalizeCategorySearch,
  type Category,
  type CategoryGroup,
} from "./categories";

export type FaixaHorario = {
  inicio: string;
  fim: string;
};

export type CadastroPrestadorData = {
  nomeCompleto: string;
  razaoSocial: string;
  tipoDocumento: "CPF" | "CNPJ";
  documento: string;

  dataNascimento: string;
  telefone: string;
  email: string;

  senha: string;
  confirmacaoSenha: string;

  tipoPrestador: "autonomo" | "mei" | "empresa";

  nomeFantasia: string;

  categoria: string;
  servicos: string[];

  cep: string;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;

  areaAtendimento: "cidade" | "proximidades" | "regiao";

  diasAtendimento: string[];
  horariosAtendimento: Record<string, FaixaHorario[]>;

  aceitouTermos: boolean;
  aceitouPrivacidade: boolean;
  versaoTermos: string;
  versaoPrivacidade: string;
  aceiteLegalEm: string;
};

type CadastroPrestadorScreenProps = {
  onComplete?: (dados: CadastroPrestadorData) => void;
  onBack?: () => void;
};

type MacroareaResumo = {
  group: CategoryGroup;
  total: number;
};

const UFS = [
  { sigla: "AC", nome: "Acre" }, { sigla: "AL", nome: "Alagoas" }, { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" }, { sigla: "BA", nome: "Bahia" }, { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" }, { sigla: "ES", nome: "Espírito Santo" }, { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" }, { sigla: "MT", nome: "Mato Grosso" }, { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" }, { sigla: "PA", nome: "Pará" }, { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" }, { sigla: "PE", nome: "Pernambuco" }, { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" }, { sigla: "RN", nome: "Rio Grande do Norte" }, { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" }, { sigla: "RR", nome: "Roraima" }, { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" }, { sigla: "SE", nome: "Sergipe" }, { sigla: "TO", nome: "Tocantins" },
] as const;

const VERSAO_TERMOS = "2026-09-29";
const VERSAO_PRIVACIDADE = "2026-09-29";

type SecaoLegal = {
  titulo: string;
  paragrafos: string[];
};

const TERMOS_USO_SECOES: SecaoLegal[] = [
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

const PRIVACIDADE_SECOES: SecaoLegal[] = [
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

function CadastroPrestadorScreen({
  onComplete,
  onBack,
}: CadastroPrestadorScreenProps) {
  const [etapa, setEtapa] = useState(1);
  const [erro, setErro] = useState("");
  const [buscaMacroarea, setBuscaMacroarea] = useState("");
  const [macroareaSelecionada, setMacroareaSelecionada] =
    useState<CategoryGroup | "">("");
  const [buscaProfissao, setBuscaProfissao] = useState("");
  const [mostrarProfissoes, setMostrarProfissoes] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [statusCep, setStatusCep] = useState<"" | "ok" | "erro">("");
  const [documentoLegalAberto, setDocumentoLegalAberto] = useState<
    "termos" | "privacidade" | null
  >(null);

  const [prestador, setPrestador] =
    useState<CadastroPrestadorData>({
      /* IDENTIFICAÇÃO */
      nomeCompleto: "",
      razaoSocial: "",
      tipoDocumento: "CPF",
      documento: "",

      /* DADOS PESSOAIS */
      dataNascimento: "",
      telefone: "",
      email: "",

      /* ACESSO */
      senha: "",
      confirmacaoSenha: "",

      /* TIPO PROFISSIONAL */
      tipoPrestador: "autonomo",

      /* EMPRESA */
      nomeFantasia: "",

      /* SERVIÇOS */
      categoria: "",
      servicos: [],

      /* ENDEREÇO */
      cep: "",
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      estado: "",

      /* ATENDIMENTO */
      areaAtendimento: "cidade",
      diasAtendimento: [],
      horariosAtendimento: {},

      /* ACEITE LEGAL */
      aceitouTermos: false,
      aceitouPrivacidade: false,
      versaoTermos: VERSAO_TERMOS,
      versaoPrivacidade: VERSAO_PRIVACIDADE,
      aceiteLegalEm: "",
    });

  const totalEtapas = 8;

  /* =====================================================
     ATUALIZAR CAMPO
  ===================================================== */

  const atualizarCampo = <K extends keyof CadastroPrestadorData>(
    campo: K,
    valor: CadastroPrestadorData[K]
  ) => {
    setPrestador((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));

    setErro("");
  };

  /* =====================================================
     BUSCAR ENDEREÇO PELO CEP
  ===================================================== */

  const buscarEnderecoPorCep = async (cepInformado: string) => {
    const cepLimpo = cepInformado.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
      setStatusCep("");
      return;
    }

    setBuscandoCep(true);
    setStatusCep("");
    setErro("");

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
      } = await resposta.json();

      if (endereco.erro) {
        setStatusCep("erro");
        setErro("CEP não encontrado. Confira os números digitados.");
        return;
      }

      setPrestador((anterior) => ({
        ...anterior,
        cep: cepLimpo,
        rua: endereco.logradouro ?? "",
        bairro: endereco.bairro ?? "",
        cidade: endereco.localidade ?? "",
        estado: endereco.uf ?? "",
      }));

      setStatusCep("ok");
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      setStatusCep("erro");
      setErro(
        "Não foi possível buscar o endereço agora. Você ainda pode preencher manualmente."
      );
    } finally {
      setBuscandoCep(false);
    }
  };

  /* =====================================================
     ALTERAR DIA
  ===================================================== */

  const alternarDia = (dia: string) => {
    setPrestador((anterior) => {
      const selecionado = anterior.diasAtendimento.includes(dia);
      const novosHorarios = { ...anterior.horariosAtendimento };

      if (selecionado) {
        delete novosHorarios[dia];
      } else {
        novosHorarios[dia] = [{ inicio: "", fim: "" }];
      }

      return {
        ...anterior,
        diasAtendimento: selecionado
          ? anterior.diasAtendimento.filter((item) => item !== dia)
          : [...anterior.diasAtendimento, dia],
        horariosAtendimento: novosHorarios,
      };
    });

    setErro("");
  };

  const atualizarHorarioDia = (
    dia: string,
    indice: number,
    campo: keyof FaixaHorario,
    valor: string
  ) => {
    setPrestador((anterior) => {
      const faixas = [...(anterior.horariosAtendimento[dia] ?? [])];
      faixas[indice] = {
        ...(faixas[indice] ?? { inicio: "", fim: "" }),
        [campo]: valor,
      };

      return {
        ...anterior,
        horariosAtendimento: {
          ...anterior.horariosAtendimento,
          [dia]: faixas,
        },
      };
    });

    setErro("");
  };

  const adicionarFaixaHorario = (dia: string) => {
    setPrestador((anterior) => ({
      ...anterior,
      horariosAtendimento: {
        ...anterior.horariosAtendimento,
        [dia]: [
          ...(anterior.horariosAtendimento[dia] ?? []),
          { inicio: "", fim: "" },
        ],
      },
    }));

    setErro("");
  };

  const removerFaixaHorario = (dia: string, indice: number) => {
    setPrestador((anterior) => {
      const faixasAtuais = anterior.horariosAtendimento[dia] ?? [];
      const novasFaixas =
        faixasAtuais.length <= 1
          ? [{ inicio: "", fim: "" }]
          : faixasAtuais.filter((_, i) => i !== indice);

      return {
        ...anterior,
        horariosAtendimento: {
          ...anterior.horariosAtendimento,
          [dia]: novasFaixas,
        },
      };
    });

    setErro("");
  };

  /* =====================================================
     VALIDAÇÃO
  ===================================================== */

  const validarEtapa = () => {
    setErro("");

    /* ===================================================
       ETAPA 1
    =================================================== */

    if (etapa === 1) {
      if (
        prestador.nomeCompleto.trim().length <
        3
      ) {
        setErro(
          "Digite seu nome completo."
        );
        return false;
      }

      if (!prestador.dataNascimento) {
        setErro(
          "Informe sua data de nascimento."
        );
        return false;
      }

      if (
        prestador.telefone.replace(
          /\D/g,
          ""
        ).length < 10
      ) {
        setErro(
          "Informe um telefone válido."
        );
        return false;
      }

      if (
        !prestador.email.includes(
          "@"
        )
      ) {
        setErro(
          "Informe um e-mail válido."
        );
        return false;
      }

      const documento =
        prestador.documento.replace(
          /\D/g,
          ""
        );

      const quantidadeEsperada =
        prestador.tipoDocumento ===
        "CPF"
          ? 11
          : 14;

      if (
        documento.length !==
        quantidadeEsperada
      ) {
        setErro(
          prestador.tipoDocumento ===
            "CPF"
            ? "O CPF deve conter 11 números."
            : "O CNPJ deve conter 14 números."
        );

        return false;
      }

      if (
        prestador.tipoDocumento ===
          "CNPJ" &&
        !prestador.razaoSocial.trim()
      ) {
        setErro(
          "Digite a razão social da empresa."
        );

        return false;
      }
    }

    /* ===================================================
       ETAPA 2
    =================================================== */

    if (etapa === 2) {
      if (!prestador.senha) {
        setErro(
          "Crie uma senha numérica."
        );
        return false;
      }

      if (prestador.senha.length < 4) {
        setErro(
          "A senha deve ter pelo menos 4 números."
        );
        return false;
      }

      if (prestador.senha.length > 6) {
        setErro(
          "A senha deve ter no máximo 6 números."
        );
        return false;
      }

      if (
        !prestador.confirmacaoSenha
      ) {
        setErro(
          "Confirme sua senha."
        );
        return false;
      }

      if (
        prestador.senha !==
        prestador.confirmacaoSenha
      ) {
        setErro(
          "As senhas não coincidem."
        );
        return false;
      }
    }

    /* ===================================================
       ETAPA 3
    =================================================== */

    if (etapa === 3) {
      if (
        !prestador.tipoPrestador
      ) {
        setErro(
          "Selecione como você trabalha."
        );

        return false;
      }

      if (
        prestador.tipoPrestador ===
          "empresa" &&
        !prestador.nomeFantasia.trim()
      ) {
        setErro(
          "Digite o nome fantasia da empresa."
        );

        return false;
      }
    }

    /* ===================================================
       ETAPA 4
    =================================================== */

    if (etapa === 4) {
      if (!prestador.categoria) {
        setErro(
          "Selecione sua profissão ou serviço principal."
        );
        return false;
      }
    }

    /* ===================================================
       ETAPA 5
    =================================================== */

    if (etapa === 5) {
      const cep =
        prestador.cep.replace(
          /\D/g,
          ""
        );

      if (cep.length !== 8) {
        setErro(
          "Digite um CEP válido com 8 números."
        );
        return false;
      }

      if (
        !prestador.rua.trim()
      ) {
        setErro("Digite sua rua.");
        return false;
      }

      if (
        !prestador.numero.trim()
      ) {
        setErro(
          "Digite o número do endereço."
        );
        return false;
      }

      if (
        !prestador.bairro.trim()
      ) {
        setErro(
          "Digite seu bairro."
        );
        return false;
      }

      if (
        !prestador.cidade.trim()
      ) {
        setErro(
          "Digite sua cidade."
        );
        return false;
      }

      if (!UFS.some((uf) => uf.sigla === prestador.estado)) {
        setErro("Selecione uma UF válida.");
        return false;
      }
    }

    /* ===================================================
       ETAPA 6
    =================================================== */

    if (etapa === 6) {
      if (
        !prestador.areaAtendimento
      ) {
        setErro(
          "Selecione sua área de atendimento."
        );

        return false;
      }
    }

    /* ===================================================
       ETAPA 7
    =================================================== */

    if (etapa === 7) {
      if (
        prestador.diasAtendimento
          .length === 0
      ) {
        setErro(
          "Selecione pelo menos um dia de atendimento."
        );

        return false;
      }

      for (const dia of prestador.diasAtendimento) {
        const faixas = prestador.horariosAtendimento[dia] ?? [];

        if (faixas.length === 0) {
          setErro(`Adicione pelo menos um horário para ${dia}.`);
          return false;
        }

        for (const faixa of faixas) {
          if (!faixa.inicio || !faixa.fim) {
            setErro(`Preencha o horário completo de ${dia}.`);
            return false;
          }

          if (faixa.fim <= faixa.inicio) {
            setErro(`Em ${dia}, o horário de término deve ser depois do início.`);
            return false;
          }
        }

        const ordenadas = [...faixas].sort((a, b) =>
          a.inicio.localeCompare(b.inicio)
        );

        for (let i = 1; i < ordenadas.length; i += 1) {
          if (ordenadas[i].inicio < ordenadas[i - 1].fim) {
            setErro(`Existem horários sobrepostos em ${dia}.`);
            return false;
          }
        }
      }
    }

    /* ===================================================
       ETAPA 8
    =================================================== */

    if (etapa === 8) {
      if (!prestador.aceitouTermos || !prestador.aceitouPrivacidade) {
        setErro(
          "Você precisa aceitar os Termos de Uso e a Política de Privacidade para concluir o cadastro."
        );
        return false;
      }
    }

    return true;
  };

  /* =====================================================
     FINALIZAR
  ===================================================== */

  const proximaEtapa = () => {
    if (!validarEtapa()) {
      return;
    }

    if (etapa < totalEtapas) {
      setEtapa(
        (anterior) =>
          anterior + 1
      );
      return;
    }

    onComplete?.({
      ...prestador,
      aceiteLegalEm: new Date().toISOString(),
    });
  };

  /* =====================================================
     ETAPA ANTERIOR
  ===================================================== */

  const etapaAnterior = () => {
    setErro("");

    if (etapa > 1) {
      setEtapa(
        (anterior) =>
          anterior - 1
      );
    }
  };

  /* =====================================================
     VOLTAR PARA INÍCIO
  ===================================================== */

  const voltarParaInicio = () => {
    setErro("");
    onBack?.();
  };

  const macroareas = useMemo<MacroareaResumo[]>(
    () =>
      CATEGORY_GROUPS.map((group: CategoryGroup): MacroareaResumo => ({
        group,
        total: CATEGORIES_BY_GROUP[group].length,
      })),
    []
  );

  const macroareasFiltradas = useMemo<MacroareaResumo[]>(() => {
    const busca = normalizeCategorySearch(buscaMacroarea);

    if (!busca) return macroareas;

    return macroareas.filter((macroarea: MacroareaResumo) =>
      normalizeCategorySearch(macroarea.group).includes(busca)
    );
  }, [buscaMacroarea, macroareas]);

  const profissoesFiltradas = useMemo<Category[]>(() => {
    if (!macroareaSelecionada) return [];

    const busca = normalizeCategorySearch(buscaProfissao);
    const lista: Category[] = [
      ...CATEGORIES_BY_GROUP[macroareaSelecionada],
    ].sort((a: Category, b: Category) =>
      a.label.localeCompare(b.label, "pt-BR")
    );

    if (!busca) return lista;

    return lista.filter((item: Category) => {
      const textoPesquisavel = normalizeCategorySearch(
        [item.label, ...item.keywords].join(" ")
      );

      return textoPesquisavel.includes(busca);
    });
  }, [buscaProfissao, macroareaSelecionada]);

  const profissaoSelecionada = useMemo<Category | undefined>(() => {
    if (!macroareaSelecionada || !prestador.categoria) return undefined;

    return CATEGORIES_BY_GROUP[macroareaSelecionada].find(
      (item: Category) => item.label === prestador.categoria
    );
  }, [macroareaSelecionada, prestador.categoria]);

  const dias = [
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
    "Domingo",
  ];

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="absolute inset-0 overflow-y-auto bg-slate-50 px-4 py-6">

      <div className="mx-auto w-full max-w-2xl">

        {/* =================================================
            CABEÇALHO
        ================================================= */}

        <div className="mb-6">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={
                voltarParaInicio
              }
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm active:scale-95 transition"
              aria-label="Voltar para seleção de modo"
            >
              <span className="text-lg">
                ←
              </span>
            </button>

            <div>

              <h1 className="text-2xl font-bold text-slate-900">
                Cadastro do Prestador
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Preencha seus dados para criar sua conta profissional.
              </p>

            </div>

          </div>

        </div>

        {/* =================================================
            PROGRESSO
        ================================================= */}

        <div className="mb-6">

          <div className="mb-2 flex items-center justify-between">

            <span className="text-sm font-medium text-slate-700">
              Etapa {etapa} de{" "}
              {totalEtapas}
            </span>

            <span className="text-sm text-slate-500">
              {Math.round(
                (etapa /
                  totalEtapas) *
                  100
              )}
              %
            </span>

          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">

            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${
                  (etapa /
                    totalEtapas) *
                  100
                }%`,
              }}
            />

          </div>

        </div>

        {/* =================================================
            CARD
        ================================================= */}

        <div className="rounded-2xl bg-white p-5 shadow-sm">

          {/* =================================================
              ETAPA 1
          ================================================= */}

          {etapa === 1 && (
            <div>

              <h2 className="text-xl font-semibold text-slate-900">
                Seus dados
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Informe seus dados pessoais e documento.
              </p>

              <div className="space-y-4">

                {/* NOME */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nome completo
                  </label>

                  <input
                    type="text"
                    value={
                      prestador.nomeCompleto
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "nomeCompleto",
                        e.target.value
                      )
                    }
                    placeholder="Digite seu nome completo"
                    autoComplete="name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                </div>

                {/* DATA NASCIMENTO */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Data de nascimento
                  </label>

                  <input
                    type="date"
                    value={
                      prestador.dataNascimento
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "dataNascimento",
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                </div>

                {/* TELEFONE */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Telefone
                  </label>

                  <input
                    type="tel"
                    inputMode="numeric"
                    value={
                      prestador.telefone
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "telefone",
                        e.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            11
                          )
                      )
                    }
                    placeholder="DDD + telefone"
                    autoComplete="tel"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                </div>

                {/* EMAIL */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    E-mail
                  </label>

                  <input
                    type="email"
                    value={
                      prestador.email
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "email",
                        e.target.value
                      )
                    }
                    placeholder="seuemail@email.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                </div>

                {/* TIPO DOCUMENTO */}

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Documento
                  </label>

                  <div className="grid grid-cols-2 gap-3">

                    <button
                      type="button"
                      onClick={() => {
                        atualizarCampo(
                          "tipoDocumento",
                          "CPF"
                        );

                        atualizarCampo(
                          "documento",
                          ""
                        );
                      }}
                      className={`rounded-xl border p-3 font-semibold transition ${
                        prestador.tipoDocumento ===
                        "CPF"
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-300 text-slate-700"
                      }`}
                    >
                      CPF
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        atualizarCampo(
                          "tipoDocumento",
                          "CNPJ"
                        );

                        atualizarCampo(
                          "documento",
                          ""
                        );
                      }}
                      className={`rounded-xl border p-3 font-semibold transition ${
                        prestador.tipoDocumento ===
                        "CNPJ"
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-300 text-slate-700"
                      }`}
                    >
                      CNPJ
                    </button>

                  </div>

                </div>

                {/* DOCUMENTO */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {prestador.tipoDocumento}
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={
                      prestador.tipoDocumento ===
                      "CPF"
                        ? 11
                        : 14
                    }
                    value={
                      prestador.documento
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "documento",
                        e.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            prestador.tipoDocumento ===
                              "CPF"
                              ? 11
                              : 14
                          )
                      )
                    }
                    placeholder={
                      prestador.tipoDocumento ===
                      "CPF"
                        ? "Digite seu CPF"
                        : "Digite o CNPJ"
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Digite somente os números.
                  </p>

                </div>

                {/* RAZÃO SOCIAL */}

                {prestador.tipoDocumento ===
                  "CNPJ" && (
                  <div>

                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Razão social
                    </label>

                    <input
                      type="text"
                      value={
                        prestador.razaoSocial
                      }
                      onChange={(e) =>
                        atualizarCampo(
                          "razaoSocial",
                          e.target.value
                        )
                      }
                      placeholder="Razão social da empresa"
                      autoComplete="organization"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                    />

                  </div>
                )}

              </div>

            </div>
          )}

          {/* =================================================
              ETAPA 2
          ================================================= */}

          {etapa === 2 && (
            <div>

              <h2 className="text-xl font-semibold text-slate-900">
                Crie sua senha
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Essa senha será usada para acessar sua conta.
              </p>

              <div className="space-y-4">

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Senha numérica
                  </label>

                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={
                      prestador.senha
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "senha",
                        e.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            6
                          )
                      )
                    }
                    placeholder="Digite sua senha"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg tracking-widest outline-none focus:border-blue-500"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Use de 4 a 6 números.
                  </p>

                </div>

                <div>

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Confirmar senha
                  </label>

                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={
                      prestador.confirmacaoSenha
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "confirmacaoSenha",
                        e.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            6
                          )
                      )
                    }
                    placeholder="Digite novamente"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg tracking-widest outline-none focus:border-blue-500"
                  />

                  {prestador.confirmacaoSenha &&
                    prestador.senha !==
                      prestador.confirmacaoSenha && (
                      <p className="mt-2 text-sm text-red-600">
                        As senhas não coincidem.
                      </p>
                    )}

                </div>

              </div>

            </div>
          )}

          {/* =================================================
              ETAPA 3
          ================================================= */}

          {etapa === 3 && (
            <div>

              <h2 className="text-xl font-semibold text-slate-900">
                Tipo profissional
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Como você trabalha?
              </p>

              <div className="space-y-3">

                {[
                  [
                    "autonomo",
                    "Autônomo",
                  ],
                  [
                    "mei",
                    "MEI",
                  ],
                  [
                    "empresa",
                    "Empresa",
                  ],
                ].map(
                  ([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        atualizarCampo(
                          "tipoPrestador",
                          id as
                            | "autonomo"
                            | "mei"
                            | "empresa"
                        )
                      }
                      className={`w-full rounded-xl border p-4 text-left font-semibold transition ${
                        prestador.tipoPrestador ===
                        id
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-300 text-slate-700"
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}

              </div>

              {prestador.tipoPrestador ===
                "empresa" && (
                <div className="mt-5">

                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nome fantasia
                  </label>

                  <input
                    type="text"
                    value={
                      prestador.nomeFantasia
                    }
                    onChange={(e) =>
                      atualizarCampo(
                        "nomeFantasia",
                        e.target.value
                      )
                    }
                    placeholder="Nome da empresa"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />

                </div>
              )}

            </div>
          )}

          {/* =================================================
              ETAPA 4
          ================================================= */}

          {etapa === 4 && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                O que você faz?
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Escolha a macroárea e sua profissão ou serviço principal para continuar.
              </p>

              {!prestador.categoria ? (
                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Macroárea
                    </label>

                    {!macroareaSelecionada ? (
                      <>
                        <div className="relative">
                          <input
                            value={buscaMacroarea}
                            onChange={(e) => setBuscaMacroarea(e.target.value)}
                            placeholder="Pesquisar macroárea..."
                            autoComplete="off"
                            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-12 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />

                          {buscaMacroarea && (
                            <button
                              type="button"
                              onClick={() => setBuscaMacroarea("")}
                              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              aria-label="Limpar busca de macroárea"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          {macroareasFiltradas.length} de {CATEGORY_GROUPS.length} macroáreas
                        </p>

                        <div className="mt-3 max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                          {macroareasFiltradas.length > 0 ? (
                            macroareasFiltradas.map(
                              (macroarea: MacroareaResumo) => {
                                const group = macroarea.group;
                                const total = macroarea.total;

                                return (
                                  <button
                                    key={group}
                                    type="button"
                                    onClick={() => {
                                      setMacroareaSelecionada(group);
                                      setBuscaMacroarea("");
                                      setBuscaProfissao("");
                                      setMostrarProfissoes(true);
                                      atualizarCampo("categoria", "");
                                      atualizarCampo("servicos", []);
                                    }}
                                    className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition last:border-b-0 hover:bg-blue-50 active:bg-blue-100"
                                  >
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-slate-900">
                                        {group}
                                      </p>
                                      <p className="mt-0.5 text-xs text-slate-500">
                                        {total}{" "}
                                        {total === 1 ? "opção" : "opções"}
                                      </p>
                                    </div>

                                    <span className="shrink-0 text-lg text-slate-300">
                                      ›
                                    </span>
                                  </button>
                                );
                              }
                            )
                          ) : (
                            <div className="px-4 py-8 text-center">
                              <p className="text-sm font-semibold text-slate-700">
                                Nenhuma macroárea encontrada
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Tente pesquisar usando outro nome.
                              </p>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                              Macroárea selecionada
                            </p>
                            <p className="mt-1 text-sm font-bold text-blue-900">
                              {macroareaSelecionada}
                            </p>
                            <p className="mt-0.5 text-xs text-blue-700/70">
                              {CATEGORIES_BY_GROUP[macroareaSelecionada].length} opções disponíveis
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setMacroareaSelecionada("");
                              setBuscaMacroarea("");
                              setBuscaProfissao("");
                              setMostrarProfissoes(false);
                              atualizarCampo("categoria", "");
                              atualizarCampo("servicos", []);
                            }}
                            className="shrink-0 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700"
                          >
                            Trocar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {macroareaSelecionada && (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Profissão ou serviço principal
                      </label>

                      <div className="relative">
                        <input
                          value={buscaProfissao}
                          onFocus={() => setMostrarProfissoes(true)}
                          onChange={(e) => {
                            setBuscaProfissao(e.target.value);
                            setMostrarProfissoes(true);
                          }}
                          placeholder={`Pesquisar em ${macroareaSelecionada}...`}
                          autoComplete="off"
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-12 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {buscaProfissao && (
                          <button
                            type="button"
                            onClick={() => setBuscaProfissao("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Limpar busca de profissão"
                          >
                            ×
                          </button>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          {profissoesFiltradas.length} opções encontradas
                        </p>

                        <button
                          type="button"
                          onClick={() => setMostrarProfissoes((valor) => !valor)}
                          className="shrink-0 text-xs font-semibold text-blue-600"
                        >
                          {mostrarProfissoes ? "Ocultar opções" : "Ver opções"}
                        </button>
                      </div>

                      {mostrarProfissoes && (
                        <div className="mt-3 max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                          {profissoesFiltradas.length > 0 ? (
                            profissoesFiltradas.map((profissao: Category) => (
                              <button
                                key={profissao.id}
                                type="button"
                                onClick={() => {
                                  setPrestador((anterior) => ({
                                    ...anterior,
                                    categoria: profissao.label,
                                    // Mantém o formato enviado no cadastro sem exigir outra escolha.
                                    servicos: [profissao.label],
                                  }));
                                  setErro("");
                                  setBuscaProfissao("");
                                  setMostrarProfissoes(false);
                                }}
                                className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition last:border-b-0 hover:bg-blue-50 active:bg-blue-100"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">
                                    {profissao.label}
                                  </p>
                                  <p className="mt-0.5 truncate text-xs text-slate-500">
                                    {profissao.group}
                                  </p>
                                </div>

                                <span className="shrink-0 text-lg text-slate-300">›</span>
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-8 text-center">
                              <p className="text-sm font-semibold text-slate-700">
                                Nenhuma profissão ou serviço encontrado
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Tente outro termo dentro desta macroárea.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                        Profissão ou serviço principal
                      </p>
                      <p className="mt-1 text-base font-bold text-blue-900">
                        {prestador.categoria}
                      </p>
                      {profissaoSelecionada?.group && (
                        <p className="mt-0.5 text-xs text-blue-700/70">
                          {profissaoSelecionada.group}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        atualizarCampo("categoria", "");
                        atualizarCampo("servicos", []);
                        setBuscaProfissao("");
                        setMostrarProfissoes(true);
                      }}
                      className="shrink-0 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700"
                    >
                      Alterar
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* =================================================
              ETAPA 5
          ================================================= */}

          {etapa === 5 && (
            <div>

              <h2 className="text-xl font-semibold text-slate-900">
                Endereço
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Informe onde você trabalha.
              </p>

              <div className="space-y-4">

                <div>
                  <div className="relative">
                    <input
                      value={prestador.cep}
                      onChange={(e) => {
                        const novoCep = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 8);

                        atualizarCampo("cep", novoCep);
                        setStatusCep("");

                        if (novoCep.length === 8) {
                          void buscarEnderecoPorCep(novoCep);
                        }
                      }}
                      placeholder="CEP"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={8}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-28 outline-none focus:border-blue-500"
                    />

                    {buscandoCep && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600">
                        Buscando...
                      </span>
                    )}
                  </div>

                  {statusCep === "ok" && !buscandoCep && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-600">
                      Endereço preenchido automaticamente.
                    </p>
                  )}

                  {statusCep === "erro" && !buscandoCep && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      Não foi possível preencher o endereço automaticamente.
                    </p>
                  )}
                </div>

                <input
                  value={
                    prestador.rua
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "rua",
                      e.target.value
                    )
                  }
                  placeholder="Rua"
                  autoComplete="street-address"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <input
                  value={
                    prestador.numero
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "numero",
                      e.target.value
                    )
                  }
                  placeholder="Número"
                  inputMode="numeric"
                  maxLength={10}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <input
                  value={
                    prestador.bairro
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "bairro",
                      e.target.value
                    )
                  }
                  placeholder="Bairro"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <input
                  value={
                    prestador.cidade
                  }
                  onChange={(e) =>
                    atualizarCampo(
                      "cidade",
                      e.target.value
                    )
                  }
                  placeholder="Cidade"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <select
                  value={prestador.estado}
                  onChange={(e) => atualizarCampo("estado", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">Selecione o estado / UF</option>
                  {UFS.map((uf) => (
                    <option key={uf.sigla} value={uf.sigla}>
                      {uf.sigla} - {uf.nome}
                    </option>
                  ))}
                </select>

              </div>

            </div>
          )}

          {/* =================================================
              ETAPA 6
          ================================================= */}

          {etapa === 6 && (
            <div>

              <h2 className="text-xl font-semibold text-slate-900">
                Área de atendimento
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Defina onde você aceita realizar serviços.
              </p>

              <div className="space-y-3">

                {[
                  [
                    "cidade",
                    "Somente minha cidade",
                  ],
                  [
                    "proximidades",
                    "Minha cidade e proximidades",
                  ],
                  [
                    "regiao",
                    "Toda a região",
                  ],
                ].map(
                  ([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        atualizarCampo(
                          "areaAtendimento",
                          id as
                            | "cidade"
                            | "proximidades"
                            | "regiao"
                        )
                      }
                      className={`w-full rounded-xl border p-4 text-left font-semibold transition ${
                        prestador.areaAtendimento ===
                        id
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-300 text-slate-700"
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}

              </div>

            </div>
          )}


          {/* =================================================
              ETAPA 7
          ================================================= */}

          {etapa === 7 && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Disponibilidade
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Escolha os dias em que você atende e defina os horários de cada dia.
              </p>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {dias.map((dia) => {
                  const selecionado = prestador.diasAtendimento.includes(dia);

                  return (
                    <button
                      key={dia}
                      type="button"
                      onClick={() => alternarDia(dia)}
                      className={`rounded-xl border p-3 text-sm font-medium transition ${
                        selecionado
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      {selecionado ? "✓ " : ""}
                      {dia}
                    </button>
                  );
                })}
              </div>

              {prestador.diasAtendimento.length > 0 && (
                <div className="mt-6 space-y-4">
                  {dias
                    .filter((dia) => prestador.diasAtendimento.includes(dia))
                    .map((dia) => {
                      const faixas = prestador.horariosAtendimento[dia] ?? [
                        { inicio: "", fim: "" },
                      ];

                      return (
                        <div
                          key={dia}
                          className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">{dia}</p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Defina um ou mais períodos de atendimento.
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => alternarDia(dia)}
                              className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-red-500 hover:bg-red-50"
                            >
                              Não atendo
                            </button>
                          </div>

                          <div className="space-y-3">
                            {faixas.map((faixa, indice) => (
                              <div
                                key={`${dia}-${indice}`}
                                className="rounded-xl border border-slate-200 bg-white p-3"
                              >
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Horário {indice + 1}
                                  </span>

                                  {faixas.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removerFaixaHorario(dia, indice)}
                                      className="rounded-lg px-2 py-1 text-xs font-semibold text-red-500 hover:bg-red-50"
                                    >
                                      Remover
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-600">
                                      Início
                                    </label>
                                    <input
                                      type="time"
                                      value={faixa.inicio}
                                      onChange={(e) =>
                                        atualizarHorarioDia(
                                          dia,
                                          indice,
                                          "inicio",
                                          e.target.value
                                        )
                                      }
                                      className="w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-blue-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-600">
                                      Fim
                                    </label>
                                    <input
                                      type="time"
                                      value={faixa.fim}
                                      onChange={(e) =>
                                        atualizarHorarioDia(
                                          dia,
                                          indice,
                                          "fim",
                                          e.target.value
                                        )
                                      }
                                      className="w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-blue-500"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => adicionarFaixaHorario(dia)}
                            className="mt-3 w-full rounded-xl border border-dashed border-blue-300 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            + Adicionar outro horário neste dia
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                Cada dia pode ter horários diferentes. Você também pode criar mais de um período no mesmo dia, por exemplo 08:00–12:00 e 13:30–18:00.
              </div>
            </div>
          )}

          {/* =================================================
              ETAPA 8 - TERMOS E PRIVACIDADE
          ================================================= */}

          {etapa === 8 && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Finalizar cadastro
              </h2>

              <p className="mt-1 mb-5 text-sm text-slate-500">
                Confira o resumo da sua conta e leia os documentos antes de concluir.
              </p>

              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-slate-500">Nome</span>
                  <span className="max-w-[65%] text-right font-semibold text-slate-900">
                    {prestador.nomeCompleto || "Não informado"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-slate-500">Profissão</span>
                  <span className="max-w-[65%] text-right font-semibold text-slate-900">
                    {prestador.categoria || "Não informada"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-slate-500">Localização</span>
                  <span className="max-w-[65%] text-right font-semibold text-slate-900">
                    {prestador.cidade && prestador.estado
                      ? `${prestador.cidade}/${prestador.estado}`
                      : "Não informada"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-slate-500">Atendimento</span>
                  <span className="max-w-[65%] text-right font-semibold text-slate-900">
                    {prestador.diasAtendimento.length} dia(s) configurado(s)
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    const novoValor = !(
                      prestador.aceitouTermos && prestador.aceitouPrivacidade
                    );

                    setPrestador((anterior) => ({
                      ...anterior,
                      aceitouTermos: novoValor,
                      aceitouPrivacidade: novoValor,
                      versaoTermos: VERSAO_TERMOS,
                      versaoPrivacidade: VERSAO_PRIVACIDADE,
                    }));
                    setErro("");
                  }}
                  aria-pressed={prestador.aceitouTermos && prestador.aceitouPrivacidade}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-base font-black transition ${
                      prestador.aceitouTermos && prestador.aceitouPrivacidade
                        ? "border-blue-800 bg-blue-800 text-white"
                        : "border-slate-300 bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-extrabold leading-snug text-slate-950">
                      Aceito os Termos de Uso e a Política de Privacidade
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-slate-500">
                      Seus dados serão usados para operar sua conta, seus serviços, pagamentos, segurança e demais funcionalidades do AurenService.
                    </span>
                  </span>
                </button>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDocumentoLegalAberto("termos")}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    Ler Termos de Uso
                  </button>

                  <button
                    type="button"
                    onClick={() => setDocumentoLegalAberto("privacidade")}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    Ler Política de Privacidade
                  </button>
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  Versão dos Termos: {VERSAO_TERMOS} • Política: {VERSAO_PRIVACIDADE}
                </p>
              </div>
            </div>
          )}

          {/* =================================================
              ERRO
          ================================================= */}

          {erro && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {erro}
            </div>
          )}

          {/* =================================================
              NAVEGAÇÃO
          ================================================= */}

          <div className="mt-6 flex gap-3">

            {etapa > 1 ? (
              <button
                type="button"
                onClick={
                  etapaAnterior
                }
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Voltar
              </button>
            ) : (
              <button
                type="button"
                onClick={
                  voltarParaInicio
                }
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Voltar
              </button>
            )}

            <button
              type="button"
              onClick={
                proximaEtapa
              }
              disabled={
                etapa === totalEtapas &&
                (!prestador.aceitouTermos || !prestador.aceitouPrivacidade)
              }
              className="flex-1 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {etapa ===
              totalEtapas
                ? "Finalizar cadastro"
                : "Continuar"}
            </button>

          </div>

        </div>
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
                  Versão {documentoLegalAberto === "termos" ? VERSAO_TERMOS : VERSAO_PRIVACIDADE}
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
                  ? TERMOS_USO_SECOES
                  : PRIVACIDADE_SECOES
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

            <div className="border-t border-slate-200 bg-white p-4">
              <button
                type="button"
                onClick={() => setDocumentoLegalAberto(null)}
                className="w-full rounded-2xl bg-blue-700 px-4 py-3.5 text-sm font-extrabold text-white"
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

export default CadastroPrestadorScreen;
