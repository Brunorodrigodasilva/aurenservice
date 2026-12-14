
import { Plus, Trash2, Copy, Wand2, Eraser } from "lucide-react";

import {
  DIAS_SEMANA,
  DIAS_UTEIS,
  horarioVazio,
  horariosVazios,
  criarHorarioComercial,
  validarFaixa,
  possuiSobreposicao,
  type DiaSemana,
  type FaixaHorario,
  type HorariosAtendimento,
} from "./availability";

export {
  DIAS_SEMANA,
  DIAS_UTEIS,
  horarioVazio,
  validarFaixa,
  possuiSobreposicao,
  limparHorarios,
  validarHorarios,
} from "./availability";

export type {
  DiaSemana,
  FaixaHorario,
  HorariosAtendimento,
} from "./availability";

type EditProfileAvailabilityProps = {
  value: HorariosAtendimento;
  onChange: (value: HorariosAtendimento) => void;
};

function EditProfileAvailability({
  value,
  onChange,
}: EditProfileAvailabilityProps) {
  const atualizarDia = (
    dia: DiaSemana,
    faixas: FaixaHorario[]
  ) => {
    onChange({
      ...value,
      [dia]: faixas,
    });
  };

  const alternarDia = (dia: DiaSemana) => {
    const ativo = (value[dia]?.length ?? 0) > 0;

    atualizarDia(
      dia,
      ativo ? [] : [horarioVazio()]
    );
  };

  const adicionarFaixa = (dia: DiaSemana) => {
    atualizarDia(dia, [
      ...(value[dia] ?? []),
      horarioVazio(),
    ]);
  };

  const removerFaixa = (
    dia: DiaSemana,
    indice: number
  ) => {
    const faixas = [...(value[dia] ?? [])];

    faixas.splice(indice, 1);

    atualizarDia(dia, faixas);
  };

  const alterarFaixa = (
    dia: DiaSemana,
    indice: number,
    campo: keyof FaixaHorario,
    horario: string
  ) => {
    const faixas = [...(value[dia] ?? [])];

    faixas[indice] = {
      ...faixas[indice],
      [campo]: horario,
    };

    atualizarDia(dia, faixas);
  };

  // Segunda a sexta: 08h às 12h e 13h às 18h.
  const preencherDiasUteis = () => {
    const novosHorarios = { ...value };

    DIAS_UTEIS.forEach((dia) => {
      novosHorarios[dia] = criarHorarioComercial();
    });

    onChange(novosHorarios);
  };

  // Aplica o horário comercial em todos os dias.
  const preencherTodosDias = () => {
    const novosHorarios = horariosVazios();

    DIAS_SEMANA.forEach((dia) => {
      novosHorarios[dia] = criarHorarioComercial();
    });

    onChange(novosHorarios);
  };

  // Copia os horários de segunda-feira para toda a semana.
  const copiarSegundaParaSemana = () => {
    const origem = value["Segunda"] ?? [];

    const novosHorarios = { ...value };

    DIAS_SEMANA.forEach((dia) => {
      novosHorarios[dia] = origem.map((faixa) => ({
        ...faixa,
      }));
    });

    onChange(novosHorarios);
  };

  const limparTudo = () => {
    onChange(horariosVazios());
  };

  return (
    <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-extrabold text-slate-900">
          Disponibilidade
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Escolha os dias e horários em que você atende.
        </p>
      </div>

      {/* PREENCHIMENTO AUTOMÁTICO */}
      <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Wand2 size={18} className="text-blue-600" />

          <h3 className="text-sm font-extrabold text-slate-800">
            Preenchimento automático
          </h3>
        </div>

        <p className="mb-4 text-xs text-slate-600">
          Escolha um modelo para preencher seus horários rapidamente.
          Você poderá editar tudo depois.
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={preencherDiasUteis}
            className="rounded-xl bg-white px-3 py-3 text-left text-xs font-bold text-blue-700 border border-blue-200 hover:bg-blue-100"
          >
            <span className="block">
              Segunda a sexta
            </span>

            <span className="mt-1 block font-normal text-slate-500">
              08h–12h e 13h–18h
            </span>
          </button>

          <button
            type="button"
            onClick={preencherTodosDias}
            className="rounded-xl bg-white px-3 py-3 text-left text-xs font-bold text-blue-700 border border-blue-200 hover:bg-blue-100"
          >
            <span className="block">
              Todos os dias
            </span>

            <span className="mt-1 block font-normal text-slate-500">
              08h–12h e 13h–18h
            </span>
          </button>

          <button
            type="button"
            onClick={copiarSegundaParaSemana}
            className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-100"
          >
            <Copy size={15} />
            Copiar segunda para semana
          </button>

          <button
            type="button"
            onClick={limparTudo}
            className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-red-600 border border-red-100 hover:bg-red-50"
          >
            <Eraser size={15} />
            Limpar horários
          </button>
        </div>
      </div>

      {/* DIAS DA SEMANA */}
      <div className="space-y-4">
        {DIAS_SEMANA.map((dia) => {
          const faixas = value[dia] ?? [];
          const ativo = faixas.length > 0;
          const sobreposicao = possuiSobreposicao(faixas);

          const possuiIncompleto = faixas.some(
            (faixa) =>
              !faixa.inicio ||
              !faixa.fim
          );

          const possuiInvalido = faixas.some(
            (faixa) =>
              faixa.inicio &&
              faixa.fim &&
              !validarFaixa(faixa)
          );

          return (
            <div
              key={dia}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-slate-800">
                  {dia}
                </span>

                <button
                  type="button"
                  onClick={() => alternarDia(dia)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    ativo
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {ativo ? "Atendimento ativo" : "Indisponível"}
                </button>
              </div>

              {ativo && (
                <div className="mt-4 space-y-3">
                  {faixas.map((faixa, indice) => {
                    const preenchido =
                      Boolean(faixa.inicio && faixa.fim);

                    const horarioInvalido =
                      preenchido && !validarFaixa(faixa);

                    return (
                      <div
                        key={indice}
                        className="rounded-xl bg-slate-50 p-3"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600">
                            Período {indice + 1}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              removerFaixa(dia, indice)
                            }
                            aria-label="Remover horário"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-500">
                              Início
                            </label>

                            <input
                              type="time"
                              value={faixa.inicio}
                              onChange={(e) =>
                                alterarFaixa(
                                  dia,
                                  indice,
                                  "inicio",
                                  e.target.value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm outline-none focus:border-blue-500"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-500">
                              Fim
                            </label>

                            <input
                              type="time"
                              value={faixa.fim}
                              onChange={(e) =>
                                alterarFaixa(
                                  dia,
                                  indice,
                                  "fim",
                                  e.target.value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        {horarioInvalido && (
                          <p className="mt-2 text-xs text-red-600">
                            O horário final deve ser posterior ao inicial.
                          </p>
                        )}

                        {!preenchido && (
                          <p className="mt-2 text-xs text-amber-600">
                            Preencha o início e o fim deste período.
                          </p>
                        )}
                      </div>
                    );
                  })}

                  {sobreposicao && (
                    <p className="text-xs text-red-600">
                      Existem horários sobrepostos neste dia.
                    </p>
                  )}

                  {possuiInvalido && (
                    <p className="text-xs text-red-600">
                      Corrija os horários inválidos.
                    </p>
                  )}

                  {possuiIncompleto && (
                    <p className="text-xs text-amber-600">
                      Existem períodos que ainda não foram preenchidos.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => adicionarFaixa(dia)}
                    className="flex items-center gap-2 text-sm font-bold text-blue-600"
                  >
                    <Plus size={17} />
                    Adicionar período
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default EditProfileAvailability;

