import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { EventoDetalhes } from "@/components/EventoDetalhes";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEventos } from "@/lib/queries";
import { dataExtenso, faixaHorario, localResumo, nomeMes } from "@/lib/eventos";

export const Route = createFileRoute("/_authenticated/eventos")({
  head: () => ({
    meta: [
      { title: "Eventos — Eterna Morada" },
      { name: "description", content: "Lista completa de eventos com busca e filtros." },
      { property: "og:title", content: "Eventos — Eterna Morada" },
      { property: "og:description", content: "Lista completa de eventos com busca e filtros." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaEventos />
    </SomenteAdmin>
  ),
});

function PaginaEventos() {
  const { data: eventos = [], isLoading } = useEventos();
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("todos");
  const [mes, setMes] = useState("todos");
  const [selecionado, setSelecionado] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return eventos.filter((e) => {
      if (status !== "todos" && e.status !== status) return false;
      if (mes !== "todos" && e.data.slice(5, 7) !== mes) return false;
      if (!termo) return true;
      return [e.nome, e.igreja, e.cidade, e.bairro, e.contratante, e.tipo]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(termo));
    });
  }, [eventos, busca, status, mes]);

  return (
    <AppShell
      titulo="Eventos"
      descricao={`${filtrados.length} evento(s) encontrado(s)`}
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-11 pl-9"
            placeholder="Pesquisar evento, cidade, contratante..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas situações</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="confirmado">Confirmado</SelectItem>
            <SelectItem value="cancelado">Cancelado</SelectItem>
            <SelectItem value="recusado">Recusado</SelectItem>
          </SelectContent>
        </Select>
        <Select value={mes} onValueChange={setMes}>
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os meses</SelectItem>
            {Array.from({ length: 12 }, (_, i) => (
              <SelectItem key={i} value={`${i + 1}`.padStart(2, "0")}>
                {nomeMes(i)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">Carregando eventos...</p>}

      {/* Cards no celular */}
      <div className="mt-6 grid gap-3 lg:hidden">
        {filtrados.map((e) => (
          <button
            key={e.id}
            onClick={() => setSelecionado(e.id)}
            className="surface-panel p-4 text-left"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{e.nome}</p>
              <StatusBadge status={e.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{dataExtenso(e.data)}</p>
            <p className="text-sm text-muted-foreground">
              ⏰ {faixaHorario(e.hora_inicio, e.hora_fim)}
            </p>
            {localResumo(e) && (
              <p className="text-sm text-muted-foreground">📍 {localResumo(e)}</p>
            )}
          </button>
        ))}
      </div>

      {/* Tabela no desktop */}
      <div className="surface-panel mt-6 hidden overflow-hidden lg:block">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Evento</th>
              <th className="px-4 py-3">Local</th>
              <th className="px-4 py-3">Contratante</th>
              <th className="px-4 py-3">Situação</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((e) => (
              <tr
                key={e.id}
                onClick={() => setSelecionado(e.id)}
                className="cursor-pointer border-t border-border transition-colors hover:bg-secondary/40"
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  {e.data.split("-").reverse().join("/")}
                  <span className="block text-xs text-muted-foreground">
                    {faixaHorario(e.hora_inicio, e.hora_fim)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {e.nome}
                  <span className="block text-xs text-muted-foreground">{e.igreja ?? "—"}</span>
                </td>
                <td className="px-4 py-3">{localResumo(e) || "—"}</td>
                <td className="px-4 py-3">{e.contratante ?? "—"}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={e.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtrados.length === 0 && !isLoading && (
          <p className="p-6 text-sm text-muted-foreground">Nenhum evento encontrado.</p>
        )}
      </div>

      <EventoDetalhes
        evento={eventos.find((e) => e.id === selecionado) ?? null}
        eventos={eventos}
        aoFechar={() => setSelecionado(null)}
      />
    </AppShell>
  );
}
