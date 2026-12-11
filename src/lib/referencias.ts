/** General adult reference values (not medical advice). Pure: no browser/server deps. */
export const CLAVES_REF = ["fibra_g", "azucares_g", "grasas_saturadas_g", "sodio_mg"] as const;
export type ClaveRef = (typeof CLAVES_REF)[number];

export const TEXTO_REFERENCIAS = "Referencias generales para adultos sanos, no consejo médico.";
export const TEXTO_AZUCARES = "La OMS limita los azúcares libres; la app mide azúcares totales, así que es orientativo.";
export const TEXTO_FALTANTES = "Las comidas sin dato de fibra, azúcares, saturadas o sodio cuentan como 0, así que estos valores pueden quedar por debajo de lo real.";

export const REF_LABEL: Record<ClaveRef, string> = { fibra_g: "Fibra", azucares_g: "Azúcares", grasas_saturadas_g: "Grasas saturadas", sodio_mg: "Sodio" };
export const REF_UNIDAD: Record<ClaveRef, string> = { fibra_g: "g", azucares_g: "g", grasas_saturadas_g: "g", sodio_mg: "mg" };

/** References for a day's effective kcal goal. */
export function referencias(kcal: number): Record<ClaveRef, number> {
  const k = Math.max(0, Number(kcal) || 0);
  return { sodio_mg: 2000, grasas_saturadas_g: Math.round((k * 0.1) / 9), azucares_g: Math.round((k * 0.1) / 4), fibra_g: 25 };
}

export type Limite = { valor: number; tipo: "min" | "max"; esReferencia: boolean };

/** Own goal (>0) wins; 0/empty means "use the general reference". Fiber is a minimum, the rest maximums. */
export function limiteNutriente(clave: ClaveRef, metaPropia: number | string | null | undefined, kcal: number): Limite {
  const propia = Number(metaPropia) || 0;
  const tipo = clave === "fibra_g" ? "min" : "max";
  return propia > 0 ? { valor: propia, tipo, esReferencia: false } : { valor: referencias(kcal)[clave], tipo, esReferencia: true };
}

/** Bar progress and neutral text. Sugars over a reference never get an excess text. */
export function estadoNutriente(clave: ClaveRef, valor: number, l: Limite): { progreso: number; etiqueta: string; texto: string | null } {
  const progreso = l.valor > 0 ? Math.min(Math.max(valor, 0) / l.valor, 1) : 0;
  const etiqueta = !l.esReferencia ? (l.tipo === "min" ? "Tu mínimo" : "Tu meta") : clave === "azucares_g" ? "Referencia orientativa" : l.tipo === "min" ? "Referencia mínima" : "Referencia";
  let texto: string | null = null;
  if (l.tipo === "max" && valor > l.valor) {
    if (!l.esReferencia) texto = "Por encima de tu meta";
    else if (clave !== "azucares_g") texto = "Por encima de la referencia";
  }
  return { progreso, etiqueta, texto };
}

/** Only the 4 optional-limit columns, computed from the given kcal (rest goal). */
export function filaReferencias(kcal: number): Record<ClaveRef, number> {
  const r = referencias(kcal);
  return { fibra_g: r.fibra_g, azucares_g: r.azucares_g, grasas_saturadas_g: r.grasas_saturadas_g, sodio_mg: r.sodio_mg };
}

/** True when the "use references" button must confirm before replacing own limits. */
export function requiereConfirmarReferencias(metas: Partial<Record<ClaveRef, number | string | null>>): boolean {
  return CLAVES_REF.some((k) => (Number(metas[k]) || 0) > 0);
}

/** Average limits of exactly the registered days, each with its effective kcal goal. */
export function limitePromedio(clave: ClaveRef, metaPropia: number | string | null | undefined, kcalDias: number[]): Limite {
  const base = limiteNutriente(clave, metaPropia, kcalDias[0] ?? 0);
  return { ...base, valor: kcalDias.length ? kcalDias.reduce((s, k) => s + limiteNutriente(clave, metaPropia, k).valor, 0) / kcalDias.length : base.valor };
}
