import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Calculator,
  Check,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/resolved-client";
import type { BusinessData } from "@/lib/business.functions";
import {
  advancedPrice,
  keystoneRule,
  resaleMargin,
  retailLabel,
  useManagementState,
  type PriceCalculationMode,
  type RetailMeta,
} from "@/lib/management";
import {
  money,
  preciseMoney,
  inventoryUnitCost,
  fixedAllocationPercent,
  priceCalculation,
  pricingError,
} from "@/lib/mestrra";
import { toast } from "sonner";
import { PriceBandsPanel, ProductionPanel, RetailPanel } from "./management";

type RecipeRow = { key: string; inventory_item_id: string; quantity_used: number };
const emptyRecipe = (): RecipeRow => ({
  key: Math.random().toString(36).slice(2),
  inventory_item_id: "",
  quantity_used: 0,
});
const round2 = (value: number) => Math.round(value * 100) / 100;

export function Pricing({ data }: { data: BusinessData }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { state: management, update: updateManagement } = useManagementState(data.userId);
  const [mode, setMode] = useState<"produto" | "servico">("produto");
  const [calculationMode, setCalculationMode] = useState<PriceCalculationMode>(
    management.calculationMode,
  );
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("");
  const [benefit, setBenefit] = useState("");
  const [pain, setPain] = useState("");
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [hourly, setHourly] = useState(data.profile?.hourly_rate || 0);
  const [fixed, setFixed] = useState(0);
  const [taxTax, setTaxTax] = useState(0);
  const [taxCard, setTaxCard] = useState(0);
  const [taxOther, setTaxOther] = useState(0);
  const [margin, setMargin] = useState(50);
  const [markup, setMarkup] = useState(0);
  const [promo, setPromo] = useState(0);
  const [recipes, setRecipes] = useState<RecipeRow[]>([]);
  const [picker, setPicker] = useState(emptyRecipe());
  const [saving, setSaving] = useState(false);
  const [myProLabore, setMyProLabore] = useState(data.profile?.monthly_income_goal || 0);
  const [myHoursMonth, setMyHoursMonth] = useState(data.profile?.monthly_work_hours || 0);
  const [monthlyFixedCosts, setMonthlyFixedCosts] = useState(
    data.profile?.monthly_fixed_costs || 0,
  );
  const [monthlyUnits, setMonthlyUnits] = useState(0);
  const [discountSim, setDiscountSim] = useState(0);

  useEffect(() => {
    setCalculationMode(management.calculationMode);
  }, [management.calculationMode]);

  useEffect(() => {
    const goal = data.profile?.monthly_income_goal || 0;
    const hMonth = data.profile?.monthly_work_hours || 0;
    if (goal > 0 && hMonth > 0) {
      const r = goal / hMonth;
      setMyProLabore(goal);
      setMyHoursMonth(hMonth);
      setHourly(Number(r.toFixed(2)));
      setEntered((c) => new Set([...c, "hourly"]));
    } else if (data.profile?.hourly_rate && data.profile.hourly_rate > 0) {
      setHourly(data.profile.hourly_rate);
      setEntered((c) => new Set([...c, "hourly"]));
    }
    if ((data.profile?.monthly_fixed_costs || 0) > 0) {
      setMonthlyFixedCosts(data.profile?.monthly_fixed_costs || 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data.profile?.hourly_rate,
    data.profile?.monthly_income_goal,
    data.profile?.monthly_work_hours,
    data.profile?.monthly_fixed_costs,
  ]);

  const [entered, setEntered] = useState<Set<string>>(
    new Set(["hours", "minutes", "fixed", "margin", "markup"]),
  );
  const confirm = (key: string) => setEntered((current) => new Set([...current, key]));
  const missingInputs = false;
  const totalMinutes = hours * 60 + minutes;
  const materials = useMemo(
    () =>
      recipes.reduce((sum, row) => {
        const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
        const cost = item ? inventoryUnitCost(item) : 0;
        return sum + cost * row.quantity_used;
      }, 0),
    [recipes, data.inventory],
  );

  const autoHourly = myHoursMonth > 0 ? myProLabore / myHoursMonth : 0;
  const autoMinute = autoHourly / 60;
  const baseDirect = materials + (totalMinutes / 60) * hourly;
  const fixedPerUnit = monthlyUnits > 0 ? monthlyFixedCosts / monthlyUnits : 0;
  const autoFixedPercent = baseDirect > 0 ? (fixedPerUnit / baseDirect) * 100 : 0;
  const effectiveFixed = monthlyUnits > 0 ? autoFixedPercent : fixed;
  const tax = Number((taxTax + taxCard + taxOther).toFixed(4));
  const base = priceCalculation(
    materials,
    totalMinutes,
    hourly,
    effectiveFixed,
    tax,
    calculationMode === "margem" ? margin : 0,
  );
  const advanced = advancedPrice({
    mode: calculationMode,
    cost: base.cost,
    taxPercent: tax,
    marginPercent: margin,
    markupPercent: markup,
  });
  const calc = {
    ...base,
    price: advanced.price,
    tax: advanced.tax,
    profit: advanced.profit,
    valid: base.valid && advanced.valid,
  };
  const breakEvenPrice = calc.cost > 0 && tax < 100 ? calc.cost / (1 - tax / 100) : 0;
  const maxDiscountPercent =
    calc.price > 0 ? Math.max(0, ((calc.price - breakEvenPrice) / calc.price) * 100) : 0;
  const simulatedPrice = calc.price * (1 - Math.min(Math.max(discountSim, 0), 100) / 100);
  const simulatedProfit = simulatedPrice - calc.cost - simulatedPrice * (tax / 100);
  const simulatedMargin = simulatedPrice > 0 ? (simulatedProfit / simulatedPrice) * 100 : 0;
  const percentSum = tax + (calculationMode === "margem" ? margin : 0);
  const invalidInventory = recipes.some((row) => {
    const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
    return (
      !item ||
      item.package_quantity <= 0 ||
      !Number.isFinite(item.package_quantity) ||
      item.regular_price < 0 ||
      (item.is_promo_active && !(Number(item.promo_price) > 0))
    );
  });
  const saveError =
    hours < 0 ||
    !Number.isInteger(hours) ||
    minutes < 0 ||
    minutes > 59 ||
    !Number.isInteger(minutes)
      ? "Informe horas inteiras e minutos entre 0 e 59."
      : invalidInventory
        ? "Revise a quantidade da embalagem e os preços dos insumos no estoque."
        : !recipes.length
          ? "Adicione pelo menos 1 insumo do estoque com quantidade usada."
          : pricingError({
              name,
              totalMinutes,
              hourly,
              fixedPercent: fixed,
              taxPercent: tax,
              margin: calculationMode === "markup" ? advanced.effectiveMargin : margin,
              promo,
              cost: calc.cost,
              price: calc.price,
              priceValid: calc.valid,
              recipes,
            });
  const promoRisks = recipes.filter((row) => {
    const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
    return !!item?.is_promo_active && inventoryUnitCost(item, true) > inventoryUnitCost(item);
  });
  const riskValue = promoRisks.reduce((sum, row) => {
    const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
    return (
      sum + row.quantity_used * (item ? inventoryUnitCost(item, true) - inventoryUnitCost(item) : 0)
    );
  }, 0);
  const insufficient = recipes.filter((row) => {
    const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
    return (
      !!item &&
      Number.isFinite(row.quantity_used) &&
      row.quantity_used > 0 &&
      row.quantity_used > item.current_stock
    );
  });
  const hasProduction = data.recipes.length > 0 || management.batches.length > 0;

  function reset(nextMode: "produto" | "servico" = mode) {
    setMode(nextMode);
    setEditing(null);
    setName("");
    setDescription("");
    setAudience("");
    setBenefit("");
    setPain("");
    setHours(0);
    setMinutes(0);
    setHourly(0);
    setFixed(0);
    setTaxTax(0);
    setTaxCard(0);
    setTaxOther(0);
    setMargin(50);
    setMarkup(100);
    setEntered(new Set());
    setPromo(0);
    setRecipes([]);
    setPicker(emptyRecipe());
  }

  function changeCalculationMode(next: PriceCalculationMode) {
    setCalculationMode(next);
    updateManagement((current) => ({ ...current, calculationMode: next }));
  }

  function applyKeystone() {
    changeCalculationMode("markup");
    setMarkup(100);
    setEntered((current) => new Set([...current, "markup"]));
    toast.success(keystoneRule(calc.cost).description);
  }

  function prepareResale(
    item: BusinessData["inventory"][number],
    meta: RetailMeta | undefined,
    catalogItem: BusinessData["catalog"][number] | undefined,
  ) {
    if (catalogItem) {
      editItem(catalogItem);
      if (retailLabel(meta)) setDescription(retailLabel(meta));
      toast.success("Produto existente carregado. Ajuste e salve para atualizar o preço.");
      return;
    }
    reset("produto");
    setName(item.name);
    setDescription(retailLabel(meta) || "Produto pronto para revenda");
    setHourly(0);
    setMinutes(0);
    setFixed(0);
    setTaxTax(0);
    setTaxCard(0);
    setTaxOther(0);
    const cost = inventoryUnitCost(item);
    const m = meta?.salePrice ? resaleMargin(cost, meta.salePrice, 0) : null;
    changeCalculationMode("margem");
    setMargin(m ?? 50);
    setEntered(new Set(["hours", "minutes", "fixed", "margin", "markup"]));
    setRecipes([
      { key: Math.random().toString(36).slice(2), inventory_item_id: item.id, quantity_used: 1 },
    ]);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success(
      margin !== null
        ? "Produto carregado com o preço desejado. Confira e salve."
        : "Produto carregado. Defina a margem e salve.",
    );
  }

  function editItem(item: BusinessData["catalog"][number]) {
    setMode(item.item_type === "servico" ? "servico" : "produto");
    setEditing(item.id);
    setName(item.name);
    setDescription(item.description || "");
    setAudience(item.target_audience || "");
    setBenefit(item.main_benefit || "");
    setPain(item.pain_point_solved || "");
    setHours(Math.floor(item.execution_minutes / 60));
    setMinutes(item.execution_minutes % 60);
    setHourly(item.execution_minutes > 0 ? (item.labor_cost / item.execution_minutes) * 60 : 0);
    setFixed(
      fixedAllocationPercent(item.materials_cost, item.labor_cost, item.fixed_cost_allocation),
    );
    setMarkup(
      item.total_unit_cost > 0
        ? ((item.suggested_price * (1 - item.platform_tax_percent / 100)) / item.total_unit_cost -
            1) *
            100
        : 100,
    );
    setTaxTax(item.platform_tax_percent);
    setTaxCard(0);
    setTaxOther(0);
    setMargin(item.desired_margin_percent || 50);
    setEntered(new Set(["hours", "minutes", "hourly", "fixed", "margin", "markup"]));
    setPromo(item.promo_sale_price || 0);
    setRecipes(
      data.recipes
        .filter((recipe) => recipe.catalog_item_id === item.id)
        .map((recipe) => ({
          key: recipe.id,
          inventory_item_id: recipe.inventory_item_id,
          quantity_used: recipe.quantity_used,
        })),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addRecipe() {
    if (!picker.inventory_item_id || picker.quantity_used <= 0) {
      toast.error("Escolha um insumo e informe a quantidade consumida.");
      return;
    }
    setRecipes((current) => [
      ...current.filter((row) => row.inventory_item_id !== picker.inventory_item_id),
      picker,
    ]);
    setPicker(emptyRecipe());
  }

  async function save(goToCopiloto: boolean) {
    if (saveError) {
      toast.error(saveError);
      return;
    }
    if (!recipes.length) {
      toast.error("Adicione pelo menos 1 insumo do estoque com quantidade usada.");
      return;
    }
    const error = pricingError({
      name,
      totalMinutes,
      hourly,
      fixedPercent: fixed,
      taxPercent: tax,
      margin: calculationMode === "markup" ? advanced.effectiveMargin : margin,
      promo,
      cost: calc.cost,
      price: calc.price,
      priceValid: calc.valid,
      recipes,
    });
    if (error) {
      toast.error(error);
      return;
    }
    setSaving(true);
    const payload = {
      user_id: data.userId,
      item_type: mode,
      name: name.trim(),
      description: description.trim() || null,
      target_audience: audience.trim() || null,
      main_benefit: benefit.trim() || null,
      pain_point_solved: pain.trim() || null,
      execution_minutes: totalMinutes,
      labor_cost: round2(calc.labor),
      materials_cost: round2(materials),
      fixed_cost_allocation: round2(calc.fixed),
      total_unit_cost: round2(calc.cost),
      desired_margin_percent: round2(
        calculationMode === "markup" ? advanced.effectiveMargin : margin,
      ),
      platform_tax_percent: tax,
      suggested_price: round2(calc.price),
      promo_sale_price: promo > 0 ? round2(promo) : null,
      is_promo_sale_active: promo > 0,
    };
    const result = editing
      ? await supabase.from("catalog_items").update(payload).eq("id", editing).select().single()
      : await supabase.from("catalog_items").insert(payload).select().single();
    if (result.error || !result.data) {
      toast.error(result.error?.message || "Não foi possível salvar o item.");
      setSaving(false);
      return;
    }
    const itemId = result.data.id;
    if (editing) {
      const removed = await supabase.from("catalog_recipes").delete().eq("catalog_item_id", itemId);
      if (removed.error) toast.error(removed.error.message);
    }
    if (recipes.length) {
      const inserted = await supabase.from("catalog_recipes").insert(
        recipes.map((row) => ({
          catalog_item_id: itemId,
          inventory_item_id: row.inventory_item_id,
          quantity_used: row.quantity_used,
        })),
      );
      if (inserted.error) toast.error(inserted.error.message);
    }
    await client.invalidateQueries({ queryKey: ["business"] });
    toast.success(
      editing
        ? "Item atualizado com seu novo preço."
        : "Item precificado! A esteira já pode vender e divulgar.",
    );
    setSaving(false);
    if (goToCopiloto) {
      void navigate({ to: "/copiloto", search: { itemId } });
    } else {
      reset(mode);
    }
  }

  async function remove(item: BusinessData["catalog"][number]) {
    if (!window.confirm(`Remover ${item.name} do catálogo?`)) return;
    const { error } = await supabase.from("catalog_items").delete().eq("id", item.id);
    if (error) toast.error(error.message);
    else {
      await client.invalidateQueries({ queryKey: ["business"] });
      toast.success("Item removido do catálogo.");
    }
  }

  async function toggleActive(item: BusinessData["catalog"][number], active: boolean) {
    const { error } = await supabase.from("catalog_items").update({ active }).eq("id", item.id);
    if (error) toast.error(error.message);
    else await client.invalidateQueries({ queryKey: ["business"] });
  }

  return (
    <div className="space-y-6">
      <div className="mobile-page-header flex flex-wrap justify-between gap-4 items-start">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold">
            Precificação inteligente<span className="text-primary">.</span>
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Cada insumo, minuto e taxa transformados em um preço que faz sentido.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl border bg-card p-1">
          <Button
            variant={mode === "produto" ? "default" : "ghost"}
            size="sm"
            onClick={() => reset("produto")}
          >
            <Package size={14} /> Criar produto
          </Button>
          <Button
            variant={mode === "servico" ? "default" : "ghost"}
            size="sm"
            onClick={() => reset("servico")}
          >
            <Sparkles size={14} /> Criar serviço
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="surface p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Calculator size={17} className="text-info" />
            <h2 className="section-heading">
              {editing
                ? "Editando item"
                : mode === "produto"
                  ? "Construtor de produto físico"
                  : "Construtor de serviço"}
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="field sm:col-span-2">
              Nome do produto/serviço
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={
                  mode === "produto" ? "Ex.: Caixa de brownies" : "Ex.: Limpeza de pele profunda"
                }
                required
              />
            </label>
          </div>
          <details className="rounded-lg border bg-muted/20 p-3">
            <summary className="cursor-pointer text-[11px] font-medium text-muted-foreground">
              Detalhes para divulgação (opcional)
            </summary>
            <div className="mt-3 grid sm:grid-cols-2 gap-4">
              <label className="field">
                Descrição curta
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="O que o cliente recebe"
                />
              </label>
              <label className="field">
                Público-alvo
                <input
                  value={audience}
                  onChange={(event) => setAudience(event.target.value)}
                  placeholder="Para quem é ideal"
                />
              </label>
              <label className="field">
                Principal benefício
                <input
                  value={benefit}
                  onChange={(event) => setBenefit(event.target.value)}
                  placeholder="O que muda na vida do cliente"
                />
              </label>
              <label className="field">
                Dor que resolve
                <input
                  value={pain}
                  onChange={(event) => setPain(event.target.value)}
                  placeholder="Qual problema esse item elimina"
                />
              </label>
            </div>
          </details>

          <div className="rounded-xl border bg-background p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-sm font-semibold">Ficha técnica · insumos por unidade</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Selecione insumos do estoque e informe a quantidade usada em cada item/receita. O
                  custo usa o preço promocional ativo do insumo.
                </p>
              </div>
              <span className="status info">{money(materials)} em materiais</span>
            </div>
            <div className="mt-4 grid sm:grid-cols-[minmax(0,1fr)_130px_auto] gap-3 items-end">
              <label className="field">
                Insumo do estoque
                <select
                  value={picker.inventory_item_id}
                  onChange={(event) =>
                    setPicker({ ...picker, inventory_item_id: event.target.value })
                  }
                >
                  <option value="">Selecione um insumo do estoque</option>
                  {data.inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — estoque {item.current_stock} {item.unit_type}
                      {item.package_quantity > 1
                        ? ` (${(item.current_stock / item.package_quantity).toFixed(2).replace(".", ",")} emb.)`
                        : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Quantidade usada (
                {data.inventory.find((item) => item.id === picker.inventory_item_id)?.unit_type ||
                  "unidade base"}
                )
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={picker.quantity_used || ""}
                  onChange={(event) =>
                    setPicker({ ...picker, quantity_used: Number(event.target.value) })
                  }
                  placeholder="Ex.: 150"
                />
              </label>
              <Button variant="outline" onClick={addRecipe}>
                <Plus size={15} /> Adicionar insumo
              </Button>
            </div>
            <div className="overflow-x-auto mt-4">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>INSUMO</th>
                    <th>CONSUMO</th>
                    <th>CUSTO UNITÁRIO</th>
                    <th>CUSTO TOTAL</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recipes.map((row) => {
                    const item = data.inventory.find((entry) => entry.id === row.inventory_item_id);
                    const unit = item ? inventoryUnitCost(item) : 0;
                    return (
                      <tr key={row.key}>
                        <td className="text-[11px] font-medium whitespace-nowrap">
                          {item?.name || "Insumo"}
                          {item?.is_promo_active && (
                            <span className="status warning ml-2">Promo</span>
                          )}
                        </td>
                        <td className="text-[11px]">
                          {row.quantity_used} {item?.unit_type}
                        </td>
                        <td className="text-[11px]">
                          {preciseMoney(unit)} / {item?.unit_type}
                        </td>
                        <td className="text-[11px] font-semibold">
                          {money(unit * row.quantity_used)}
                        </td>
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setRecipes((current) =>
                                current.filter((entry) => entry.key !== row.key),
                              )
                            }
                          >
                            <Trash2 size={14} />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                  {!recipes.length && (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-6 text-muted-foreground text-[11px]"
                      >
                        Adicione insumos do estoque para calcular o custo real.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {promoRisks.length > 0 && (
              <div className="mt-4 flex gap-2 rounded-lg bg-warning-soft p-3 text-[11px] text-primary">
                <TriangleAlert size={15} className="shrink-0" />
                <span>
                  Atenção: se{" "}
                  {promoRisks
                    .map(
                      (row) =>
                        data.inventory.find((item) => item.id === row.inventory_item_id)?.name,
                    )
                    .join(", ")}{" "}
                  voltar ao preço normal, seu custo sobe {money(riskValue)}.
                </span>
              </div>
            )}
            {insufficient.length > 0 && (
              <div className="mt-3 flex gap-2 rounded-lg bg-warning-soft p-3 text-[11px] text-primary">
                <TriangleAlert size={15} className="shrink-0" />
                <span>
                  Estoque atual menor que o consumo desta ficha técnica:{" "}
                  {insufficient
                    .map((row) => {
                      const item = data.inventory.find(
                        (entry) => entry.id === row.inventory_item_id,
                      );
                      if (!item) return "insumo";
                      const packs =
                        item.package_quantity > 1
                          ? ` ≈ ${(item.current_stock / item.package_quantity).toFixed(2).replace(".", ",")} emb.`
                          : "";
                      return `${item.name} (usa ${row.quantity_used} ${item.unit_type}; tem ${item.current_stock} ${item.unit_type}${packs})`;
                    })
                    .join(", ")}
                  . A precificação pode ser salva, mas verifique reposição antes de vender.
                </span>
              </div>
            )}
          </div>

          <div className="rounded-xl border bg-background p-4">
            <p className="text-sm font-semibold">Quanto vale seu tempo (mão de obra)</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Calcule sua hora automaticamente a partir do seu pró-labore. Depois aplique no
              produto.
            </p>
            <div className="mt-4 rounded-lg bg-muted/40 p-3 space-y-3">
              <p className="text-[11px] font-medium">Calculadora rápida da sua hora</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="field">
                  Quanto quero ganhar por mês (pró-labore) (R$)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={myProLabore || ""}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setMyProLabore(v);
                      if (myHoursMonth > 0) {
                        const r = v / myHoursMonth;
                        setHourly(Number(r.toFixed(2)));
                        confirm("hourly");
                      }
                    }}
                    placeholder="Ex.: 3000"
                  />
                </label>
                <label className="field">
                  Horas que trabalho por mês
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={myHoursMonth || ""}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setMyHoursMonth(v);
                      if (v > 0) {
                        const r = myProLabore / v;
                        setHourly(Number(r.toFixed(2)));
                        confirm("hourly");
                      }
                    }}
                    placeholder="Ex.: 160"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="status info">Sua hora: {money(autoHourly)}</span>
                <span className="status info">Por minuto: {preciseMoney(autoMinute)}</span>
                <span className="text-[10px] text-muted-foreground">
                  (aplicado automaticamente no cálculo)
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Cálculo: pró-labore ÷ horas/mês = valor da hora (e ÷ 60 = valor por minuto). Não
                duplica o pró-labore: use aqui OU lance como custo fixo.
              </p>
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground">
              Tempo para fazer 1 unidade (o custo entra no preço automaticamente):
            </p>
            <div className="mt-4 grid sm:grid-cols-3 gap-4">
              <label className="field">
                Horas por unidade
                <input
                  type="number"
                  min="0"
                  value={entered.has("hours") ? hours : ""}
                  onChange={(event) => {
                    setHours(Number(event.target.value));
                    if (event.target.value !== "") confirm("hours");
                    else
                      setEntered((current) => {
                        const next = new Set(current);
                        next.delete("hours");
                        return next;
                      });
                  }}
                  placeholder="Ex.: 0"
                />
              </label>
              <label className="field">
                Minutos (além das horas)
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={entered.has("minutes") ? minutes : ""}
                  onChange={(event) => {
                    const raw = Number(event.target.value);
                    setMinutes(Math.min(59, Math.max(0, raw)));
                    if (event.target.value !== "") confirm("minutes");
                    else
                      setEntered((current) => {
                        const next = new Set(current);
                        next.delete("minutes");
                        return next;
                      });
                  }}
                  placeholder="0 a 59"
                />
                <span className="text-[10px] text-muted-foreground">
                  Use 0-59. Ex.: 1h 30min = 1 hora + 30 minutos.
                </span>
              </label>
              <label className="field">
                Quanto vale sua hora (R$)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={entered.has("hourly") || hourly > 0 ? hourly || "" : ""}
                  onChange={(event) => {
                    setHourly(Number(event.target.value));
                    if (event.target.value !== "") confirm("hourly");
                    else
                      setEntered((current) => {
                        const next = new Set(current);
                        next.delete("hourly");
                        return next;
                      });
                  }}
                  placeholder="Ex.: 25,00"
                />
                <span className="text-[10px] text-muted-foreground">
                  Quanto você quer receber por hora de trabalho.
                </span>
              </label>
            </div>
            {data.profile?.pricing_inputs_confirmed && (
              <Button
                className="mt-3"
                size="sm"
                variant="outline"
                onClick={() => {
                  setHourly(data.profile?.hourly_rate ?? 0);
                  confirm("hourly");
                }}
              >
                Usar minha hora salva ({money(data.profile.hourly_rate)})
              </Button>
            )}
            <p className="mt-3 text-[11px] text-muted-foreground">
              Mão de obra calculada: {money(calc.labor)} ({Math.floor(totalMinutes / 60)}h{" "}
              {totalMinutes % 60}min por unidade × {money(hourly)}/hora)
            </p>
          </div>

          <div className="rounded-xl border bg-background p-4 space-y-5">
            <div>
              <p className="text-sm font-semibold">Simulador financeiro</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Ajuste os percentuais para chegar no preço de venda. Se um custo não existe no seu
                caso, deixe em 0.
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3 space-y-3">
              <p className="text-[11px] font-medium">
                Rateio automático de custos fixos (opcional)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="field">
                  Custos fixos do mês (R$)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={monthlyFixedCosts || ""}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setMonthlyFixedCosts(v);
                    }}
                    placeholder="Ex.: aluguel, luz, internet"
                  />
                </label>
                <label className="field">
                  Quantas unidades vende por mês
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={monthlyUnits || ""}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setMonthlyUnits(v);
                    }}
                    placeholder="Ex.: 100"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="status info">
                  Custo fixo/unidade:{" "}
                  {money(monthlyUnits > 0 ? monthlyFixedCosts / monthlyUnits : 0)}
                </span>
                <span className="status info">
                  Rateio: {autoFixedPercent.toFixed(2).replace(".", ",")}%
                </span>
                {monthlyUnits > 0 && (
                  <span className="text-[10px] text-muted-foreground">
                    (aplicado automaticamente no cálculo)
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground">
                Cálculo: custo fixo mensal ÷ unidades vendidas = custo fixo por unidade. O % é
                aplicado sobre (materiais + mão de obra).
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3 text-[11px] text-muted-foreground space-y-1">
              <p>
                <strong className="text-foreground">Como ler:</strong> custo do produto + custos
                fixos + taxas + sua margem = preço sugerido.
              </p>
              <p>
                <strong className="text-foreground">Margem</strong> = % de lucro sobre o preço
                final. <strong className="text-foreground">Markup</strong> = % aplicado sobre o
                custo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={applyKeystone}>
                Usar preço 2x (dobro do custo)
              </Button>
              <button
                type="button"
                className="text-[10px] underline text-muted-foreground"
                onClick={() =>
                  changeCalculationMode(calculationMode === "margem" ? "markup" : "margem")
                }
              >
                {calculationMode === "margem"
                  ? "Usar markup (avançado)"
                  : "Usar margem (recomendado)"}
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-[11px] font-medium">Taxas sobre a venda (impostos/maquininha)</p>
                <span className="status info">Total: {tax.toFixed(2).replace(".", ",")}%</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="field">
                  Imposto (%)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={taxTax || ""}
                    onChange={(e) => setTaxTax(Number(e.target.value))}
                    placeholder="Ex.: 6 (MEI/Simples)"
                  />
                </label>
                <label className="field">
                  Cartão/maquininha (%)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={taxCard || ""}
                    onChange={(e) => setTaxCard(Number(e.target.value))}
                    placeholder="Ex.: 3"
                  />
                </label>
                <label className="field">
                  Comissão/outros (%)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={taxOther || ""}
                    onChange={(e) => setTaxOther(Number(e.target.value))}
                    placeholder="Ex.: 0"
                  />
                </label>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Some tudo que sai de cada venda. Se não paga nada, deixe 0. O total entra no cálculo
                automaticamente.
              </p>
            </div>

            {monthlyUnits <= 0 && (
              <div>
                <div className="flex justify-between text-[11px]">
                  <span className="font-medium">Rateio de custos fixos (%)</span>
                  <span className="text-info font-bold">{fixed.toFixed(2).replace(".", ",")}%</span>
                </div>
                <input
                  aria-label="Rateio de custos fixos"
                  className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  type="number"
                  min="0"
                  step="0.01"
                  value={fixed || ""}
                  onChange={(e) => {
                    setFixed(Number(e.target.value));
                    confirm("fixed");
                  }}
                  placeholder="Ex.: 10 (ou use o rateio automático acima)"
                />
                <p className="mt-1 text-[10px] text-muted-foreground">
                  % sobre (materiais + mão de obra) para despesas fixas. Se não quiser ratear, deixe
                  0.
                </p>
              </div>
            )}

            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-medium">
                  {calculationMode === "margem"
                    ? "Sua margem de lucro (%)"
                    : "Markup sobre o custo (%)"}
                </span>
                <span className="text-info font-bold">
                  {(calculationMode === "margem" ? margin : markup).toFixed(2).replace(".", ",")}%
                </span>
              </div>
              <input
                aria-label={calculationMode === "margem" ? "Margem de lucro" : "Markup"}
                className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm"
                type="number"
                min="0"
                step="0.01"
                value={(calculationMode === "margem" ? margin : markup) || ""}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (calculationMode === "margem") {
                    setMargin(v);
                    confirm("margin");
                  } else {
                    setMarkup(v);
                    confirm("markup");
                  }
                }}
                placeholder={calculationMode === "margem" ? "Ex.: 50" : "Ex.: 100"}
              />
              <Slider
                className="mt-2"
                min={0}
                max={200}
                step={0.5}
                value={[calculationMode === "margem" ? margin : markup]}
                onValueChange={([value]) => {
                  const v = value ?? 0;
                  if (calculationMode === "margem") {
                    setMargin(v);
                    confirm("margin");
                  } else {
                    setMarkup(v);
                    confirm("markup");
                  }
                }}
              />
              <p className="mt-1 text-[10px] text-muted-foreground">
                {calculationMode === "margem"
                  ? "Quanto você quer lucrar sobre o preço final (depois de custos e taxas). Ex.: 50% = metade do preço é seu."
                  : "% sobre o custo. Ex.: 100% = cobrar o dobro do custo."}
              </p>
            </div>
            <label className="field max-w-xs">
              Preço promocional (opcional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={promo || ""}
                onChange={(event) => setPromo(Number(event.target.value))}
                placeholder="Ex.: 39,90"
              />
              <span className="text-[10px] text-muted-foreground">
                Só preencha se for fazer uma oferta. Não pode ficar abaixo do custo.
              </span>
            </label>
            <label className="field max-w-xs">
              Preço promocional de oferta (opcional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={promo || ""}
                onChange={(event) => setPromo(Number(event.target.value))}
                placeholder="Ex.: 39,90"
              />
            </label>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl bg-brand p-6 text-brand-foreground">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-info">
                Resultado da conta
              </p>
              <Check size={16} className="text-info" />
            </div>
            <p className="mt-6 text-2xl font-extrabold">
              {missingInputs || invalidInventory ? "Aguardando informações" : money(calc.price)}
            </p>
            <p className="text-[11px] text-brand-foreground/60">preço de venda sugerido</p>
            <div className="mt-6 space-y-3 text-[11px]">
              {[
                {
                  label: "Materiais",
                  value: materials,
                  source:
                    recipes.length > 0
                      ? `${recipes.length} insumo(s) do estoque na ficha técnica`
                      : "Adicione insumos do estoque na ficha técnica",
                },
                {
                  label: "Mão de obra",
                  value: calc.labor,
                  source:
                    totalMinutes > 0
                      ? `${totalMinutes} min × ${money(hourly)}/hora em Tempo e hora técnica`
                      : "Informe tempo e valor da hora em Tempo e hora técnica",
                },
                {
                  label: "Custos fixos",
                  value: calc.fixed,
                  source: `${effectiveFixed.toFixed(2).replace(".", ",")}% sobre materiais + mão de obra${monthlyUnits > 0 ? " (rateio automático)" : " (manual)"}`,
                },
                {
                  label: "Custo direto total",
                  value: calc.cost,
                  source: "Materiais + mão de obra + custos fixos",
                },
                {
                  label: "Taxas e impostos",
                  value: calc.tax,
                  source: `Imposto ${taxTax.toFixed(2).replace(".", ",")}% + cartão ${taxCard.toFixed(2).replace(".", ",")}% + outros ${taxOther.toFixed(2).replace(".", ",")}% = ${tax.toFixed(2).replace(".", ",")}%`,
                },
                {
                  label: "Lucro líquido real",
                  value: calc.profit,
                  source:
                    calculationMode === "markup"
                      ? `Markup ${markup.toFixed(2).replace(".", ",")}% no Simulador financeiro`
                      : `Margem ${margin.toFixed(2).replace(".", ",")}% no Simulador financeiro`,
                },
              ].map((row) => (
                <div key={row.label} className="border-b border-brand-foreground/10 pb-2">
                  <div className="flex justify-between gap-3">
                    <span className="text-brand-foreground/65">{row.label}</span>
                    <strong className={row.label === "Lucro líquido real" ? "text-primary" : ""}>
                      {money(row.value)}
                    </strong>
                  </div>
                  <p className="mt-1 text-[10px] text-brand-foreground/45">{row.source}</p>
                </div>
              ))}
              {calculationMode === "markup" && (
                <div className="flex justify-between gap-3 border-b border-brand-foreground/10 pb-2">
                  <span className="text-brand-foreground/65">Margem efetiva</span>
                  <strong>{advanced.effectiveMargin.toFixed(2).replace(".", ",")}%</strong>
                </div>
              )}
              {promo > 0 && (
                <div className="flex justify-between gap-3 text-primary">
                  <span>Preço promocional</span>
                  <strong>{money(promo)}</strong>
                </div>
              )}
            </div>
            {!calc.valid && (
              <p className="mt-4 text-[11px] text-primary">
                Ajuste taxas, margem ou markup para obter um preço válido.
              </p>
            )}
            {percentSum >= 100 && (
              <p className="mt-2 text-[11px] text-primary">
                A soma de taxas + margem passou de 100%. Isso dá prejuízo/valor inválido.
              </p>
            )}
            {promo > 0 && breakEvenPrice > 0 && promo < breakEvenPrice && (
              <p className="mt-2 text-[11px] text-primary">
                Promoção abaixo do ponto de equilíbrio ({money(breakEvenPrice)}). Você vai ter
                prejuízo.
              </p>
            )}
            <div className="mt-4 rounded-lg bg-brand-foreground/5 p-3 space-y-2 text-[11px]">
              <div className="flex justify-between">
                <span className="text-brand-foreground/65">Preço mínimo (ponto de equilíbrio)</span>
                <strong>{money(breakEvenPrice)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-foreground/65">Desconto máximo sem prejuízo</span>
                <strong>{maxDiscountPercent.toFixed(1).replace(".", ",")}%</strong>
              </div>
              <div className="pt-1">
                <div className="flex justify-between">
                  <span className="text-brand-foreground/65">Simular desconto</span>
                  <span className="font-medium">{discountSim}%</span>
                </div>
                <Slider
                  className="mt-2"
                  min={0}
                  max={80}
                  step={1}
                  value={[discountSim]}
                  onValueChange={([v]) => setDiscountSim(v ?? 0)}
                />
                <div className="mt-2 flex justify-between text-[10px] text-brand-foreground/65">
                  <span>
                    Preço:{" "}
                    <strong className="text-brand-foreground">{money(simulatedPrice)}</strong>
                  </span>
                  <span>
                    Lucro:{" "}
                    <strong className={simulatedProfit >= 0 ? "text-primary" : "text-destructive"}>
                      {money(simulatedProfit)} ({simulatedMargin.toFixed(1).replace(".", ",")}%)
                    </strong>
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              {saveError && (editing || name.trim() || recipes.length > 0) && (
                <p className="rounded-lg bg-primary/10 px-3 py-2 text-[11px] text-primary">
                  {saveError}
                </p>
              )}
              <Button
                className="w-full"
                disabled={saving || !!saveError}
                onClick={() => void save(true)}
              >
                {saving ? "Salvando..." : "Salvar e ir para o Copiloto"} <ArrowRight size={15} />
              </Button>
              <Button
                variant="ghost"
                className="w-full text-brand-foreground"
                disabled={saving || !!saveError}
                onClick={() => void save(false)}
              >
                Salvar e continuar aqui
              </Button>
            </div>
          </section>
          <section className="surface p-5">
            <h3 className="section-heading">Já precificado</h3>
            <div className="mt-4 space-y-3">
              {data.catalog.map((item) => (
                <div key={item.id} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold">{item.name}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {item.item_type === "produto" ? "Produto" : "Serviço"} · custo{" "}
                        {money(item.total_unit_cost)}
                      </p>
                    </div>
                    <strong className="text-[11px] whitespace-nowrap text-info">
                      {money(
                        item.is_promo_sale_active && item.promo_sale_price
                          ? item.promo_sale_price
                          : item.suggested_price,
                      )}
                    </strong>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Switch
                      aria-label={`Ativar ${item.name}`}
                      checked={item.active}
                      onCheckedChange={(value) => void toggleActive(item, value)}
                    />
                    <span className="text-[10px] text-muted-foreground">
                      {item.active ? "Ativo" : "Inativo"}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${item.name}`}
                      className="ml-auto"
                      onClick={() => editItem(item)}
                    >
                      <Pencil size={13} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => void remove(item)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              ))}
              {!data.catalog.length && (
                <p className="text-[11px] text-muted-foreground">Seu catálogo aparecerá aqui.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
      <RetailPanel data={data} onPrepare={prepareResale} />
      {hasProduction && <ProductionPanel data={data} />}
      <PriceBandsPanel data={data} />
    </div>
  );
}
