import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DIAS_SEMANA,
  STATUS_META,
  matrizMes,
  nomeMes,
  toISODate,
  dataExtenso,
  faixaHorario,
  localResumo,
  type EventoStatus,
} from "@/lib/eventos";

export type ItemCalendario = {
  id: string;
  nome: string;
  data: string;
  hora_inicio: string;
  hora_fim: string | null;
  cidade?: string | null;
  bairro?: string | null;
  estado?: string | null;
  status?: EventoStatus;
};

export function CalendarioMes({
  itens,
  aoAbrir,
}: {
  itens: ItemCalendario[];
  aoAbrir?: (id: string) => void;
}) {
  const hoje = new Date();
  const [ref, setRef] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [selecionado, setSelecionado] = useState<string>(toISODate(hoje));

  const porDia = useMemo(() => {
    const mapa = new Map<string, ItemCalendario[]>();
    for (const item of itens) {
      const lista = mapa.get(item.data) ?? [];
      lista.push(item);
      mapa.set(item.data, lista);
    }
    return mapa;
  }, [itens]);

  const dias = matrizMes(ref.getFullYear(), ref.getMonth());
  const doDia = porDia.get(selecionado) ?? [];

  function mover(delta: number) {
    setRef(new Date(ref.getFullYear(), ref.getMonth() + delta, 1));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="surface-panel p-3 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Button variant="outline" size="icon" aria-label="Mês anterior" onClick={() => mover(-1)}>
            <ChevronLeft className="size-5" />
          </Button>
          <p className="font-display text-lg font-semibold sm:text-xl">
            {nomeMes(ref.getMonth())} <span className="text-gold">{ref.getFullYear()}</span>
          </p>
          <Button variant="outline" size="icon" aria-label="Próximo mês" onClick={() => mover(1)}>
            <ChevronRight className="size-5" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] uppercase tracking-wide text-muted-foreground">
          {DIAS_SEMANA.map((d) => (
            <span key={d} className="py-1">
              {d}
            </span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {dias.map((dia) => {
            const iso = toISODate(dia);
            const eventosDia = porDia.get(iso) ?? [];
            const foraDoMes = dia.getMonth() !== ref.getMonth();
            const ehHoje = iso === toISODate(hoje);
            const ativo = iso === selecionado;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelecionado(iso)}
                className={`flex min-h-14 flex-col items-center gap-1 rounded-lg border p-1.5 text-sm transition-colors sm:min-h-20 ${
                  ativo
                    ? "border-gold bg-accent text-accent-foreground"
                    : "border-border/60 hover:bg-secondary"
                } ${foraDoMes ? "opacity-35" : ""}`}
              >
                <span className={ehHoje ? "font-bold text-gold" : ""}>{dia.getDate()}</span>
                <span className="flex flex-wrap justify-center gap-0.5">
                  {eventosDia.slice(0, 3).map((e) => (
                    <span
                      key={e.id}
                      className={`size-1.5 rounded-full ${
                        e.status ? STATUS_META[e.status].dot : "bg-gold"
                      }`}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="surface-panel p-4 sm:p-5">
        <p className="text-xs uppercase tracking-widest text-gold">Eventos do dia</p>
        <p className="mt-1 text-sm text-muted-foreground">{dataExtenso(selecionado)}</p>
        <div className="mt-4 space-y-3">
          {doDia.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum evento nesta data.</p>
          )}
          {doDia.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => aoAbrir?.(e.id)}
              className="w-full rounded-xl border border-border bg-secondary/50 p-4 text-left transition-colors hover:border-gold/50"
            >
              <p className="font-medium">{e.nome}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                ⏰ {faixaHorario(e.hora_inicio, e.hora_fim)}
              </p>
              {localResumo(e) && (
                <p className="text-sm text-muted-foreground">📍 {localResumo(e)}</p>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
