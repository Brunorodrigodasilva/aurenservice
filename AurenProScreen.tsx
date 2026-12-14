import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Search,
  Send,
  ThumbsUp,
  Trash2,
  Users,
  X,
} from "lucide-react";

export type ProviderAnswer = {
  id: number;
  author: string;
  authorId?: number;
  text: string;
  likes?: number;
  isSolution?: boolean;
  createdAt?: string;
};

export type ProviderQuestion = {
  id: number;
  author: string;
  authorId?: number;
  category: string;
  title: string;
  details: string;
  image?: string;
  createdAt?: string;
  answers: ProviderAnswer[];
};

type QuestionFilter = "recentes" | "semResposta" | "resolvidas";

type AurenProScreenProps = {
  questions: ProviderQuestion[];
  currentProviderId: number;
  currentProviderName: string;
  currentProviderCategory: string;
  onAsk: (title: string, details: string, image?: string) => void;
  onAnswer: (questionId: number, answer: string) => void;
  onDeleteQuestion: (questionId: number) => void;
  onDeleteAnswer: (questionId: number, answerId: number) => void;
  onToggleAnswerLike: (questionId: number, answerId: number) => void;
  onMarkSolution: (questionId: number, answerId: number) => void;
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

function toImageDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function AurenProScreen({
  questions,
  currentProviderId,
  currentProviderName,
  currentProviderCategory,
  onAsk,
  onAnswer,
  onDeleteQuestion,
  onDeleteAnswer,
  onToggleAnswerLike,
  onMarkSolution,
}: AurenProScreenProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<QuestionFilter>("recentes");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [asking, setAsking] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [image, setImage] = useState<string | undefined>();
  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categories = useMemo(() => {
    const values = new Set<string>([currentProviderCategory]);
    questions.forEach((question) => values.add(question.category));
    return ["Todas", ...Array.from(values).filter(Boolean).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [questions, currentProviderCategory]);

  const solvedCount = useMemo(
    () =>
      questions.reduce(
        (total, question) =>
          total +
          question.answers.filter(
            (answer) => answer.authorId === currentProviderId && answer.isSolution
          ).length,
        0
      ),
    [questions, currentProviderId]
  );

  const answerCount = useMemo(
    () =>
      questions.reduce(
        (total, question) =>
          total + question.answers.filter((answer) => answer.authorId === currentProviderId).length,
        0
      ),
    [questions, currentProviderId]
  );

  const visibleQuestions = useMemo(() => {
    const query = normalize(search.trim());

    return [...questions]
      .filter((question) => {
        const matchesSearch = !query || normalize(
          `${question.title} ${question.details} ${question.category} ${question.author} ${question.answers
            .map((answer) => `${answer.author} ${answer.text}`)
            .join(" ")}`
        ).includes(query);

        const matchesCategory =
          categoryFilter === "Todas" || question.category === categoryFilter;

        const solved = question.answers.some((answer) => answer.isSolution);
        const matchesStatus =
          filter === "recentes" ||
          (filter === "semResposta" && question.answers.length === 0) ||
          (filter === "resolvidas" && solved);

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => b.id - a.id);
  }, [questions, search, categoryFilter, filter]);

  const publishQuestion = () => {
    if (!title.trim() || !details.trim()) return;
    onAsk(title.trim(), details.trim(), image);
    setTitle("");
    setDetails("");
    setImage(undefined);
    setAsking(false);
  };

  const publishAnswer = (questionId: number) => {
    if (!answerText.trim()) return;
    onAnswer(questionId, answerText.trim());
    setAnswerText("");
    setAnsweringId(null);
  };

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert("Selecione uma imagem válida.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert("A imagem deve ter no máximo 5 MB.");
      return;
    }

    try {
      setImage(await toImageDataUrl(file));
    } catch {
      window.alert("Não foi possível carregar a imagem.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div
      className="absolute inset-0 overflow-y-auto bg-background"
      style={{ paddingBottom: "100px", scrollbarWidth: "none" }}
    >
      <header className="border-b border-border bg-card px-5 pb-5 pt-14">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
              Comunidade profissional
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-foreground">Auren Pro</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Tire dúvidas e compartilhe conhecimento com outros prestadores.
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Users size={22} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageCircle size={14} />
              <span className="text-[10px] font-bold">Suas respostas</span>
            </div>
            <p className="mt-1 text-xl font-black text-foreground">{answerCount}</p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Award size={14} />
              <span className="text-[10px] font-bold">Soluções</span>
            </div>
            <p className="mt-1 text-xl font-black text-foreground">{solvedCount}</p>
          </div>
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        <section className="rounded-[28px] border border-border bg-card p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-foreground">Tem uma dúvida técnica?</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Pergunte para profissionais da comunidade e marque a resposta que resolveu seu problema.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAsking((previous) => !previous)}
              className="shrink-0 rounded-2xl bg-primary px-4 py-2.5 text-xs font-extrabold text-primary-foreground"
            >
              {asking ? "Cancelar" : "Perguntar"}
            </button>
          </div>

          {asking && (
            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <div className="rounded-2xl bg-primary/5 px-3 py-2 text-[11px] font-bold text-primary">
                Publicando como {currentProviderName} • {currentProviderCategory}
              </div>

              <label className="block text-xs font-bold text-foreground">
                Título da dúvida
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                  placeholder="Ex.: Split liga, mas não refrigera"
                  className="mt-1.5 w-full rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </label>

              <label className="block text-xs font-bold text-foreground">
                Explique o problema
                <textarea
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  maxLength={1200}
                  rows={4}
                  placeholder="Conte sintomas, testes realizados e o que você já tentou..."
                  className="mt-1.5 w-full resize-none rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="hidden"
              />

              {image ? (
                <div className="relative overflow-hidden rounded-2xl border border-border bg-muted">
                  <img src={image} alt="Anexo da dúvida" className="max-h-64 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImage(undefined)}
                    aria-label="Remover imagem"
                    className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background py-3 text-xs font-bold text-muted-foreground"
                >
                  <ImagePlus size={16} />
                  Adicionar foto do problema
                </button>
              )}

              <button
                type="button"
                onClick={publishQuestion}
                disabled={!title.trim() || !details.trim()}
                className="w-full rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-primary-foreground disabled:opacity-40"
              >
                Publicar dúvida
              </button>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <label className="relative block">
            <span className="sr-only">Buscar no Auren Pro</span>
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar dúvida, profissão ou resposta"
              className="w-full rounded-2xl border border-border bg-card py-3.5 pl-11 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {([
              ["recentes", "Recentes"],
              ["semResposta", "Sem resposta"],
              ["resolvidas", "Resolvidas"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-extrabold ${
                  filter === id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs font-bold text-foreground outline-none focus:border-primary"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "Todas" ? "Todas as profissões" : category}
              </option>
            ))}
          </select>
        </section>

        <section className="space-y-4">
          {visibleQuestions.map((question) => {
            const isAuthor = question.authorId === currentProviderId;
            const solution = question.answers.find((answer) => answer.isSolution);

            return (
              <article key={question.id} className="overflow-hidden rounded-[28px] border border-border bg-card shadow-sm">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold text-primary">
                          {question.category}
                        </span>
                        {solution && (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                            <CheckCircle2 size={11} /> Resolvida
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-sm font-extrabold leading-snug text-foreground">
                        {question.title}
                      </h2>
                      <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                        {question.author}
                      </p>
                    </div>

                    {isAuthor && (
                      <button
                        type="button"
                        onClick={() => onDeleteQuestion(question.id)}
                        aria-label="Excluir dúvida"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                    {question.details}
                  </p>

                  {question.image && (
                    <img
                      src={question.image}
                      alt="Imagem anexada à dúvida"
                      className="mt-3 max-h-80 w-full rounded-2xl border border-border object-cover"
                    />
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {question.answers.length} {question.answers.length === 1 ? "resposta" : "respostas"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAnsweringId(question.id);
                        setAnswerText("");
                      }}
                      className="flex items-center gap-1.5 text-[11px] font-extrabold text-primary"
                    >
                      <MessageCircle size={14} /> Responder
                    </button>
                  </div>

                  {answeringId === question.id && (
                    <div className="mt-3 flex gap-2 rounded-2xl bg-muted/50 p-2">
                      <textarea
                        autoFocus
                        value={answerText}
                        onChange={(event) => setAnswerText(event.target.value)}
                        rows={2}
                        maxLength={800}
                        placeholder="Escreva sua resposta..."
                        className="min-h-[64px] flex-1 resize-none rounded-xl border border-border bg-background p-3 text-xs outline-none focus:border-primary"
                      />
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => publishAnswer(question.id)}
                          disabled={!answerText.trim()}
                          aria-label="Enviar resposta"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
                        >
                          <Send size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAnsweringId(null);
                            setAnswerText("");
                          }}
                          aria-label="Cancelar resposta"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-background text-muted-foreground"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {question.answers.length > 0 && (
                  <div className="space-y-3 border-t border-border bg-muted/20 p-4">
                    {question.answers.map((answer) => {
                      const ownAnswer = answer.authorId === currentProviderId;
                      const canMarkSolution = isAuthor && !answer.isSolution;

                      return (
                        <div
                          key={answer.id}
                          className={`rounded-2xl border p-3 ${
                            answer.isSolution
                              ? "border-emerald-200 bg-emerald-50/70"
                              : "border-border bg-card"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[11px] font-extrabold text-foreground">{answer.author}</p>
                                {answer.isSolution && (
                                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-700">
                                    <Check size={11} /> Solução
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                                {answer.text}
                              </p>
                            </div>

                            {ownAnswer && (
                              <button
                                type="button"
                                onClick={() => onDeleteAnswer(question.id, answer.id)}
                                aria-label="Excluir resposta"
                                className="shrink-0 text-red-500"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleAnswerLike(question.id, answer.id)}
                              className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-[10px] font-bold text-muted-foreground"
                            >
                              <ThumbsUp size={12} /> {answer.likes ?? 0}
                            </button>

                            {canMarkSolution && (
                              <button
                                type="button"
                                onClick={() => onMarkSolution(question.id, answer.id)}
                                className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold text-emerald-700"
                              >
                                <CheckCircle2 size={12} /> Marcar como solução
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}

          {visibleQuestions.length === 0 && (
            <div className="rounded-[28px] border border-border bg-card p-8 text-center">
              <Users size={30} className="mx-auto text-muted-foreground/50" />
              <p className="mt-3 text-sm font-extrabold text-foreground">Nenhuma dúvida encontrada</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ajuste os filtros ou publique uma nova pergunta.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
