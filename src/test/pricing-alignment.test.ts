import { describe, expect, it } from "vitest";
import { defaultFiscalSettings } from "@/lib/management";
import { fixedAllocationPercent, inventoryInputError, inventoryUnitCost, priceCalculation, suggestedHourlyRate } from "@/lib/mestrra";

describe("estoque e precificação alinhados", () => {
  it("multiplica o custo por grama sem arredondar antes do consumo", () => {
    const item = { regular_price: 7.5, promo_price: null, package_quantity: 395, is_promo_active: false };
    expect(inventoryUnitCost(item) * 395).toBeCloseTo(7.5, 12);
    expect(inventoryUnitCost(item) * 150).toBeCloseTo(2.848101265822785, 12);
  });
  it("usa o mesmo custo por ml no estoque e na ficha técnica", () => {
    const item = { regular_price: 20, promo_price: 15, package_quantity: 1000, is_promo_active: true };
    expect(inventoryUnitCost(item) * 250).toBe(3.75);
    expect(inventoryUnitCost(item, true) * 250).toBe(5);
    expect(inventoryUnitCost({ ...item, is_promo_active: false }) * 250).toBe(5);
  });
  it("não permite promoção ativa sem preço e embalagem sem quantidade", () => {
    const input = { regular: 20, promo: 0, quantity: 1000, stock: 2000, active: true, unit: "ml" };
    expect(inventoryInputError(input)).not.toBeNull();
    expect(inventoryInputError({ ...input, active: false, quantity: 0 })).not.toBeNull();
    expect(inventoryInputError({ ...input, promo: 15 })).toBeNull();
  });
  it("mantém o rateio e a mão de obra ao reabrir um item salvo", () => {
    const original = priceCalculation(100, 90, 40, 10, 5, 30);
    expect(original.labor).toBe(60);
    expect(original.fixed).toBe(16);
    const restored = priceCalculation(100, 90, 40, fixedAllocationPercent(100, 60, 16), 5, 30);
    expect(restored.cost).toBe(176);
    expect(restored.price).toBeCloseTo(original.price, 12);
    expect(fixedAllocationPercent(100, 0, 0)).toBe(0);
  });
  it("sugere hora somente a partir da meta e das horas informadas", () => {
    expect(suggestedHourlyRate(6000, 120)).toBe(50);
    expect(suggestedHourlyRate(6000, 0)).toBeNull();
  });
  it("não presume taxas ou rateio financeiros", () => {
    expect(defaultFiscalSettings().defaultTaxPercent).toBe(0);
    expect(defaultFiscalSettings().serviceTaxPercent).toBe(0);
    expect(defaultFiscalSettings().fixedCostPercent).toBe(0);
  });
});