import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/resolved-client";
import { toast } from "sonner";
import type { BusinessData } from "@/lib/business.functions";
import { money, unitCost } from "@/lib/mestrra";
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
  const [goal, setGoal] = useState(data.profile?.monthly_income_goal || 5000);
  const [hours, setHours] = useState(data.profile?.monthly_work_hours || 160);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase
      .from("profiles")
      .update({
        business_name: formText(f, "business_name"),
        business_type: formText(f, "business_type"),
        monthly_income_goal: goal,
        monthly_work_hours: hours,
        monthly_fixed_costs: formNumber(f, "fixed"),
        hourly_rate: formNumber(f, "hourly") || goal / hours,
      })
      .eq("id", data.userId);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await client.invalidateQueries({ queryKey: ["business"] });
    toast.success("Seu negócio está pronto para o próximo movimento!");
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
        <select name="business_type" defaultValue={data.profile?.business_type || "hibrido"}>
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
            value={goal}
            onChange={(e) => setGoal(Number(e.target.value))}
            required
          />
        </label>
        <label className="field">
          Horas trabalhadas por mês
          <input
            type="number"
            name="hours"
            min="1"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            required
          />
        </label>
        <Field
          label="Custos fixos mensais (R$)"
          name="fixed"
          value={data.profile?.monthly_fixed_costs || 0}
          type="number"
          min="0"
        />
        <Field label="Hora técnica personalizada (opcional)" name="hourly" type="number" min="0" />
      </div>
      <div className="bg-info-soft p-4 rounded-lg text-sm">
        <p className="text-xs text-muted-foreground">Sua hora técnica calculada</p>
        <strong className="text-xl text-brand">{money(hours > 0 ? goal / hours : 0)} / hora</strong>
      </div>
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
  const [quantity, setQuantity] = useState(item?.package_quantity || 1000);
  const [unit, setUnit] = useState(item?.unit_type || "g");
  const [stock, setStock] = useState(item?.current_stock || 0);
  const [packages, setPackages] = useState(
    item && item.package_quantity > 0
      ? Number((item.current_stock / item.package_quantity).toFixed(2))
      : 0,
  );
  const [active, setActive] = useState(item?.is_promo_active || false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const nextUnit = unit;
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
          <select name="category" defaultValue={item?.category || "materia_prima"}>
            <option value="materia_prima">Matéria-prima</option>
            <option value="embalagem">Embalagem</option>
            <option value="material_servico">Material de serviço</option>
            <option value="revenda">Revenda</option>
          </select>
        </Field>
        <Field label="Unidade base" name="unit">
          <select name="unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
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
            value={quantity}
            onChange={(e) => {
              const nextQuantity = Number(e.target.value);
              setQuantity(nextQuantity);
              setStock(Number(((packages || 0) * (nextQuantity || 0)).toFixed(4)));
            }}
            required
          />
        </label>
        <Field label="Fornecedor" name="supplier" value={item?.supplier_name || ""} />
      </div>
      <div className="bg-background rounded-lg p-4 space-y-4">
        <p className="text-xs font-bold">Inteligência de preço</p>
        <div className="grid grid-cols-2 gap-4">
          <label className="field">
            Preço normal (R$)
            <input
              type="number"
              step="0.01"
              min="0"
              value={regular}
              onChange={(e) => setRegular(Number(e.target.value))}
              required
            />
          </label>
          <label className="field">
            Preço promocional (R$)
            <input
              type="number"
              step="0.01"
              min="0"
              value={promo}
              onChange={(e) => setPromo(Number(e.target.value))}
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Ativar preço promocional na precificação
        </label>
        <p className="text-[11px] text-muted-foreground">
          Custo: R$ {unitCost(regular, null, quantity, false).toFixed(4)} / {unit} · Promo: R${" "}
          {unitCost(regular, promo, quantity, true).toFixed(4)} / {unit}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="field">
          Quantidade de embalagens em estoque
          <input
            type="number"
            min="0"
            step="0.01"
            value={packages}
            onChange={(e) => {
              const nextPackages = Number(e.target.value);
              setPackages(nextPackages);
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
            value={stock}
            onChange={(e) => {
              const nextStock = Number(e.target.value);
              setStock(nextStock);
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
          value={item?.min_stock_alert || 0}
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
