import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { AppShell, MENU_MUSICO } from "@/components/AppShell";
import { SomenteAutenticado } from "@/components/Guardas";
import { CalendarioMes } from "@/components/CalendarioMes";
import { useAgendaMusicos } from "@/lib/queries";
import { dataExtenso, faixaHorario, localResumo, toISODate } from "@/lib/eventos";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda dos Músicos — Eterna Morada" },
      {
        name: "description",
        content: "Agenda dos compromissos confirmados do Ministério Eterna Morada.",
      },
      { property: "og:title", content: "Agenda dos Músicos — Eterna Morada" },
      { property: "og:description", content: "Compromissos confirmados do ministério." },
    ],
  }),
  component: () => (
    <SomenteAutenticado>
      <PaginaAgenda />
    </SomenteAutenticado>
  ),
});

function PaginaAgenda() {
  const { data: agenda = [], isLoading } = useAgendaMusicos();
  const hoje = toISODate(new Date());
  const proximos = agenda.filter((e) => e.data >= hoje);

  return (
    <AppShell
      titulo="Agenda de compromissos"
      descricao="Somente eventos confirmados do ministério"
      menu={MENU_MUSICO}
      subtitulo="ÁREA DOS MÚSICOS"
    >
      <CalendarioMes itens={agenda} />

      <section className="mt-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <CalendarDays className="size-5 text-gold" /> Próximos compromissos
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {isLoading && <p className="text-sm text-muted-foreground">Carregando agenda...</p>}
          {!isLoading && proximos.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhum compromisso confirmado no momento.
            </p>
          )}
          {proximos.map((e) => (
            <article key={e.id} className="surface-panel p-4">
              <p className="font-medium">{e.nome}</p>
              {e.igreja && <p className="text-sm text-muted-foreground">{e.igreja}</p>}
              <p className="mt-1 text-sm text-muted-foreground">{dataExtenso(e.data)}</p>
              <p className="text-sm text-muted-foreground">
                ⏰ {faixaHorario(e.hora_inicio, e.hora_fim)}
              </p>
              {localResumo(e) && (
                <p className="text-sm text-muted-foreground">📍 {localResumo(e)}</p>
              )}
              {e.observacoes && (
                <p className="mt-2 rounded-lg bg-secondary/50 p-2 text-sm">{e.observacoes}</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
