import { useState } from "react";

export type RankingProfessional = {
  id: number;
  name: string;
  category: string;
  rating?: number;
  completedJobs?: number;
  photo: string;
};

type ProviderRankingScreenProps = {
  onPro: (id: number) => void;
  professionals: RankingProfessional[];
  currentProviderId?: number | null;
};

function ProviderRankingScreen({
  onPro,
  professionals,
  currentProviderId: currentProviderIdProp,
}: ProviderRankingScreenProps) {
  /* =========================================================
     CONFIGURAÇÃO
  ========================================================= */

  /*
   * Temporariamente usamos o primeiro profissional como
   * prestador logado. Depois isso deve vir do usuário real.
   */
  const currentProviderId = currentProviderIdProp ?? professionals[0]?.id ?? null;

  const [category, setCategory] =
    useState("Todos");

  /* =========================================================
     PROTEÇÃO
  ========================================================= */

  if (professionals.length === 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-background px-6 text-center">
        <div>
          <div className="w-16 h-16 rounded-3xl bg-muted mx-auto flex items-center justify-center">
            🏆
          </div>

          <p className="text-sm font-extrabold text-foreground mt-4">
            Nenhum profissional encontrado
          </p>

          <p className="text-xs text-muted-foreground mt-1">
            O ranking aparecerá quando houver profissionais cadastrados.
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     PONTUAÇÃO
     
     Regra atual do protótipo:
     - avaliação × 20
     - serviços concluídos
     
     IMPORTANTE:
     Essa fórmula é apenas a regra atual do protótipo.
     Depois podemos transformá-la na regra oficial do ranking.
  ========================================================= */

  const score = (
    pro: RankingProfessional
  ) => {
    const rating =
      Number(pro.rating ?? 0);

    const completedJobs =
      Number(pro.completedJobs ?? 0);

    return rating * 20 + completedJobs;
  };

  /* =========================================================
     CATEGORIAS
  ========================================================= */

  /*
   * Usamos exatamente os nomes existentes em professionals
   * para evitar filtros que não encontrem resultados.
   */
  const categories = [
    "Todos",
    ...Array.from(
      new Set(
        professionals.map(
          (pro) => pro.category
        )
      )
    ),
  ];

  /* =========================================================
     RANKING
  ========================================================= */

  const sorted = [...professionals]
    .filter(
      (pro) =>
        category === "Todos" ||
        pro.category === category
    )
    .sort((a, b) => {
      const scoreDifference =
        score(b) - score(a);

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      /*
       * Desempate:
       * 1. maior avaliação
       * 2. mais serviços concluídos
       */
      const ratingDifference =
        Number(b.rating ?? 0) -
        Number(a.rating ?? 0);

      if (ratingDifference !== 0) {
        return ratingDifference;
      }

      return (
        Number(b.completedJobs ?? 0) -
        Number(a.completedJobs ?? 0)
      );
    });

  const top20 =
    sorted.slice(0, 20);

  /* =========================================================
     PRESTADOR ATUAL
  ========================================================= */

  const currentProvider =
    professionals.find(
      (pro) =>
        pro.id === currentProviderId
    ) ?? null;

  const currentProviderIndex =
    currentProvider
      ? sorted.findIndex(
          (pro) =>
            pro.id === currentProvider.id
        )
      : -1;

  /*
   * Se o prestador logado não pertence à categoria escolhida,
   * não mostramos uma posição falsa.
   */
  const currentProviderPosition =
    currentProviderIndex >= 0
      ? currentProviderIndex + 1
      : null;

  const currentProviderScore =
    currentProvider
      ? score(currentProvider)
      : 0;

  /* =========================================================
     PRÓXIMO OBJETIVO
     
     "Próximo" = profissional imediatamente acima.
  ========================================================= */

  const nextProvider =
    currentProviderIndex > 0
      ? sorted[currentProviderIndex - 1]
      : null;

  const pointsToNext =
    nextProvider && currentProvider
      ? Math.max(
          0,
          score(nextProvider) -
            currentProviderScore
        )
      : 0;

  /* =========================================================
     ESTATÍSTICAS
  ========================================================= */

  const totalProfessionals =
    sorted.length;

  const averageRating =
    totalProfessionals > 0
      ? sorted.reduce(
          (total, pro) =>
            total +
            Number(pro.rating ?? 0),
          0
        ) / totalProfessionals
      : 0;

  const totalServices =
    sorted.reduce(
      (total, pro) =>
        total +
        Number(
          pro.completedJobs ?? 0
        ),
      0
    );

  /* =========================================================
     PROGRESSO ATÉ O PRÓXIMO
  ========================================================= */

  const progressToNext =
    nextProvider && score(nextProvider) > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (currentProviderScore /
              score(nextProvider)) *
              100
          )
        )
      : 100;

  const rankingMonth = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  const topThree = top20.slice(0, 3);

  const placementLabel = (position: number) => {
    if (position === 1) return "1º";
    if (position === 2) return "2º";
    if (position === 3) return "3º";
    return `${position}º`;
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#F6F8FC] text-slate-950">
      {/* HEADER / HERO */}
      <div className="flex-shrink-0 px-4 pt-12">
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#071426] via-[#0C2747] to-[#0E4D7A] px-5 pb-5 pt-5 text-white shadow-[0_18px_50px_rgba(7,20,38,0.22)]">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-100">
                    AurenService Ranking
                  </span>
                </div>

                <h1
                  className="text-[26px] font-black leading-tight tracking-[-0.04em]"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Profissionais em destaque
                </h1>

                <p className="mt-2 max-w-[280px] text-xs leading-relaxed text-slate-300">
                  Compare desempenho, acompanhe sua evolução e avance no ranking mensal.
                </p>
              </div>

              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 backdrop-blur-sm">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8M12 17v4M7 4h10v3a5 5 0 0 1-10 0V4Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 6H4v1a4 4 0 0 0 4 4M17 6h3v1a4 4 0 0 1-4 4" />
                </svg>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-[1fr_auto] gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Período atual
                </p>
                <p className="mt-1 text-sm font-extrabold capitalize text-white">
                  {rankingMonth}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-right backdrop-blur-sm">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Atualização
                </p>
                <p className="mt-1 text-sm font-extrabold text-white">
                  Mensal
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Profissionais</p>
                <p className="mt-1 text-lg font-black text-white">{totalProfessionals}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Avaliação</p>
                <p className="mt-1 text-lg font-black text-white">{averageRating.toFixed(1)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Serviços</p>
                <p className="mt-1 text-lg font-black text-white">{totalServices}</p>
              </div>
            </div>
          </div>
        </section>

        {/* FILTRO */}
        <div className="relative z-10 -mt-1 px-1 pt-4">
          <label htmlFor="ranking-category" className="mb-2 block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
            Filtrar por categoria
          </label>

          <div className="relative">
            <select
              id="ranking-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-11 text-sm font-bold text-slate-800 shadow-sm outline-none transition focus:border-[#1B6EA8] focus:ring-4 focus:ring-[#1B6EA8]/10"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="m7 10 5 5 5-5" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* CONTEÚDO */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-4">
        <div className="space-y-6">
          {/* SEU DESEMPENHO */}
          {currentProvider && (
            <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B6EA8]">
                    Seu desempenho
                  </p>
                  <div className="mt-1 flex items-end gap-2">
                    <h2 className="text-2xl font-black tracking-[-0.04em] text-slate-950">
                      {currentProviderPosition ? placementLabel(currentProviderPosition) : "—"}
                    </h2>
                    <span className="pb-1 text-xs font-semibold text-slate-500">
                      {currentProviderPosition ? "posição atual" : "fora da categoria"}
                    </span>
                  </div>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FB] text-[#0E5D91]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V9m6 10V5m6 14v-7m4 7H2" />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-100 px-2 py-4">
                <div className="px-3 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Pontos</p>
                  <p className="mt-1 text-base font-black text-slate-900">{currentProviderScore.toFixed(0)}</p>
                </div>
                <div className="px-3 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Avaliação</p>
                  <p className="mt-1 text-base font-black text-slate-900">{Number(currentProvider.rating ?? 0).toFixed(1)}</p>
                </div>
                <div className="px-3 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Serviços</p>
                  <p className="mt-1 text-base font-black text-slate-900">{Number(currentProvider.completedJobs ?? 0)}</p>
                </div>
              </div>

              {currentProviderPosition === 1 ? (
                <div className="mx-4 mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-sm font-black text-amber-700">01</div>
                    <div>
                      <p className="text-xs font-extrabold text-amber-950">Você lidera o ranking</p>
                      <p className="mt-0.5 text-[10px] text-amber-800/80">Mantenha avaliações altas e serviços concluídos na plataforma.</p>
                    </div>
                  </div>
                </div>
              ) : currentProviderPosition !== null && nextProvider ? (
                <div className="mx-4 mb-4 rounded-2xl bg-slate-50 px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">Próxima posição</p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        Ultrapasse {nextProvider.name}
                      </p>
                    </div>
                    <div className="rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold text-[#12699F] shadow-sm">
                      +{pointsToNext} pts
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1B6EA8] to-[#35A3DE] transition-all duration-500"
                      style={{ width: `${progressToNext}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mx-4 mb-4 rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs font-bold text-slate-700">Seu perfil não participa deste filtro.</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                    Selecione “Todos” ou sua categoria para visualizar sua colocação.
                  </p>
                </div>
              )}
            </section>
          )}

          {/* TOP 3 */}
          <section>
            <div className="mb-3 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B6EA8]">Destaques</p>
                <h2 className="mt-0.5 text-xl font-black tracking-[-0.035em] text-slate-950">Top 3 do mês</h2>
              </div>
              <span className="text-[10px] font-semibold text-slate-400">{category}</span>
            </div>

            {topThree.length > 0 ? (
              <div className="grid grid-cols-3 items-end gap-2.5">
                {topThree.map((pro, index) => {
                  const position = index + 1;
                  const isCurrent = pro.id === currentProvider?.id;
                  const isFirst = position === 1;

                  return (
                    <button
                      key={pro.id}
                      type="button"
                      onClick={() => onPro(pro.id)}
                      className={`group relative overflow-hidden border bg-white text-left shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition active:scale-[0.98] ${
                        isFirst
                          ? "min-h-[212px] rounded-[28px] border-[#B9DDF2] pb-4 pt-5"
                          : "min-h-[194px] rounded-[24px] border-slate-200 pb-3 pt-4"
                      } ${isCurrent ? "ring-2 ring-[#1B6EA8]/20" : ""}`}
                    >
                      <div className={`absolute inset-x-0 top-0 h-1 ${
                        position === 1
                          ? "bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300"
                          : position === 2
                            ? "bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300"
                            : "bg-gradient-to-r from-orange-300 via-orange-500 to-orange-300"
                      }`} />

                      <div className="px-3 text-center">
                        <div className={`mx-auto flex items-center justify-center rounded-full font-black ${
                          position === 1
                            ? "h-8 w-8 bg-amber-50 text-xs text-amber-700"
                            : position === 2
                              ? "h-7 w-7 bg-slate-100 text-[10px] text-slate-600"
                              : "h-7 w-7 bg-orange-50 text-[10px] text-orange-700"
                        }`}>
                          {placementLabel(position)}
                        </div>

                        <div className="relative mx-auto mt-3 w-fit">
                          <img
                            src={pro.photo}
                            alt={`Foto de ${pro.name}`}
                            className={`${isFirst ? "h-16 w-16" : "h-14 w-14"} rounded-[20px] object-cover ring-4 ring-slate-50`}
                          />
                          {isCurrent && (
                            <span className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#1B6EA8] px-1 text-[7px] font-black text-white">
                              EU
                            </span>
                          )}
                        </div>

                        <p className="mt-3 truncate text-xs font-black text-slate-900">{pro.name}</p>
                        <p className="mt-0.5 truncate text-[9px] text-slate-500">{pro.category}</p>

                        <div className="mt-3 flex items-center justify-center gap-1.5">
                          <span className="text-[10px] font-extrabold text-amber-600">★ {Number(pro.rating ?? 0).toFixed(1)}</span>
                          <span className="text-[9px] text-slate-300">•</span>
                          <span className="text-[10px] font-extrabold text-[#12699F]">{score(pro).toFixed(0)} pts</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[28px] border border-dashed border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-extrabold text-slate-800">Nenhum profissional nesta categoria</p>
                <p className="mt-1 text-xs text-slate-500">Tente outro filtro para visualizar o ranking.</p>
              </div>
            )}
          </section>

          {/* RANKING COMPLETO */}
          <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B6EA8]">Classificação</p>
                <h2 className="mt-0.5 text-lg font-black tracking-[-0.025em] text-slate-950">Ranking completo</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-extrabold text-slate-500">
                Top {top20.length}
              </span>
            </div>

            {top20.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {top20.map((pro, index) => {
                  const position = index + 1;
                  const isCurrent = pro.id === currentProvider?.id;

                  return (
                    <button
                      key={pro.id}
                      type="button"
                      onClick={() => onPro(pro.id)}
                      className={`group flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50 active:bg-slate-100 ${
                        isCurrent ? "bg-[#F2F8FC]" : "bg-white"
                      }`}
                    >
                      <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                        position === 1
                          ? "bg-amber-50 text-amber-700"
                          : position === 2
                            ? "bg-slate-100 text-slate-600"
                            : position === 3
                              ? "bg-orange-50 text-orange-700"
                              : "bg-slate-50 text-slate-500"
                      }`}>
                        {position <= 3 ? placementLabel(position) : String(position).padStart(2, "0")}
                      </div>

                      <img
                        src={pro.photo}
                        alt={`Foto de ${pro.name}`}
                        className="h-11 w-11 flex-shrink-0 rounded-[15px] object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-extrabold text-slate-900">{pro.name}</p>
                          {isCurrent && (
                            <span className="flex-shrink-0 rounded-full bg-[#DDEFF9] px-2 py-0.5 text-[7px] font-black uppercase tracking-wide text-[#0D659A]">
                              Você
                            </span>
                          )}
                        </div>

                        <p className="mt-0.5 truncate text-[10px] text-slate-500">{pro.category}</p>

                        <div className="mt-1.5 flex items-center gap-2 text-[9px]">
                          <span className="font-extrabold text-amber-600">★ {Number(pro.rating ?? 0).toFixed(1)}</span>
                          <span className="text-slate-300">•</span>
                          <span className="font-semibold text-slate-500">{Number(pro.completedJobs ?? 0)} serviços</span>
                        </div>
                      </div>

                      <div className="flex-shrink-0 text-right">
                        <p className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Pontos</p>
                        <p className="mt-0.5 text-sm font-black text-[#12699F]">{score(pro).toFixed(0)}</p>
                      </div>

                      <svg viewBox="0 0 24 24" className="h-4 w-4 flex-shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm font-extrabold text-slate-800">Ranking vazio</p>
              </div>
            )}
          </section>

          {/* HALL DA FAMA */}
          <section className="relative overflow-hidden rounded-[28px] bg-[#0B1C31] p-5 text-white shadow-[0_14px_32px_rgba(7,20,38,0.14)]">
            <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-amber-300/10 blur-2xl" />
            <div className="relative flex items-start gap-4">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-amber-200/10 bg-amber-300/10 text-amber-200">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m5 8 3 3 4-6 4 6 3-3-1 10H6L5 8Z" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-200/80">Hall da Fama</p>
                <h2 className="mt-1 text-lg font-black">Os melhores de cada mês</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Quando o histórico mensal estiver ativo, os campeões ficarão registrados aqui.
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[9px] font-bold text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                  Histórico em preparação
                </div>
              </div>
            </div>
          </section>

          {/* COMO FUNCIONA */}
          <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B6EA8]">Transparência</p>
              <h2 className="mt-0.5 text-lg font-black tracking-[-0.025em] text-slate-950">Como a pontuação funciona</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">O ranking usa somente o desempenho registrado dentro do AurenService.</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-sm font-black text-amber-600">★</div>
                <p className="text-[10px] font-extrabold text-slate-800">Avaliações</p>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-500">Notas melhores elevam a pontuação.</p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF4FB] text-[11px] font-black text-[#12699F]">✓</div>
                <p className="text-[10px] font-extrabold text-slate-800">Serviços</p>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-500">Conclusões aumentam seu desempenho.</p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[10px] font-black text-violet-600">30d</div>
                <p className="text-[10px] font-extrabold text-slate-800">Ciclo mensal</p>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-500">A classificação reinicia a cada mês.</p>
              </div>
            </div>
          </section>

          <p className="px-5 text-center text-[9px] leading-relaxed text-slate-400">
            Serviços realizados fora da plataforma não são contabilizados no ranking.
          </p>
        </div>
      </div>
    </div>
  );
}


export default ProviderRankingScreen;
