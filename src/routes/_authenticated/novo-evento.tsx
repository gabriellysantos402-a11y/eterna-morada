import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { EventoForm } from "@/components/EventoForm";
import { useEventos } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/novo-evento")({
  head: () => ({
    meta: [
      { title: "Novo evento — Eterna Morada" },
      { name: "description", content: "Cadastro manual de eventos na agenda do ministério." },
      { property: "og:title", content: "Novo evento — Eterna Morada" },
      { property: "og:description", content: "Cadastro manual de eventos na agenda." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaNovoEvento />
    </SomenteAdmin>
  ),
});

function PaginaNovoEvento() {
  const { data: eventos = [] } = useEventos();
  const navigate = useNavigate();

  return (
    <AppShell
      titulo="Novo evento"
      descricao="Cadastre um compromisso diretamente na agenda"
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <div className="surface-panel p-4 sm:p-6">
        <EventoForm
          eventos={eventos}
          aoSalvar={() => void navigate({ to: "/eventos" })}
          aoCancelar={() => void navigate({ to: "/dashboard" })}
        />
      </div>
    </AppShell>
  );
}
