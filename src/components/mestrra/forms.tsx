import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/resolved-client";
import { toast } from "sonner";
import type { BusinessData } from "@/lib/business.functions";
import {
  money,
  unitCost,
  preciseMoney,
  inventoryInputError,
  suggestedHourlyRate,
} from "@/lib/mestrra";
export const formNumber = (f: FormData, key: string) => Number(f.get(key) || 0);
export const formText = (f: FormData, key: string) => String(f.get(key) || "").trim();
export function Field({
  label,
  name,
  value,
  type = "text",
  required = false,
  children,
  step,
  min,
}: {
  label: string;
  name: string;
  value?: string | number | undefined;
  type?: string;
  required?: boolean;
  children?: ReactNode;
  step?: string;
  min?: string;
}) {
  return (
    <label className="field">
      {label}
      {children || (
        <input
          name={name}
          type={type}
          defaultValue={value}
          required={required}
          {...(step ? { step } : type === "number" ? { step: "0.01" } : {})}
          {...(min ? { min } : {})}
        />
      )}
    </label>
  );
}
export function FormDialog({
  title,
  description,
  open,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {description || "Cada detalhe conta para um negócio bem organizado."}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function ExpenseForm({ userId, onClose }: { userId: string; onClose: () => void }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.from("cashflow_transactions").insert({
      user_id: userId,
      type: "saida",
      category: formText(f, "category"),
      description: formText(f, "description"),
      amount: formNumber(f, "amount"),
      transaction_date: formText(f, "date"),
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await client.invalidateQueries({ queryKey: ["business"] });
    toast.success("Despesa registrada no seu caixa.");
    onClose();
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <Field label="Descrição" name="description" required />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Valor (R$)" name="amount" type="number" min="0.01" required />
        <Field
          label="Data"
          name="date"
          type="date"
          value={new Date().toISOString().slice(0, 10)}
          required
        />
      </div>
      <Field label="Categoria" name="category">
        <select name="category">
          <option value="custo_fixo">Custos fixos</option>
          <option value="compra_insumo">Compra de insumos</option>
          <option value="marketing">Marketing</option>
          <option value="pro_labore">Pró-labore</option>
          <option value="outros">Outros</option>
        </select>
      </Field>
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Salvando…" : "Registrar saída"}
      </Button>
    </form>
  );
}
export function ProfileForm({ data, onClose }: { data: BusinessData; onClose?: () => void }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const confirmed = data.profile?.pricing_inputs_confirmed === true;
  const [goal, setGoal] = useState(
    confirmed ? String(data.profile?.monthly_income_goal ?? "") : "",
  );
  const [hours, setHours] = useState(
    confirmed ? String(data.profile?.monthly_work_hours ?? "") : "",
  );
  const [hourly, setHourly] = useState(confirmed ? String(data.profile?.hourly_rate ?? "") : "");
  const suggestion =
    goal !== "" && hours !== "" ? suggestedHourlyRate(Number(goal), Number(hours)) : null;
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fixed = formText(f, "fixed");
    if (
      [goal, hours, hourly, fixed].some(
        (value) => value === "" || !Number.isFinite(Number(value)) || Number(value) < 0,
      ) ||
      Number(hours) <= 0
    ) {
      toast.error(
        "Informe meta, horas mensais, custos fixos e valor da hora. Use 0 quando não houver custo.",
      );
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        business_name: formText(f, "business_name"),
        business_type: formText(f, "business_type"),
        monthly_income_goal: Number(goal),
        monthly_work_hours: Number(hours),
        monthly_fixed_costs: Number(fixed),
        hourly_rate: Number(hourly),
        pricing_inputs_confirmed: true,
      })
      .eq("id", data.userId);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await client.invalidateQueries({ queryKey: ["business"] });
    toast.success("Informações do negócio confirmadas e salvas.");
    onClose?.();
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <Field
        label="Nome do negócio"
        name="business_name"
        value={data.profile?.business_name || ""}
        required
      />
      <Field label="Modelo de atuação" name="business_type">
        <select
          name="business_type"
          defaultValue={data.profile?.business_name ? data.profile.business_type : ""}
          required
        >
          <option value="" disabled>
            Selecione
          </option>
          <option value="produto">Produção / Comércio</option>
          <option value="servico">Prestação de serviços</option>
          <option value="hibrido">Híbrido (ambos)</option>
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <label className="field">
          Meta de ganho mensal (R$)
          <input
            type="number"
            name="goal"
            min="0"
            step="0.01"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
        </label>
        <label className="field">
          Horas trabalhadas por mês
          <input
            type="number"
            name="hours"
            min="0.01"
            step="0.01"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </label>
        <Field
          label="Custos fixos mensais (R$)"
          name="fixed"
          value={confirmed ? data.profile?.monthly_fixed_costs : ""}
          type="number"
          min="0"
          required
        />
        <label className="field">
          Valor da hora (R$)
          <input
            name="hourly"
            type="number"
            min="0"
            step="any"
            value={hourly}
            onChange={(e) => setHourly(e.target.value)}
            required
          />
        </label>
      </div>
      {suggestion !== null && (
        <div className="bg-info-soft p-4 rounded-lg text-sm">
          <p className="text-xs text-muted-foreground">
            Sugestão com sua meta ÷ suas horas mensais
          </p>
          <strong className="text-xl text-brand">{money(suggestion)} / hora</strong>
          <Button
            type="button"
            variant="outline"
            className="mt-2"
            onClick={() => setHourly(String(suggestion))}
          >
            Usar este valor da hora
          </Button>
        </div>
      )}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Salvando…" : "Salvar meu negócio"}
      </Button>
    </form>
  );
}
export function InventoryForm({
  data,
  item,
  onClose,
}: {
  data: BusinessData;
  item?: BusinessData["inventory"][number];
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [regular, setRegular] = useState(item?.regular_price || 0);
  const [promo, setPromo] = useState(item?.promo_price || 0);
  const [quantity, setQuantity] = useState(item?.package_quantity ?? 0);
  const [unit, setUnit] = useState(item?.unit_type ?? "");
  const [stock, setStock] = useState(item?.current_stock || 0);
  const [packages, setPackages] = useState(
    item && item.package_quantity > 0
      ? Number((item.current_stock / item.package_quantity).toFixed(2))
      : 0,
  );
  const [active, setActive] = useState(item?.is_promo_active || false);
  const [entered, setEntered] = useState(new Set(item ? ["quantity", "regular", "stock"] : []));
  function mark(key: string, value: string) {
    setEntered((current) => {
      const next = new Set(current);
      if (value !== "") next.add(key);
      else next.delete(key);
      return next;
    });
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const nextUnit = unit;
    const validation = inventoryInputError({ regular, promo, quantity, stock, active, unit });
    if (validation || ["quantity", "regular", "stock"].some((key) => !entered.has(key))) {
      setBusy(false);
      toast.error(validation || "Informe preço da embalagem, quantidade e estoque atual.");
      return;
    }
    if (
      item &&
      nextUnit !== item.unit_type &&
      data.recipes.some((row) => row.inventory_item_id === item.id)
    ) {
      setBusy(false);
      toast.error(
        "Não é possível trocar a unidade base enquanto o insumo estiver em uma ficha técnica. Remova-o da receita antes.",
      );
      return;
    }
    const input = {
      user_id: data.userId,
      name: formText(f, "name"),
      category: formText(f, "category"),
      unit_type: nextUnit,
      package_quantity: quantity,
      regular_price: regular,
      promo_price: promo || null,
      is_promo_active: active,
      current_stock: stock,
      min_stock_alert: formNumber(f, "min"),
      supplier_name: formText(f, "supplier") || null,
    };
    const { error } = item
      ? await supabase.from("inventory_items").update(input).eq("id", item.id)
      : await supabase.from("inventory_items").insert(input);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await client.invalidateQueries({ queryKey: ["business"] });
    toast.success(item ? "Insumo atualizado." : "Insumo cadastrado! Pronto para precificar.");
    onClose();
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <Field label="Nome do insumo" name="name" value={item?.name} required />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Categoria" name="category">
          <select name="category" defaultValue={item?.category || ""} required>
            <option value="" disabled>
              Selecione
            </option>
            <option value="materia_prima">Matéria-prima</option>
            <option value="embalagem">Embalagem</option>
            <option value="material_servico">Material de serviço</option>
            <option value="revenda">Revenda</option>
          </select>
        </Field>
        <Field label="Unidade base" name="unit">
          <select name="unit" value={unit} onChange={(e) => setUnit(e.target.value)} required>
            <option value="" disabled>
              Selecione
            </option>
            <option value="g">Gramas (g)</option>
            <option value="ml">Mililitros (ml)</option>
            <option value="un">Unidades (un)</option>
            <option value="cm">Centímetros (cm)</option>
          </select>
        </Field>
        <label className="field">
          Quantidade por embalagem ({unit})
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={entered.has("quantity") ? quantity : ""}
            onChange={(e) => {
              const nextQuantity = Number(e.target.value);
              setQuantity(nextQuantity);
              mark("quantity", e.target.value);
              if (!item && entered.has("stock"))
                setPackages(nextQuantity > 0 ? stock / nextQuantity : 0);
            }}
            required
          />
        </label>
        <Field label="Fornecedor" name="supplier" value={item?.supplier_name || ""} />
      </div>
      <p className="text-xs text-muted-foreground">
        1 kg = 1.000 g · 1 litro = 1.000 ml. Informe a embalagem e o consumo na mesma unidade base.
      </p>
      <div className="bg-background rounded-lg p-4 space-y-4">
        <p className="text-xs font-bold">Inteligência de preço</p>
        <div className="grid grid-cols-2 gap-4">
          <label className="field">
            Preço da embalagem (R$)
            <input
              type="number"
              step="0.01"
              min="0"
              value={entered.has("regular") ? regular : ""}
              onChange={(e) => {
                setRegular(Number(e.target.value));
                mark("regular", e.target.value);
              }}
              required
            />
          </label>
          <label className="field">
            Preço promocional (R$)
            <input
              type="number"
              step="0.01"
              min="0"
              value={promo || ""}
              onChange={(e) => setPromo(Number(e.target.value))}
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Ativar preço promocional na precificação
        </label>
        <p className="text-[11px] text-muted-foreground">
          {quantity > 0 && unit
            ? `${preciseMoney(active && promo > 0 ? promo : regular)} ÷ ${quantity} ${unit} = ${preciseMoney(unitCost(regular, promo, quantity, active))} / ${unit}`
            : "Informe a quantidade da embalagem e a unidade base."}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="field">
          Quantidade de embalagens em estoque
          <input
            type="number"
            min="0"
            step="0.01"
            value={entered.has("stock") ? packages : ""}
            onChange={(e) => {
              const nextPackages = Number(e.target.value);
              setPackages(nextPackages);
              mark("stock", e.target.value);
              setStock(Number(((nextPackages || 0) * (quantity || 0)).toFixed(4)));
            }}
          />
          <span className="text-[10px] text-muted-foreground">
            Ex.: 12 embalagens × {quantity || 0} {unit} ={" "}
            {(12 * (quantity || 0)).toLocaleString("pt-BR")} {unit}
          </span>
        </label>
        <label className="field">
          Estoque atual total ({unit})
          <input
            type="number"
            min="0"
            step="0.01"
            value={entered.has("stock") ? stock : ""}
            onChange={(e) => {
              const nextStock = Number(e.target.value);
              setStock(nextStock);
              mark("stock", e.target.value);
              setPackages(quantity > 0 ? Number((nextStock / quantity).toFixed(2)) : 0);
            }}
            required
          />
          <span className="text-[10px] text-muted-foreground">
            Total calculado na unidade base usada na ficha técnica.
          </span>
        </label>
        <Field
          label={`Nível mínimo de alerta (${unit})`}
          name="min"
          type="number"
          min="0"
          value={item?.min_stock_alert ?? ""}
          required
        />
      </div>
      <p className="text-[11px] text-muted-foreground">
        {packages || 0} embalagem(ns) × {quantity || 0} {unit} ={" "}
        <strong>
          {stock || 0} {unit}
        </strong>{" "}
        no estoque. Você pode informar por embalagem ou ajustar o total em {unit}.
      </p>
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Salvando…" : "Salvar insumo"}
      </Button>
    </form>
  );
}
