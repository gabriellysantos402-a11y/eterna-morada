export type EventoStatus = "pendente" | "confirmado" | "cancelado" | "recusado";

export type Evento = {
  id: string;
  nome: string;
  igreja: string | null;
  data: string;
  hora_inicio: string;
  hora_fim: string | null;
  endereco: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  contratante: string | null;
  whatsapp: string | null;
  email: string | null;
  tipo: string | null;
  observacoes: string | null;
  status: EventoStatus;
  origem: string;
  created_at: string;
  updated_at: string;
};

export type EventoAgenda = {
  id: string;
  nome: string;
  data: string;
  hora_inicio: string;
  hora_fim: string | null;
  igreja: string | null;
  tipo: string | null;
  endereco: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  observacoes: string | null;
};

export const STATUS_META: Record<
  EventoStatus,
  { label: string; dot: string; chip: string }
> = {
  pendente: {
    label: "Pendente",
    dot: "bg-warning",
    chip: "bg-warning/15 text-warning border-warning/30",
  },
  confirmado: {
    label: "Confirmado",
    dot: "bg-success",
    chip: "bg-success/15 text-success border-success/30",
  },
  cancelado: {
    label: "Cancelado",
    dot: "bg-danger",
    chip: "bg-danger/15 text-danger border-danger/30",
  },
  recusado: {
    label: "Recusado",
    dot: "bg-neutral-status",
    chip: "bg-neutral-status/15 text-muted-foreground border-border",
  },
};

export const TIPOS_EVENTO = [
  "Culto",
  "Congresso",
  "Aniversário de igreja",
  "Evento social",
  "Casamento",
  "Louvor / Adoração",
  "Show / Apresentação",
  "Outro",
];

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const MESES_CURTOS = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
];

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Converte "2026-08-15" em Date local (sem deslocamento de fuso). */
export function parseData(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function toISODate(date: Date): string {
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function nomeMes(index: number): string {
  return MESES[index] ?? "";
}

export function diaCurto(iso: string): { dia: string; mes: string; ano: string } {
  const d = parseData(iso);
  return {
    dia: `${d.getDate()}`.padStart(2, "0"),
    mes: MESES_CURTOS[d.getMonth()] ?? "",
    ano: `${d.getFullYear()}`,
  };
}

export function dataExtenso(iso: string): string {
  const d = parseData(iso);
  return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${nomeMes(d.getMonth())} de ${d.getFullYear()}`;
}

export function hora(valor: string | null | undefined): string {
  if (!valor) return "";
  return valor.slice(0, 5);
}

export function faixaHorario(inicio: string, fim: string | null): string {
  return fim ? `${hora(inicio)} às ${hora(fim)}` : hora(inicio);
}

export function localResumo(e: {
  bairro?: string | null;
  cidade?: string | null;
  estado?: string | null;
}): string {
  return [e.bairro, e.cidade, e.estado].filter(Boolean).join(" · ");
}

function minutos(valor: string | null | undefined, padrao: number): number {
  if (!valor) return padrao;
  const [h, m] = valor.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Eventos ativos (pendente/confirmado) no mesmo dia com horários sobrepostos. */
export function detectarConflitos<T extends Evento>(
  alvo: { id?: string | undefined; data: string; hora_inicio: string; hora_fim: string | null },
  eventos: T[],
): T[] {
  const inicio = minutos(alvo.hora_inicio, 0);
  const fim = minutos(alvo.hora_fim, inicio + 120);
  return eventos.filter((e) => {
    if (alvo.id && e.id === alvo.id) return false;
    if (e.data !== alvo.data) return false;
    if (e.status !== "confirmado" && e.status !== "pendente") return false;
    const ei = minutos(e.hora_inicio, 0);
    const ef = minutos(e.hora_fim, ei + 120);
    return inicio < ef && ei < fim;
  });
}

export function matrizMes(ano: number, mes: number): Date[] {
  const primeiro = new Date(ano, mes, 1);
  const inicio = new Date(primeiro);
  inicio.setDate(1 - primeiro.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return d;
  });
}
