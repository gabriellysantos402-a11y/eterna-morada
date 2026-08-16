import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck2, Facebook, Instagram, Youtube } from "lucide-react";
import bandaImg from "@/assets/banda-mem.jpg.asset.json";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ministério Eterna Morada — Agenda e Eventos" },
      {
        name: "description",
        content:
          "Agenda oficial do Ministério Eterna Morada. Solicite a presença do ministério no seu evento e acompanhe os compromissos confirmados.",
      },
      { property: "og:title", content: "Ministério Eterna Morada — Agenda e Eventos" },
      {
        property: "og:description",
        content: "Solicite a presença do ministério e acompanhe a agenda oficial de eventos.",
      },
    ],
  }),
  component: Inicio,
});

const REDES = [
  {
    nome: "Instagram",
    handle: "@grupoeternamorada",
    href: "https://instagram.com/grupoeternamorada",
    icone: <Instagram className="size-5" />,
  },
  {
    nome: "Facebook",
    handle: "Eterna Morada Pagode Gospel",
    href: "https://www.facebook.com/eternamorada/?locale=pt_BR",
    icone: <Facebook className="size-5" />,
  },
  {
    nome: "YouTube",
    handle: "Eterna Morada Pagode Gospel",
    href: "https://www.youtube.com/@eternamorada-pagodegospel3287",
    icone: <Youtube className="size-5" />,
  },
];

function Inicio() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
        <Marca tamanho="sm" />
        <Button asChild variant="outline">
          <Link to="/entrar">Área restrita</Link>
        </Button>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <img
            src={bandaImg.url}
            alt="Integrantes do Ministério Eterna Morada reunidos antes de uma apresentação"
            className="absolute inset-0 size-full object-cover opacity-35"
          />
          <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">
              MINISTÉRIO ETERNA MORADA
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-semibold sm:text-6xl">
              Agenda e calendário oficial de eventos
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Organização profissional dos compromissos do ministério: solicitações, confirmações e
              agenda dos músicos em um só lugar.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12">
                <Link to="/solicitar">SOLICITAR EVENTO</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12">
                <Link to="/entrar">ACESSAR AGENDA</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:grid-cols-2">
          <article className="surface-panel p-5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-gold">
              <CalendarCheck2 className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold">Agenda sempre atualizada</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Os músicos visualizam apenas os compromissos confirmados, com data, horário e local.
            </p>
          </article>

          <article className="surface-panel p-5">
            <h2 className="font-display text-lg font-semibold">Siga o ministério</h2>
            <div className="mt-4 flex flex-col gap-3">
              {REDES.map((rede) => (
                <Button
                  key={rede.nome}
                  asChild
                  variant="outline"
                  className="h-12 justify-start gap-3"
                >
                  <a href={rede.href} target="_blank" rel="noreferrer">
                    <span className="text-gold">{rede.icone}</span>
                    <span className="flex flex-col items-start leading-tight">
                      <span className="text-sm font-medium">{rede.nome}</span>
                      <span className="text-xs text-muted-foreground">{rede.handle}</span>
                    </span>
                  </a>
                </Button>
              ))}
            </div>
          </article>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Ministério Eterna Morada — Louvor e adoração.
        </div>
      </footer>
    </div>
  );
}
