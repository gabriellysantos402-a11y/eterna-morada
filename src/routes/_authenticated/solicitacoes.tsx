import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { EventoDetalhes } from "@/components/EventoDetalhes";
import { useEventos } from "@/lib/queries";
import { dataExtenso, faixaHorario, localResumo } from "@/lib/eventos";

export const Route = createFileRoute("/_authenticated/solicitacoes")({
  head: () => ({
    meta: [
      { title: "Solicitações — Eterna Morada" },
      { name: "description", content: "Solicitações públicas aguardando análise do ministério." },
      { property: "og:title", content: "Solicitações — Eterna Morada" },
      { property: "og:description", content: "Solicitações públicas aguardando análise." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaSolicitacoes />
    </SomenteAdmin>
  ),
});

function PaginaSolicitacoes() {
  const { data: eventos = [] } = useEventos();
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const pendentes = eventos.filter((e) => e.status === "pendente");

  return (
    <AppShell
      titulo="Solicitações"
      descricao={`${pendentes.length} pedido(s) aguardando análise`}
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {pendentes.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma solicitação pendente no momento.</p>
        )}
        {pendentes.map((e) => (
          <button
            key={e.id}
            onClick={() => setSelecionado(e.id)}
            className="surface-panel p-4 text-left"
          >
            <p className="font-medium">{e.nome}</p>
            <p className="mt-1 text-sm text-muted-foreground">{dataExtenso(e.data)}</p>
            <p className="text-sm text-muted-foreground">
              ⏰ {faixaHorario(e.hora_inicio, e.hora_fim)}
            </p>
            {localResumo(e) && <p className="text-sm text-muted-foreground">📍 {localResumo(e)}</p>}
            <p className="mt-2 text-sm text-muted-foreground">
              Contato: {e.contratante ?? "—"} · {e.whatsapp ?? "—"}
            </p>
          </button>
        ))}
      </div>

      <EventoDetalhes
        evento={eventos.find((e) => e.id === selecionado) ?? null}
        eventos={eventos}
        aoFechar={() => setSelecionado(null)}
      />
    </AppShell>
  );
}
