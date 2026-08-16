import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  detectarConflitos,
  faixaHorario,
  dataExtenso,
  TIPOS_EVENTO,
  type Evento,
  type EventoStatus,
} from "@/lib/eventos";
import { useSalvarEvento, type EventoInput } from "@/lib/queries";

const STATUS_OPCOES: EventoStatus[] = ["pendente", "confirmado", "cancelado", "recusado"];

function vazio(): EventoInput {
  return {
    nome: "",
    igreja: "",
    data: "",
    hora_inicio: "",
    hora_fim: "",
    endereco: "",
    bairro: "",
    cidade: "",
    estado: "",
    contratante: "",
    whatsapp: "",
    email: "",
    tipo: "",
    observacoes: "",
    status: "confirmado",
  };
}

export function EventoForm({
  evento,
  eventos,
  aoSalvar,
  aoCancelar,
}: {
  evento?: Evento;
  eventos: Evento[];
  aoSalvar?: () => void;
  aoCancelar?: () => void;
}) {
  const [form, setForm] = useState<EventoInput>(() =>
    evento
      ? {
          nome: evento.nome,
          igreja: evento.igreja ?? "",
          data: evento.data,
          hora_inicio: evento.hora_inicio.slice(0, 5),
          hora_fim: evento.hora_fim?.slice(0, 5) ?? "",
          endereco: evento.endereco ?? "",
          bairro: evento.bairro ?? "",
          cidade: evento.cidade ?? "",
          estado: evento.estado ?? "",
          contratante: evento.contratante ?? "",
          whatsapp: evento.whatsapp ?? "",
          email: evento.email ?? "",
          tipo: evento.tipo ?? "",
          observacoes: evento.observacoes ?? "",
          status: evento.status,
        }
      : vazio(),
  );

  const salvar = useSalvarEvento();

  const conflitos = useMemo(() => {
    if (!form.data || !form.hora_inicio) return [];
    return detectarConflitos(
      {
        id: evento?.id,
        data: form.data,
        hora_inicio: form.hora_inicio,
        hora_fim: form.hora_fim || null,
      },
      eventos,
    );
  }, [form.data, form.hora_inicio, form.hora_fim, eventos, evento?.id]);

  function set<K extends keyof EventoInput>(campo: K, valor: EventoInput[K]) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome.trim() || !form.data || !form.hora_inicio) {
      toast.error("Preencha nome do evento, data e horário inicial.");
      return;
    }
    const limpo = (v: string | null) => (v && v.trim() !== "" ? v.trim() : null);
    try {
      await salvar.mutateAsync({
        id: evento?.id,
        valores: {
          ...form,
          nome: form.nome.trim(),
          igreja: limpo(form.igreja),
          hora_fim: limpo(form.hora_fim),
          endereco: limpo(form.endereco),
          bairro: limpo(form.bairro),
          cidade: limpo(form.cidade),
          estado: limpo(form.estado),
          contratante: limpo(form.contratante),
          whatsapp: limpo(form.whatsapp),
          email: limpo(form.email),
          tipo: limpo(form.tipo),
          observacoes: limpo(form.observacoes),
        },
      });
      toast.success(evento ? "Evento atualizado." : "Evento cadastrado.");
      aoSalvar?.();
      if (!evento) setForm(vazio());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar evento.");
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-6">
      {conflitos.length > 0 && (
        <div className="rounded-xl border border-warning/40 bg-warning/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-warning">
            <AlertTriangle className="size-5" /> ATENÇÃO: possível conflito de agenda
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Já existe evento cadastrado neste período:
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {conflitos.map((c) => (
              <li key={c.id}>
                • <strong>{c.nome}</strong> — {dataExtenso(c.data)},{" "}
                {faixaHorario(c.hora_inicio, c.hora_fim)} ({c.cidade ?? "local não informado"})
              </li>
            ))}
          </ul>
        </div>
      )}

      <fieldset className="space-y-4">
        <legend className="mb-2 text-xs font-semibold tracking-widest text-gold">
          1. INFORMAÇÕES DO EVENTO
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nome do evento *">
            <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} required />
          </Campo>
          <Campo label="Igreja / organização">
            <Input value={form.igreja ?? ""} onChange={(e) => set("igreja", e.target.value)} />
          </Campo>
          <Campo label="Data *">
            <Input
              type="date"
              value={form.data}
              onChange={(e) => set("data", e.target.value)}
              required
            />
          </Campo>
          <Campo label="Tipo de evento">
            <Select value={form.tipo ?? ""} onValueChange={(v) => set("tipo", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_EVENTO.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
          <Campo label="Horário inicial *">
            <Input
              type="time"
              value={form.hora_inicio}
              onChange={(e) => set("hora_inicio", e.target.value)}
              required
            />
          </Campo>
          <Campo label="Horário final">
            <Input
              type="time"
              value={form.hora_fim ?? ""}
              onChange={(e) => set("hora_fim", e.target.value)}
            />
          </Campo>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-xs font-semibold tracking-widest text-gold">
          2. LOCAL
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Endereço" className="sm:col-span-2">
            <Input value={form.endereco ?? ""} onChange={(e) => set("endereco", e.target.value)} />
          </Campo>
          <Campo label="Bairro">
            <Input value={form.bairro ?? ""} onChange={(e) => set("bairro", e.target.value)} />
          </Campo>
          <Campo label="Cidade">
            <Input value={form.cidade ?? ""} onChange={(e) => set("cidade", e.target.value)} />
          </Campo>
          <Campo label="Estado">
            <Input
              value={form.estado ?? ""}
              maxLength={30}
              onChange={(e) => set("estado", e.target.value)}
            />
          </Campo>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-xs font-semibold tracking-widest text-gold">
          3. CONTRATANTE
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nome do contratante">
            <Input
              value={form.contratante ?? ""}
              onChange={(e) => set("contratante", e.target.value)}
            />
          </Campo>
          <Campo label="WhatsApp">
            <Input value={form.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} />
          </Campo>
          <Campo label="E-mail">
            <Input
              type="email"
              value={form.email ?? ""}
              onChange={(e) => set("email", e.target.value)}
            />
          </Campo>
          <Campo label="Situação">
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as EventoStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPCOES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
        </div>
        <Campo label="Observações">
          <Textarea
            rows={4}
            value={form.observacoes ?? ""}
            onChange={(e) => set("observacoes", e.target.value)}
          />
        </Campo>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={salvar.isPending} className="sm:w-auto">
          {salvar.isPending ? "Salvando..." : evento ? "Salvar alterações" : "Cadastrar evento"}
        </Button>
        {aoCancelar && (
          <Button type="button" variant="outline" size="lg" onClick={aoCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

function Campo({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
