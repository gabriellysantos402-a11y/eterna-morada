import logoMem from "@/assets/logo-mem.png.asset.json";

export function Marca({
  tamanho = "md",
  subtitulo = "PAGODE GOSPEL",
}: {
  tamanho?: "sm" | "md" | "lg";
  subtitulo?: string;
}) {
  const altura =
    tamanho === "lg" ? "h-24 sm:h-32" : tamanho === "md" ? "h-16 sm:h-20" : "h-10 sm:h-12";

  return (
    <div className="flex flex-col items-start gap-1">
      <img
        src={logoMem.url}
        alt="Logo do Ministério Eterna Morada"
        className={`${altura} w-auto object-contain`}
      />
      {subtitulo && (
        <span className="block text-[0.6rem] font-medium tracking-[0.35em] text-muted-foreground">
          {subtitulo}
        </span>
      )}
    </div>
  );
}
