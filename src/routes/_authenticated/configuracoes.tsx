import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { AppShell, MENU_ADMIN } from "@/components/AppShell";
import { SomenteAdmin } from "@/components/Guardas";
import { alterarSenhaAdmin } from "@/lib/contas.functions";
import { useSessao } from "@/hooks/useSessao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — Eterna Morada" },
      { name: "description", content: "Segurança da conta administrativa do ministério." },
      { property: "og:title", content: "Configurações — Eterna Morada" },
      { property: "og:description", content: "Segurança da conta administrativa." },
    ],
  }),
  component: () => (
    <SomenteAdmin>
      <PaginaConfiguracoes />
    </SomenteAdmin>
  ),
});

function PaginaConfiguracoes() {
  const { user } = useSessao();
  const alterar = useServerFn(alterarSenhaAdmin);
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (senha !== confirma) {
      toast.error("As senhas não coincidem.");
      return;
    }
    setEnviando(true);
    try {
      await alterar({ data: { senha } });
      toast.success("Senha atualizada com sucesso.");
      setSenha("");
      setConfirma("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível alterar a senha.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AppShell
      titulo="Configurações"
      descricao="Dados e segurança da conta administrativa"
      menu={MENU_ADMIN}
      subtitulo="PAINEL ADMINISTRATIVO"
    >
      <div className="surface-panel max-w-xl p-4 sm:p-6">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-gold" />
          Administrador: {user?.email ?? "—"}
        </p>

        <form onSubmit={enviar} className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nova">Nova senha</Label>
            <Input
              id="nova"
              type="password"
              className="h-12"
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirma">Confirmar nova senha</Label>
            <Input
              id="confirma"
              type="password"
              className="h-12"
              minLength={8}
              value={confirma}
              onChange={(e) => setConfirma(e.target.value)}
              required
            />
          </div>
          <Button type="submit" size="lg" className="h-12 w-full sm:w-auto" disabled={enviando}>
            {enviando ? "Salvando..." : "ALTERAR SENHA"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
