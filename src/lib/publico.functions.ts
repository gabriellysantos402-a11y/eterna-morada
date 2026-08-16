import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const solicitacaoSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  igreja: z.string().trim().max(120).optional().nullable(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hora_inicio: z.string().regex(/^\d{2}:\d{2}$/),
  hora_fim: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  endereco: z.string().trim().max(200).optional().nullable(),
  bairro: z.string().trim().max(100).optional().nullable(),
  cidade: z.string().trim().max(100).optional().nullable(),
  estado: z.string().trim().max(40).optional().nullable(),
  contratante: z.string().trim().min(2).max(120),
  whatsapp: z.string().trim().min(8).max(30),
  email: z.string().trim().email().max(160).optional().nullable().or(z.literal("")),
  tipo: z.string().trim().max(60).optional().nullable(),
  observacoes: z.string().trim().max(1000).optional().nullable(),
});

export const enviarSolicitacao = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => solicitacaoSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const limpo = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

    const { error } = await supabaseAdmin.from("eventos").insert({
      nome: data.nome,
      igreja: limpo(data.igreja),
      data: data.data,
      hora_inicio: data.hora_inicio,
      hora_fim: limpo(data.hora_fim),
      endereco: limpo(data.endereco),
      bairro: limpo(data.bairro),
      cidade: limpo(data.cidade),
      estado: limpo(data.estado),
      contratante: data.contratante,
      whatsapp: data.whatsapp,
      email: limpo(data.email),
      tipo: limpo(data.tipo),
      observacoes: limpo(data.observacoes),
      status: "pendente",
      origem: "publico",
    } as never);

    if (error) {
      console.error("Falha ao registrar solicitação:", error.message);
      throw new Error("Não foi possível enviar a solicitação. Tente novamente.");
    }

    return { ok: true };
  });
