import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Mail, MapPin, Phone, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { EventoForm } from "@/components/EventoForm";
import { dataExtenso, faixaHorario, localResumo, type Evento } from "@/lib/eventos";
import { useAlterarStatus, useExcluirEvento } from "@/lib/queries";

export function EventoDetalhes({
  evento,
  eventos,
  aoFechar,
}: {
  evento: Evento | null;
  eventos: Evento[];
  aoFechar: () => void;
}) {
  const [editando, setEditando] = useState(false);
  const [confirmacao, setConfirmacao] = useState<null | "excluir" | "cancelar" | "recusar">(null);
  const alterar = useAlterarStatus();
  const excluir = useExcluirEvento();

  if (!evento) return null;

  async function acao(tipo: "excluir" | "cancelar" | "recusar") {
    if (!evento) return;
    try {
      if (tipo === "excluir") {
        await excluir.mutateAsync(evento.id);
        toast.success("Evento excluído.");
        aoFechar();
      } else {
        await alterar.mutateAsync({
          id: evento.id,
          status: tipo === "cancelar" ? "cancelado" : "recusado",
        });
        toast.success(tipo === "cancelar" ? "Evento cancelado." : "Solicitação recusada.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível concluir a ação.");
    } finally {
      setConfirmacao(null);
    }
  }

  return (
    <>
      <Dialog
        open={!!evento}
        onOpenChange={(aberto) => {
          if (!aberto) {
            setEditando(false);
            aoFechar();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{evento.nome}</DialogTitle>
            <DialogDescription>{evento.igreja ?? "Sem organização informada"}</DialogDescription>
          </DialogHeader>

          {editando ? (
            <EventoForm
              evento={evento}
              eventos={eventos}
              aoSalvar={() => setEditando(false)}
              aoCancelar={() => setEditando(false)}
            />
          ) : (
            <div className="space-y-5">
              <StatusBadge status={evento.status} />

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <Linha icone={<CalendarClock className="size-4" />} valor={dataExtenso(evento.data)} />
                <Linha
                  icone={<CalendarClock className="size-4" />}
                  valor={faixaHorario(evento.hora_inicio, evento.hora_fim)}
                />
                <Linha
                  icone={<MapPin className="size-4" />}
                  valor={[evento.endereco, localResumo(evento)].filter(Boolean).join(" — ") || "—"}
                />
                <Linha icone={<User className="size-4" />} valor={evento.contratante ?? "—"} />
                <Linha icone={<Phone className="size-4" />} valor={evento.whatsapp ?? "—"} />
                <Linha icone={<Mail className="size-4" />} valor={evento.email ?? "—"} />
              </div>

              {evento.tipo && (
                <p className="text-sm text-muted-foreground">Tipo: {evento.tipo}</p>
              )}
              {evento.observacoes && (
                <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm">
                  {evento.observacoes}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {evento.status !== "confirmado" && (
                  <Button
                    onClick={() =>
                      alterar
                        .mutateAsync({ id: evento.id, status: "confirmado" })
                        .then(() => toast.success("Evento confirmado."))
                    }
                  >
                    Confirmar
                  </Button>
                )}
                <Button variant="outline" onClick={() => setEditando(true)}>
                  Editar
                </Button>
                {evento.status !== "recusado" && (
                  <Button variant="outline" onClick={() => setConfirmacao("recusar")}>
                    Recusar
                  </Button>
                )}
                {evento.status !== "cancelado" && (
                  <Button variant="outline" onClick={() => setConfirmacao("cancelar")}>
                    Cancelar evento
                  </Button>
                )}
                <Button variant="destructive" onClick={() => setConfirmacao("excluir")}>
                  Excluir
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmacao !== null} onOpenChange={() => setConfirmacao(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar ação</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmacao === "excluir"
                ? "O evento será excluído permanentemente. Deseja continuar?"
                : confirmacao === "cancelar"
                  ? "O evento será marcado como cancelado e sairá da agenda dos músicos."
                  : "A solicitação será marcada como recusada."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmacao && void acao(confirmacao)}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Linha({ icone, valor }: { icone: React.ReactNode; valor: string }) {
  return (
    <p className="flex items-start gap-2 text-muted-foreground">
      <span className="mt-0.5 text-gold">{icone}</span>
      <span className="text-foreground">{valor}</span>
    </p>
  );
}
