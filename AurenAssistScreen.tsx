import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";

type Urgency = "Baixa" | "Média" | "Alta";

type AssistResult = {
  category: string;
  title: string;
  urgency: Urgency;
  possibleCauses: string[];
  questions: string[];
  orientation: string;
};

type AurenAssistScreenProps = {
  onFindProfessionals: (category: string) => void;
};

const QUICK_PROBLEMS = [
  "Meu chuveiro parou de funcionar",
  "Meu ar-condicionado não está gelando",
  "Minha pia está vazando",
  "Meu carro não liga",
  "Quero pintar um cômodo",
  "Preciso de uma limpeza residencial",
];

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

const hasAny = (value: string, words: string[]) =>
  words.some((word) => value.includes(normalize(word)));

function getUrgencyStyles(urgency: Urgency) {
  if (urgency === "Alta") {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (urgency === "Média") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

export default function AurenAssistScreen({
  onFindProfessionals,
}: AurenAssistScreenProps) {
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState<AssistResult | null>(null);
  const [error, setError] = useState("");

  const analyzeProblem = (rawValue = problem) => {
    const value = rawValue.trim();

    if (value.length < 5) {
      setError("Descreva um pouco melhor o que está acontecendo.");
      setResult(null);
      return;
    }

    setError("");
    const normalized = normalize(value);

    const highUrgency = hasAny(normalized, [
      "faísca",
      "fumaça",
      "curto",
      "cheiro de queimado",
      "alagando",
      "vazamento forte",
      "freio falhou",
    ]);

    let nextResult: AssistResult;

    if (
      hasAny(normalized, [
        "chuveiro",
        "tomada",
        "disjuntor",
        "energia",
        "elétrica",
        "eletricidade",
        "luz piscando",
        "curto",
        "faísca",
      ])
    ) {
      nextResult = {
        category: "Eletricista",
        title: "Um eletricista parece ser o profissional mais indicado",
        urgency: highUrgency ? "Alta" : "Média",
        possibleCauses: [
          "Falha na alimentação elétrica",
          "Disjuntor, fiação ou conexão com problema",
          "Componente elétrico danificado",
        ],
        questions: [
          "O problema acontece em apenas um ponto ou em vários?",
          "Algum disjuntor desarmou recentemente?",
        ],
        orientation: highUrgency
          ? "Evite mexer na instalação e mantenha distância de fios, tomadas ou equipamentos que apresentem faísca, fumaça ou cheiro de queimado."
          : "Evite desmontar a instalação antes da avaliação profissional.",
      };
    } else if (
      hasAny(normalized, [
        "pia",
        "cano",
        "torneira",
        "vazamento",
        "encanamento",
        "ralo",
        "água vazando",
      ])
    ) {
      nextResult = {
        category: "Encanador",
        title: "Um encanador parece ser o profissional mais indicado",
        urgency: highUrgency ? "Alta" : "Média",
        possibleCauses: [
          "Conexão ou vedação desgastada",
          "Sifão, torneira ou tubulação com vazamento",
          "Entupimento ou pressão irregular",
        ],
        questions: [
          "O vazamento vem da torneira, do sifão ou da parede?",
          "A água continua vazando mesmo com a torneira fechada?",
        ],
        orientation:
          "Se for possível fazer isso com segurança, feche o registro do ponto afetado até a avaliação do profissional.",
      };
    } else if (
      hasAny(normalized, [
        "ar-condicionado",
        "ar condicionado",
        "geladeira",
        "freezer",
        "refrigeração",
        "refrigerador",
        "câmara fria",
        "máquina de gelo",
        "não gela",
      ])
    ) {
      nextResult = {
        category: "Refrigerista",
        title: "Um refrigerista parece ser o profissional mais indicado",
        urgency: "Média",
        possibleCauses: [
          "Filtro, sensor ou ventilação com problema",
          "Falha no sistema de refrigeração",
          "Compressor, placa ou componente precisando de diagnóstico",
        ],
        questions: [
          "O equipamento liga normalmente?",
          "Ele parou de gelar de uma vez ou perdeu rendimento aos poucos?",
        ],
        orientation:
          "Evite desmontar o equipamento ou manipular o circuito de refrigeração sem um técnico.",
      };
    } else if (
      hasAny(normalized, [
        "carro",
        "motor",
        "freio",
        "óleo",
        "mecânica",
        "veículo",
        "não liga",
      ])
    ) {
      nextResult = {
        category: "Mecânico",
        title: "Um mecânico parece ser o profissional mais indicado",
        urgency: hasAny(normalized, ["freio", "fumaça"]) ? "Alta" : "Média",
        possibleCauses: [
          "Bateria ou sistema de partida",
          "Falha mecânica ou elétrica",
          "Componente de manutenção precisando de avaliação",
        ],
        questions: [
          "O veículo tenta ligar ou não dá nenhum sinal?",
          "Alguma luz de alerta apareceu no painel?",
        ],
        orientation:
          "Se houver falha de freio, fumaça ou comportamento inseguro, não continue dirigindo antes da avaliação.",
      };
    } else if (
      hasAny(normalized, [
        "pintar",
        "pintura",
        "tinta",
        "parede",
        "mofo na parede",
        "descascando",
      ])
    ) {
      nextResult = {
        category: "Pintor",
        title: "Um pintor parece ser o profissional mais indicado",
        urgency: "Baixa",
        possibleCauses: [
          "Necessidade de preparação da superfície",
          "Umidade ou tinta antiga comprometendo o acabamento",
          "Reparo e nova pintura do ambiente",
        ],
        questions: [
          "É uma área interna ou externa?",
          "A parede apresenta umidade, trincas ou descascamento?",
        ],
        orientation:
          "Explique o tamanho aproximado da área e, se possível, envie fotos ao profissional pelo chat.",
      };
    } else if (
      hasAny(normalized, [
        "limpeza",
        "faxina",
        "sujeira",
        "pós obra",
        "organizar casa",
      ])
    ) {
      nextResult = {
        category: "Faxineira",
        title: "Um profissional de limpeza parece ser o mais indicado",
        urgency: "Baixa",
        possibleCauses: [
          "Limpeza residencial recorrente",
          "Limpeza pesada ou pós-obra",
          "Organização e higienização do ambiente",
        ],
        questions: [
          "Quantos cômodos precisam de limpeza?",
          "É uma limpeza comum, pesada ou pós-obra?",
        ],
        orientation:
          "Informe o tamanho do local e o tipo de limpeza para receber um orçamento mais preciso.",
      };
    } else {
      nextResult = {
        category: "",
        title: "Vamos ampliar a busca para encontrar o profissional certo",
        urgency: "Baixa",
        possibleCauses: [
          "O problema pode envolver uma categoria mais específica",
          "Mais detalhes ajudam a direcionar melhor o atendimento",
        ],
        questions: [
          "Qual equipamento, ambiente ou item está com problema?",
          "O que aconteceu antes do problema começar?",
        ],
        orientation:
          "Você pode abrir a busca completa e escolher a profissão mais próxima da sua necessidade.",
      };
    }

    setResult(nextResult);
  };

  const chooseQuickProblem = (value: string) => {
    setProblem(value);
    analyzeProblem(value);
  };

  return (
    <div
      className="absolute inset-0 overflow-y-auto bg-background"
      style={{ paddingBottom: "100px", scrollbarWidth: "none" }}
    >
      <div
        className="relative overflow-hidden px-5 pb-7 pt-14 text-white"
        style={{
          background:
            "linear-gradient(145deg, #0F2A6B 0%, #2563EB 58%, #38BDF8 100%)",
        }}
      >
        <div className="absolute -right-14 -top-20 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-cyan-300/10" />

        <div className="relative z-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/15">
            <Sparkles size={23} />
          </div>
          <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-100">
            Auren Assist
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">
            Conte o problema. A gente direciona você.
          </h1>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-blue-100/90">
            Descreva o que está acontecendo e receba uma orientação inicial sobre qual profissional procurar.
          </p>
        </div>
      </div>

      <div className="space-y-6 px-5 py-5">
        <section className="rounded-[28px] border border-border bg-card p-4 shadow-sm">
          <label className="text-xs font-extrabold text-foreground">
            O que está acontecendo?
          </label>
          <textarea
            value={problem}
            onChange={(event) => setProblem(event.target.value)}
            rows={4}
            maxLength={700}
            placeholder="Ex.: meu ar-condicionado liga normalmente, mas não está gelando..."
            className="mt-3 w-full resize-none rounded-2xl border border-border bg-background p-4 text-sm outline-none focus:border-primary"
          />

          <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Descreva sintomas, equipamento e quando começou.</span>
            <span>{problem.length}/700</span>
          </div>

          {error && (
            <p className="mt-2 text-xs font-semibold text-red-500">{error}</p>
          )}

          <button
            type="button"
            onClick={() => analyzeProblem()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-primary-foreground active:scale-[0.99]"
          >
            <Zap size={16} />
            Analisar problema
          </button>
        </section>

        <section>
          <h2 className="text-sm font-extrabold text-foreground">Sugestões rápidas</h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Toque em um exemplo para testar o Assist.
          </p>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {QUICK_PROBLEMS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseQuickProblem(item)}
                className="min-w-[210px] rounded-2xl border border-border bg-card p-3 text-left text-xs font-bold text-foreground active:scale-[0.98]"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {result && (
          <section className="space-y-4">
            <div className="rounded-[28px] border border-blue-100 bg-card p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Wrench size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-600">
                    Direcionamento
                  </p>
                  <h2 className="mt-1 text-base font-extrabold text-foreground">
                    {result.title}
                  </h2>
                  {result.category && (
                    <p className="mt-1 text-xs font-bold text-primary">
                      Categoria: {result.category}
                    </p>
                  )}
                </div>
              </div>

              <div
                className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-extrabold ${getUrgencyStyles(result.urgency)}`}
              >
                <AlertTriangle size={13} />
                Urgência {result.urgency.toLowerCase()}
              </div>
            </div>

            <div className="rounded-[28px] border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <Search size={17} className="text-primary" />
                <h3 className="text-sm font-extrabold text-foreground">
                  Possibilidades para investigar
                </h3>
              </div>
              <div className="mt-3 space-y-2">
                {result.possibleCauses.map((cause) => (
                  <div key={cause} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>{cause}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <Lightbulb size={17} className="text-amber-500" />
                <h3 className="text-sm font-extrabold text-foreground">
                  Perguntas úteis para o profissional
                </h3>
              </div>
              <div className="mt-3 space-y-2">
                {result.questions.map((question) => (
                  <p key={question} className="rounded-2xl bg-muted/60 p-3 text-xs font-semibold text-foreground">
                    {question}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-border bg-card p-5">
              <p className="text-xs font-extrabold text-foreground">Orientação inicial</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {result.orientation}
              </p>
              <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
                O Auren Assist faz apenas um direcionamento inicial e não substitui a avaliação do profissional.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onFindProfessionals(result.category)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-extrabold text-primary-foreground shadow-lg active:scale-[0.99]"
            >
              {result.category ? "Encontrar profissionais" : "Abrir busca completa"}
              <ArrowRight size={16} />
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
