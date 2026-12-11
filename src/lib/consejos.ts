/** Daily tips for Hoy. Pure: no browser/server deps. Never about eating less; no alarm tone. */
import { referencias, limiteNutriente } from "./referencias";

export type Candidato = { clave: string; nombre: string; calorias: number; proteinas: number; origen: "favorito" | "reciente"; id: string };
export type Consejo =
  | { tipo: "proteina_baja"; texto: string; sugerencias: Candidato[] }
  | { tipo: "proteina_ok"; texto: string }
  | { tipo: "fibra_baja"; texto: string }
  | { tipo: "sodio_alto"; texto: string };

const r1 = (n: number) => Math.round(n);

/** Up to n meals with ≥10 g protein, not logged today, fitting remaining kcal, ranked by protein per kcal. */
export function sugerenciasProteina(cands: Candidato[], kcalRestantes: number, clavesHoy: Set<string>, n = 2): Candidato[] {
  if (kcalRestantes <= 0) return [];
  const vistos = new Set<string>();
  return cands
    .filter((c) => c.proteinas >= 10 && c.calorias > 0 && c.calorias <= kcalRestantes && !clavesHoy.has(c.clave))
    .filter((c) => (vistos.has(c.clave) ? false : (vistos.add(c.clave), true)))
    .sort((a, b) => b.proteinas / b.calorias - a.proteinas / a.calorias)
    .slice(0, n);
}

export function consejosDia(x: {
  hora: number; // decimal local hour in Buenos Aires, e.g. 16.5
  comidas: number;
  descartado: boolean;
  totales: { proteinas: number; fibra: number; sodio_mg: number };
  metas: { calorias: number; proteinas_g: number; fibra_g?: number | string | null; sodio_mg?: number | string | null };
  kcalRestantes: number;
  candidatos: () => Candidato[]; // lazy: only evaluated when the 16:00 rule fires
  clavesHoy: Set<string>;
}): Consejo | null {
  if (x.descartado || x.comidas < 1) return null;
  const metaP = Number(x.metas.proteinas_g) || 0;
  const p = x.totales.proteinas;
  if (x.hora >= 16 && metaP > 0 && p < metaP * 0.6) {
    return {
      tipo: "proteina_baja",
      texto: `Llevás ${r1(p)} g de proteína; te faltan ${r1(metaP - p)} g.`,
      sugerencias: sugerenciasProteina(x.candidatos(), x.kcalRestantes, x.clavesHoy),
    };
  }
  if (metaP > 0 && p >= metaP) return { tipo: "proteina_ok", texto: `¡Llegaste a tu meta de proteína! Llevás ${r1(p)} g.` };
  const fib = limiteNutriente("fibra_g", x.metas.fibra_g, x.metas.calorias);
  if (x.hora >= 19 && x.comidas >= 3 && x.totales.fibra < fib.valor * 0.5) {
    return { tipo: "fibra_baja", texto: `Según lo que registraste, llevás ${r1(x.totales.fibra)} g de fibra; la referencia mínima es ${r1(fib.valor)} g.` };
  }
  const sod = limiteNutriente("sodio_mg", x.metas.sodio_mg, x.metas.calorias);
  if (x.totales.sodio_mg > sod.valor) {
    return { tipo: "sodio_alto", texto: `Hoy llevás ${r1(x.totales.sodio_mg)} mg de sodio, por encima de ${sod.esReferencia ? "la referencia" : "tu meta"} de ${r1(sod.valor)} mg.` };
  }
  return null;
}

/** Storage key for "tips dismissed today". */
export const claveDescarte = (userId: string, fecha: string) => `kcp:consejos-descartados:${userId}:${fecha}`;

type Store = { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void };
/** Reads dismissal safely; a broken storage never breaks Hoy. */
export function leerDescarte(store: Store | undefined | null, userId: string, fecha: string): boolean {
  try { return store?.getItem(claveDescarte(userId, fecha)) === "1"; } catch { return false; }
}
export function guardarDescarte(store: Store | undefined | null, userId: string, fecha: string): void {
  try { store?.setItem(claveDescarte(userId, fecha), "1"); } catch { /* ignore */ }
}

export { referencias };
