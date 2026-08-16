import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { KeyRound, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { criarAdminInicial, existeAdmin } from "@/lib/contas.functions";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/entrar")({
  head: () => ({
    meta: [
      { title: "Entrar — Agenda Ministério Eterna Morada" },
      {
        name: "description",
        content:
          "Área restrita do Ministério Eterna Morada: acesso do administrador e dos músicos à agenda oficial.",
      },
      { property: "og:title", content: "Entrar — Agenda Ministério Eterna Morada" },
      {
        property: "og:description",
        content: "Acesso do administrador e dos músicos à agenda oficial do ministério.",
      },
    ],
  }),
  component: PaginaEntrar,
});

function PaginaEntrar() {
  const navigate = useNavigate();
  const verificar = useServerFn(existeAdmin);
  const criar = useServerFn(criarAdminInicial);

  const [modoSetup, setModoSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    void verificar().then((r) => setModoSetup(!r.existe));
  }, [verificar]);

  async function encaminhar(userId: string) {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();
    if (data?.role === "admin") void navigate({ to: "/dashboard", replace: true });
    else if (data?.role === "musico") void navigate({ to: "/agenda", replace: true });
    else {
      await supabase.auth.signOut();
      toast.error("Esta conta não possui permissão de acesso.");
    }
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      if (modoSetup) {
        if (senha.length < 8) throw new Error("A senha deve ter ao menos 8 caracteres.");
        await criar({ data: { email: email.trim(), senha } });
        toast.success("Conta de administrador criada!");
        setModoSetup(false);
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });
      if (error || !data.user) throw new Error("E-mail ou senha inválidos.");
      await encaminhar(data.user.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <Link to="/">
        <Marca tamanho="md" />
      </Link>

      <div className="surface-panel w-full max-w-md p-6 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-gold">
          {modoSetup ? <ShieldCheck className="size-4" /> : <KeyRound className="size-4" />}
          {modoSetup ? "CONFIGURAÇÃO INICIAL" : "ÁREA RESTRITA"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">
          {modoSetup ? "Criar conta do administrador" : "Entrar"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {modoSetup
            ? "Defina o e-mail e a senha da única conta administrativa do sistema."
            : "Use as credenciais de administrador ou o acesso compartilhado dos músicos."}
        </p>

        <form onSubmit={entrar} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              type="password"
              autoComplete={modoSetup ? "new-password" : "current-password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              className="h-12"
            />
          </div>
          <Button type="submit" size="lg" className="h-12 w-full" disabled={enviando}>
            {enviando ? "Aguarde..." : modoSetup ? "CRIAR E ENTRAR" : "ENTRAR"}
          </Button>
        </form>
      </div>

      <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        Voltar para a página inicial
      </Link>
    </div>
  );
}
