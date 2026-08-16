import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useSessao } from "@/hooks/useSessao";

function Carregando() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="size-8 animate-spin text-gold" aria-label="Carregando" />
    </div>
  );
}

export function SomenteAdmin({ children }: { children: ReactNode }) {
  const { papel, carregando } = useSessao();
  const navigate = useNavigate();

  useEffect(() => {
    if (carregando) return;
    if (papel === "musico") void navigate({ to: "/agenda", replace: true });
    if (papel === null) void navigate({ to: "/entrar", replace: true });
  }, [papel, carregando, navigate]);

  if (carregando || papel !== "admin") return <Carregando />;
  return <>{children}</>;
}

export function SomenteAutenticado({ children }: { children: ReactNode }) {
  const { papel, carregando } = useSessao();
  const navigate = useNavigate();

  useEffect(() => {
    if (!carregando && papel === null) void navigate({ to: "/entrar", replace: true });
  }, [papel, carregando, navigate]);

  if (carregando || papel === null) return <Carregando />;
  return <>{children}</>;
}
