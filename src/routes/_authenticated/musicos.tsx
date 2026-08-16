import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Music2 } from "lucide-react";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { listarContas, salvarContaMusicos } from "@/lib/contas.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/musicos")({
  head: () => ({
    meta: [
      { title: "Conta dos músicos — Eterna Morada" },
      { name: "description", content: "Gerencie o acesso compartilhado dos músicos à agenda." },
      { property: "og:title", content: "Conta dos músicos — Eterna Morada" },
      { property: "og:description", content: "Gerencie o acesso compartilhado dos músicos." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaMusicos />
    </SomenteAdmin>
  ),
});

function PaginaMusicos() {
  const listar = useServerFn(listarContas);
  const salvar = useServerFn(salvarContaMusicos);
  const { data, refetch } = useQuery({ queryKey: ["contas"], queryFn: () => listar() });

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      await salvar({ data: { email: email.trim(), senha } });
      toast.success("Acesso dos músicos atualizado.");
      setSenha("");
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AppShell
      titulo="Conta dos músicos"
      descricao="Acesso compartilhado, somente leitura da agenda confirmada"
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <div className="surface-panel max-w-xl p-4 sm:p-6">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Music2 className="size-4 text-gold" />
          {(() => {
            const conta = data?.find((c) => c.role === "musico");
            return conta
              ? `Conta ativa: ${conta.email}`
              : "Nenhuma conta de músicos criada ainda.";
          })()}
        </p>


        <form onSubmit={enviar} className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email-musico">E-mail de acesso</Label>
            <Input
              id="email-musico"
              type="email"
              className="h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha-musico">Senha</Label>
            <Input
              id="senha-musico"
              type="password"
              className="h-12"
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">Mínimo de 8 caracteres.</p>
          </div>
          <Button type="submit" size="lg" className="h-12 w-full sm:w-auto" disabled={enviando}>
            {enviando ? "Salvando..." : "SALVAR ACESSO"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
