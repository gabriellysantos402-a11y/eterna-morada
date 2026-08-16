import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Papel = "admin" | "musico" | null;

export function useSessao() {
  const [user, setUser] = useState<User | null>(null);
  const [papel, setPapel] = useState<Papel>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarPapel(u: User | null) {
      if (!u) {
        if (ativo) {
          setPapel(null);
          setCarregando(false);
        }
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", u.id)
        .limit(1)
        .maybeSingle();
      if (!ativo) return;
      setPapel((data?.role as Papel) ?? null);
      setCarregando(false);
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_evento, session) => {
      setUser(session?.user ?? null);
      setCarregando(true);
      void carregarPapel(session?.user ?? null);
    });

    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      void carregarPapel(data.user ?? null);
    });

    return () => {
      ativo = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, papel, carregando, isAdmin: papel === "admin", isMusico: papel === "musico" };
}
