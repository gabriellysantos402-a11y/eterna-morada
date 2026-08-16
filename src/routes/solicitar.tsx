import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { enviarSolicitacao } from "@/lib/publico.functions";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/solicitar")({
  head: () => ({
    meta: [
      { title: "Solicitar evento — Ministério Eterna Morada" },
      {
        name: "description",
        content:
          "Preencha o formulário para solicitar a presença do Ministério Eterna Morada no seu evento.",
      },
      { property: "og:title", content: "Solicitar evento — Ministério Eterna Morada" },
      {
        property: "og:description",
        content: "Formulário público de solicitação de eventos do ministério.",
      },
    ],
  }),
  component: PaginaSolicitar,
});

const VAZIO = {
  nome: "",
  igreja: "",
  data: "",
  hora_inicio: "",
  hora_fim: "",
  endereco: "",
  bairro: "",
  cidade: "",
  estado: "",
  contratante: "",
  whatsapp: "",
  email: "",
  tipo: "",
  observacoes: "",
};

function PaginaSolicitar() {
  const enviar = useServerFn(enviarSolicitacao);
  const [form, setForm] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [ok, setOk] = useState(false);

  function campo(nome: keyof typeof VAZIO) {
    return {
      value: form[nome],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [nome]: e.target.value })),
    };
  }

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      const limpo = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v.trim() === "" ? undefined : v.trim()]),
      ) as Record<string, string | undefined>;
      await enviar({ data: limpo as never });
      setOk(true);
      setForm(VAZIO);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível enviar a solicitação.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-5">
        <Link to="/">
          <Marca tamanho="sm" />
        </Link>
        <Button asChild variant="ghost">
          <Link to="/">Início</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16">
        {ok ? (
          <div className="surface-panel p-8 text-center">
            <CheckCircle2 className="mx-auto size-12 text-gold" />
            <h1 className="mt-4 font-display text-2xl font-semibold">Solicitação enviada!</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Recebemos seu pedido. A administração do ministério entrará em contato para confirmar
              a disponibilidade da data.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={() => setOk(false)} variant="outline">
                Enviar outra solicitação
              </Button>
              <Button asChild>
                <Link to="/">Voltar ao início</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">Solicitar evento</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Preencha os dados abaixo. Campos marcados com * são obrigatórios.
            </p>

            <form onSubmit={submeter} className="mt-8 space-y-8">
              <fieldset className="surface-panel space-y-4 p-4 sm:p-6">
                <legend className="px-1 text-xs font-semibold tracking-widest text-gold">
                  DADOS DO EVENTO
                </legend>
                <Campo id="nome" label="Nome do evento *">
                  <Input id="nome" className="h-12" required {...campo("nome")} />
                </Campo>
                <Campo id="igreja" label="Igreja / organização">
                  <Input id="igreja" className="h-12" {...campo("igreja")} />
                </Campo>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Campo id="data" label="Data *">
                    <Input id="data" type="date" className="h-12" required {...campo("data")} />
                  </Campo>
                  <Campo id="hora_inicio" label="Horário de início *">
                    <Input
                      id="hora_inicio"
                      type="time"
                      className="h-12"
                      required
                      {...campo("hora_inicio")}
                    />
                  </Campo>
                  <Campo id="hora_fim" label="Horário de término">
                    <Input id="hora_fim" type="time" className="h-12" {...campo("hora_fim")} />
                  </Campo>
                </div>
                <Campo id="tipo" label="Tipo de evento">
                  <Input
                    id="tipo"
                    className="h-12"
                    placeholder="Culto, congresso, casamento..."
                    {...campo("tipo")}
                  />
                </Campo>
              </fieldset>

              <fieldset className="surface-panel space-y-4 p-4 sm:p-6">
                <legend className="px-1 text-xs font-semibold tracking-widest text-gold">
                  LOCAL
                </legend>
                <Campo id="endereco" label="Endereço">
                  <Input id="endereco" className="h-12" {...campo("endereco")} />
                </Campo>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Campo id="bairro" label="Bairro">
                    <Input id="bairro" className="h-12" {...campo("bairro")} />
                  </Campo>
                  <Campo id="cidade" label="Cidade *">
                    <Input id="cidade" className="h-12" required {...campo("cidade")} />
                  </Campo>
                  <Campo id="estado" label="Estado">
                    <Input id="estado" className="h-12" maxLength={2} {...campo("estado")} />
                  </Campo>
                </div>
              </fieldset>

              <fieldset className="surface-panel space-y-4 p-4 sm:p-6">
                <legend className="px-1 text-xs font-semibold tracking-widest text-gold">
                  CONTATO
                </legend>
                <Campo id="contratante" label="Nome do responsável *">
                  <Input id="contratante" className="h-12" required {...campo("contratante")} />
                </Campo>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo id="whatsapp" label="WhatsApp *">
                    <Input
                      id="whatsapp"
                      className="h-12"
                      inputMode="tel"
                      required
                      {...campo("whatsapp")}
                    />
                  </Campo>
                  <Campo id="email" label="E-mail">
                    <Input id="email" type="email" className="h-12" {...campo("email")} />
                  </Campo>
                </div>
                <Campo id="observacoes" label="Observações">
                  <Textarea id="observacoes" rows={4} {...campo("observacoes")} />
                </Campo>
              </fieldset>

              <Button type="submit" size="lg" className="h-12 w-full" disabled={enviando}>
                {enviando ? "Enviando..." : "ENVIAR SOLICITAÇÃO"}
              </Button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

function Campo({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
