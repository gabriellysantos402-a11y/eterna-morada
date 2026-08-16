import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck2, CalendarClock, Clock, XCircle } from "lucide-react";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { StatusBadge } from "@/components/StatusBadge";
import { useEventos } from "@/lib/queries";
import { dataExtenso, faixaHorario, localResumo, toISODate } from "@/lib/eventos";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Painel Administrativo — Eterna Morada" },
      {
        name: "description",
        content: "Visão geral dos eventos, solicitações pendentes e próximos compromissos.",
      },
      { property: "og:title", content: "Painel Administrativo — Eterna Morada" },
      { property: "og:description", content: "Gestão completa da agenda do ministério." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <Dashboard />
    </SomenteAdmin>
  ),
});

function Dashboard() {
  const { data: eventos = [], isLoading } = useEventos();
  const hoje = toISODate(new Date());

  const confirmados = eventos.filter((e) => e.status === "confirmado");
  const pendentes = eventos.filter((e) => e.status === "pendente");
  const cancelados = eventos.filter((e) => e.status === "cancelado");
  const proximos = confirmados.filter((e) => e.data >= hoje).slice(0, 6);

  return (
    <AppShell
      titulo="Painel Administrativo"
      descricao="Ministério Eterna Morada — gestão da agenda oficial"
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
      acao={
        <Button asChild>
          <Link to="/novo-evento">Novo evento</Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Cartao
          icone={<CalendarCheck2 className="size-5" />}
          rotulo="Eventos confirmados"
          valor={confirmados.length}
        />
        <Cartao
          icone={<Clock className="size-5" />}
          rotulo="Solicitações pendentes"
          valor={pendentes.length}
        />
        <Cartao
          icone={<CalendarClock className="size-5" />}
          rotulo="Próximos eventos"
          valor={confirmados.filter((e) => e.data >= hoje).length}
        />
        <Cartao
          icone={<XCircle className="size-5" />}
          rotulo="Eventos cancelados"
          valor={cancelados.length}
        />
      </div>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold">Próximos eventos</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {isLoading && <p className="text-sm text-muted-foreground">Carregando...</p>}
          {!isLoading && proximos.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum evento confirmado à frente.</p>
          )}
          {proximos.map((e) => (
            <article key={e.id} className="surface-panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{e.nome}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{dataExtenso(e.data)}</p>
                  <p className="text-sm text-muted-foreground">
                    ⏰ {faixaHorario(e.hora_inicio, e.hora_fim)}
                  </p>
                  {localResumo(e) && (
                    <p className="text-sm text-muted-foreground">📍 {localResumo(e)}</p>
                  )}
                </div>
                <StatusBadge status={e.status} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {pendentes.length > 0 && (
        <section className="mt-8">
          <div className="surface-panel flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm">
              <strong className="text-warning">{pendentes.length}</strong> solicitação(ões)
              aguardando análise.
            </p>
            <Button asChild variant="outline">
              <Link to="/solicitacoes">Ver solicitações</Link>
            </Button>
          </div>
        </section>
      )}
    </AppShell>
  );
}

function Cartao({
  icone,
  rotulo,
  valor,
}: {
  icone: React.ReactNode;
  rotulo: string;
  valor: number;
}) {
  return (
    <div className="surface-panel p-4">
      <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-gold">
        {icone}
      </span>
      <p className="mt-3 font-display text-3xl font-semibold">{valor}</p>
      <p className="text-xs text-muted-foreground sm:text-sm">{rotulo}</p>
    </div>
  );
}
