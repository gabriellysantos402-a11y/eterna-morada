import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  CalendarPlus,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Music2,
  Settings,
  Ticket,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";

export type ItemMenu = { to: string; label: string; icon: ReactNode };

export const MENU_ADMIN: ItemMenu[] = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="size-5" /> },
  { to: "/calendario", label: "Calendário", icon: <CalendarDays className="size-5" /> },
  { to: "/eventos", label: "Eventos", icon: <Ticket className="size-5" /> },
  { to: "/solicitacoes", label: "Solicitações", icon: <ListChecks className="size-5" /> },
  { to: "/novo-evento", label: "Novo evento", icon: <CalendarPlus className="size-5" /> },
  { to: "/musicos", label: "Músicos", icon: <Music2 className="size-5" /> },
  { to: "/configuracoes", label: "Configurações", icon: <Settings className="size-5" /> },
];

export const MENU_MUSICO: ItemMenu[] = [
  { to: "/agenda", label: "Agenda", icon: <CalendarDays className="size-5" /> },
];


export function AppShell({
  titulo,
  descricao,
  menu,
  subtitulo,
  children,
  acao,
}: {
  titulo: string;
  descricao?: string;
  menu: ItemMenu[];
  subtitulo: string;
  children: ReactNode;
  acao?: ReactNode;
}) {
  const [aberto, setAberto] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function sair() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/entrar", replace: true });
  }

  const links = (aoClicar?: () => void) =>
    menu.map((item) => {
      const ativo = pathname === item.to;
      return (
        <Link
          key={item.to}
          to={item.to}
          onClick={aoClicar}
          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
            ativo
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          }`}
        >
          {item.icon}
          {item.label}
        </Link>
      );
    });

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-sidebar-border bg-sidebar p-5 lg:flex">
        <Link to="/" className="mb-6">
          <Marca tamanho="sm" subtitulo={subtitulo} />
        </Link>
        <div className="gold-divider mb-4" />
        <nav className="flex flex-1 flex-col gap-1">{links()}</nav>
        <Button variant="ghost" className="justify-start gap-3" onClick={sair}>
          <LogOut className="size-5" /> Sair
        </Button>
      </aside>

      {/* Topo mobile */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border bg-sidebar/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/">
          <Marca tamanho="sm" subtitulo={subtitulo} />
        </Link>
        <Button
          variant="outline"
          size="icon"
          aria-label="Abrir menu"
          onClick={() => setAberto(true)}
        >
          <Menu className="size-5" />
        </Button>
      </header>

      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-black/70"
            aria-label="Fechar menu"
            onClick={() => setAberto(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[85%] max-w-xs flex-col bg-sidebar p-5">
            <div className="mb-4 flex items-center justify-between">
              <Marca tamanho="sm" subtitulo={subtitulo} />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fechar menu"
                onClick={() => setAberto(false)}
              >
                <X className="size-5" />
              </Button>
            </div>
            <div className="gold-divider mb-4" />
            <nav className="flex flex-1 flex-col gap-1">{links(() => setAberto(false))}</nav>
            <Button variant="ghost" className="justify-start gap-3" onClick={sair}>
              <LogOut className="size-5" /> Sair
            </Button>
          </div>
        </div>
      )}

      <main className="lg:pl-72">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:py-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">{titulo}</h1>
              {descricao && (
                <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>
              )}
            </div>
            {acao}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
