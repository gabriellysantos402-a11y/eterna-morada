import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const credenciaisSchema = z.object({
  email: z.string().trim().email().max(160),
  senha: z.string().min(8).max(72),
});

/** Existe conta de administrador configurada? Público (apenas booleano). */
export const existeAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  if (error) throw new Error("Não foi possível verificar a configuração do sistema.");
  return { existe: (count ?? 0) > 0 };
});

/** Cria a única conta de administrador — só funciona enquanto nenhuma existir. */
export const criarAdminInicial = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => credenciaisSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count } = await supabaseAdmin
      .from("user_roles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if ((count ?? 0) > 0) throw new Error("A conta de administrador já foi criada.");

    const { data: criado, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.senha,
      email_confirm: true,
    });
    if (error || !criado.user) {
      console.error("Falha ao criar admin:", error?.message);
      throw new Error("Não foi possível criar a conta de administrador.");
    }

    const { error: papelErro } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: criado.user.id, role: "admin" } as never);
    if (papelErro) {
      await supabaseAdmin.auth.admin.deleteUser(criado.user.id);
      throw new Error("Não foi possível concluir a configuração do administrador.");
    }

    return { ok: true };
  });

async function garantirAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Acesso restrito ao administrador.");
}

/** Cria ou atualiza a conta única compartilhada dos músicos (somente admin). */
export const salvarContaMusicos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => credenciaisSchema.parse(data))
  .handler(async ({ data, context }) => {
    await garantirAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: papeis } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "musico");

    const existente = (papeis ?? [])[0] as { user_id: string } | undefined;

    if (existente) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(existente.user_id, {
        email: data.email,
        password: data.senha,
        email_confirm: true,
      });
      if (error) {
        console.error("Falha ao atualizar conta de músicos:", error.message);
        throw new Error("Não foi possível atualizar a conta dos músicos.");
      }
      return { ok: true, criado: false };
    }

    const { data: criado, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.senha,
      email_confirm: true,
    });
    if (error || !criado.user) {
      console.error("Falha ao criar conta de músicos:", error?.message);
      throw new Error("Não foi possível criar a conta dos músicos.");
    }
    await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: criado.user.id, role: "musico" } as never);

    return { ok: true, criado: true };
  });

/** Dados das contas do sistema (somente admin). */
export const listarContas = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await garantirAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: papeis } = await supabaseAdmin.from("user_roles").select("user_id, role");
    const { data: usuarios } = await supabaseAdmin.auth.admin.listUsers();

    const mapa = new Map((usuarios?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    return (papeis ?? []).map((p: { user_id: string; role: string }) => ({
      role: p.role,
      email: mapa.get(p.user_id) ?? "—",
    }));
  });

/** Altera a senha do próprio administrador. */
export const alterarSenhaAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ senha: z.string().min(8).max(72) }).parse(data))
  .handler(async ({ data, context }) => {
    await garantirAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(
      (context as { userId: string }).userId,
      { password: data.senha },
    );
    if (error) throw new Error("Não foi possível alterar a senha.");
    return { ok: true };
  });
