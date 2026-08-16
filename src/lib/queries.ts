import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Evento, EventoAgenda, EventoStatus } from "@/lib/eventos";

export function useEventos() {
  return useQuery({
    queryKey: ["eventos"],
    queryFn: async (): Promise<Evento[]> => {
      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .order("data", { ascending: true })
        .order("hora_inicio", { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as Evento[];
    },
  });
}

export function useAgendaMusicos() {
  return useQuery({
    queryKey: ["agenda-musicos"],
    queryFn: async (): Promise<EventoAgenda[]> => {
      const { data, error } = await supabase.rpc("agenda_musicos");
      if (error) throw new Error(error.message);
      return (data ?? []) as EventoAgenda[];
    },
  });
}

export type EventoInput = Omit<Evento, "id" | "created_at" | "updated_at" | "origem">;

export function useSalvarEvento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, valores }: { id?: string | undefined; valores: EventoInput }) => {
      if (id) {
        const { error } = await supabase.from("eventos").update(valores).eq("id", id);
        if (error) throw new Error(error.message);
        return id;
      }
      const { data, error } = await supabase
        .from("eventos")
        .insert({ ...valores, origem: "admin" })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return data.id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["eventos"] });
      void qc.invalidateQueries({ queryKey: ["agenda-musicos"] });
    },
  });
}

export function useAlterarStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EventoStatus }) => {
      const { error } = await supabase.from("eventos").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["eventos"] });
      void qc.invalidateQueries({ queryKey: ["agenda-musicos"] });
    },
  });
}

export function useExcluirEvento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("eventos").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["eventos"] });
      void qc.invalidateQueries({ queryKey: ["agenda-musicos"] });
    },
  });
}
