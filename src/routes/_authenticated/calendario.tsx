import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { CalendarioMes } from "@/components/CalendarioMes";
import { EventoDetalhes } from "@/components/EventoDetalhes";
import { useEventos } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/calendario")({
  head: () => ({
    meta: [
      { title: "Calendário — Eterna Morada" },
      { name: "description", content: "Calendário mensal de eventos do ministério." },
      { property: "og:title", content: "Calendário — Eterna Morada" },
      { property: "og:description", content: "Calendário mensal de eventos do ministério." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaCalendario />
    </SomenteAdmin>
  ),
});

function PaginaCalendario() {
  const { data: eventos = [] } = useEventos();
  const [selecionado, setSelecionado] = useState<string | null>(null);

  return (
    <AppShell
      titulo="Calendário"
      descricao="Toque em um dia para ver os eventos"
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <CalendarioMes itens={eventos} aoAbrir={setSelecionado} />
      <EventoDetalhes
        evento={eventos.find((e) => e.id === selecionado) ?? null}
        eventos={eventos}
        aoFechar={() => setSelecionado(null)}
      />
    </AppShell>
  );
}
