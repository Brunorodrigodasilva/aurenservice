export const DIAS_SEMANA = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;

export type DiaSemana = (typeof DIAS_SEMANA)[number];

export type FaixaHorario = {
  inicio: string;
  fim: string;
};

export type HorariosAtendimento = Partial<Record<DiaSemana, FaixaHorario[]>>;

/** Ids sem acento, próprios para enviar ao backend. */
export const DIA_ID: Record<DiaSemana, string> = {
  Segunda: "seg",
  Terça: "ter",
  Quarta: "qua",
  Quinta: "qui",
  Sexta: "sex",
  Sábado: "sab",
  Domingo: "dom",
};

export const DIAS_UTEIS: DiaSemana[] = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
];

export const horarioVazio = (): FaixaHorario => ({ inicio: "", fim: "" });

export function validarFaixa(faixa: FaixaHorario): string | null {
  if (!faixa.inicio && !faixa.fim) return null;

  if (!faixa.inicio || !faixa.fim) {
    return "Preencha o início e o fim.";
  }

  if (faixa.fim <= faixa.inicio) {
    return "O horário final deve ser maior que o inicial.";
  }

  return null;
}

/** Só compara faixas completas e válidas, para não duplicar mensagens de erro. */
export function possuiSobreposicao(faixas: FaixaHorario[]): boolean {
  const validas = faixas
    .filter((faixa) => validarFaixa(faixa) === null && faixa.inicio && faixa.fim)
    .slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  for (let i = 1; i < validas.length; i += 1) {
    if (validas[i].inicio < validas[i - 1].fim) return true;
  }

  return false;
}

/** Remove faixas totalmente vazias e dias que ficaram sem nenhuma faixa. */
export function limparHorarios(value: HorariosAtendimento): HorariosAtendimento {
  const resultado: HorariosAtendimento = {};

  for (const dia of DIAS_SEMANA) {
    const faixas = (value[dia] ?? []).filter(
      (faixa) => faixa.inicio || faixa.fim
    );

    if (faixas.length > 0) resultado[dia] = faixas;
  }

  return resultado;
}

/**
 * Valida os horários inteiros. Retorna a primeira mensagem de erro
 * ou null quando está tudo certo. Use antes de salvar.
 */
export function validarHorarios(value: HorariosAtendimento): string | null {
  const dias = DIAS_SEMANA.filter((dia) => (value[dia]?.length ?? 0) > 0);

  if (dias.length === 0) {
    return "Selecione pelo menos um dia de atendimento.";
  }

  for (const dia of dias) {
    const faixas = value[dia] ?? [];

    for (const faixa of faixas) {
      if (!faixa.inicio || !faixa.fim) {
        return `Preencha o início e o fim de todos os horários de ${dia}.`;
      }

      const erro = validarFaixa(faixa);
      if (erro) return `Em ${dia}: ${erro}`;
    }

    if (possuiSobreposicao(faixas)) {
      return `Existem horários sobrepostos em ${dia}.`;
    }
  }

  return null;
}
