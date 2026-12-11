import { describe, expect, it } from "vitest";
import { estadoNutriente, filaReferencias, limiteNutriente, limitePromedio, referencias, requiereConfirmarReferencias } from "./referencias";
import { consejosDia, guardarDescarte, leerDescarte, sugerenciasProteina, type Candidato } from "./consejos";
import { promediosNutrientes, proteinaSemanal } from "./nutri";

describe("referencias", () => {
  it("1.500 y 1.700 kcal", () => {
    expect(referencias(1500)).toEqual({ sodio_mg: 2000, grasas_saturadas_g: 17, azucares_g: 38, fibra_g: 25 });
    expect(referencias(1700)).toMatchObject({ grasas_saturadas_g: 19, azucares_g: 43 });
  });
  it("fibra es mínimo; el resto máximo", () => {
    expect(limiteNutriente("fibra_g", 0, 2000).tipo).toBe("min");
    for (const k of ["azucares_g", "grasas_saturadas_g", "sodio_mg"] as const) expect(limiteNutriente(k, 0, 2000).tipo).toBe("max");
    expect(estadoNutriente("fibra_g", 40, limiteNutriente("fibra_g", 0, 2000)).texto).toBeNull();
  });
  it("límite 0 usa la referencia; propio la reemplaza", () => {
    expect(limiteNutriente("sodio_mg", 0, 2000)).toEqual({ valor: 2000, tipo: "max", esReferencia: true });
    expect(limiteNutriente("sodio_mg", 1500, 2000)).toEqual({ valor: 1500, tipo: "max", esReferencia: false });
  });
  it("azúcares sin texto de exceso con referencia; con meta propia sí", () => {
    const e = estadoNutriente("azucares_g", 90, limiteNutriente("azucares_g", null, 1500));
    expect(e.texto).toBeNull();
    expect(e.etiqueta).toBe("Referencia orientativa");
    expect(estadoNutriente("azucares_g", 90, limiteNutriente("azucares_g", 50, 1500)).texto).toBe("Por encima de tu meta");
    expect(estadoNutriente("sodio_mg", 2500, limiteNutriente("sodio_mg", 0, 1500)).texto).toBe("Por encima de la referencia");
  });
  it("usar referencias escribe solo las 4 columnas y pide confirmación con límites propios", () => {
    expect(Object.keys(filaReferencias(1800)).sort()).toEqual(["azucares_g", "fibra_g", "grasas_saturadas_g", "sodio_mg"]);
    expect(requiereConfirmarReferencias({ fibra_g: 0, sodio_mg: null })).toBe(false);
    expect(requiereConfirmarReferencias({ fibra_g: 30 })).toBe(true);
  });
});

const cand = (clave: string, calorias: number, proteinas: number): Candidato => ({ clave, nombre: clave, calorias, proteinas, origen: "favorito", id: clave });
const base = {
  comidas: 3, descartado: false, kcalRestantes: 800, clavesHoy: new Set<string>(),
  totales: { proteinas: 40, fibra: 20, sodio_mg: 1000 },
  metas: { calorias: 2000, proteinas_g: 120 },
  candidatos: () => [cand("pollo", 300, 40), cand("yogur", 150, 15)],
};

describe("consejos", () => {
  it("proteína baja solo desde las 16", () => {
    expect(consejosDia({ ...base, hora: 15 })).toBeNull();
    const c = consejosDia({ ...base, hora: 16 });
    expect(c?.tipo).toBe("proteina_baja");
    expect(c?.texto).toBe("Llevás 40 g de proteína; te faltan 80 g.");
  });
  it("proteína al 100 %: positivo", () => {
    expect(consejosDia({ ...base, hora: 10, totales: { ...base.totales, proteinas: 120 } })?.tipo).toBe("proteina_ok");
  });
  it("fibra baja desde las 19 y con 3 comidas", () => {
    const t = { proteinas: 100, fibra: 10, sodio_mg: 0 };
    expect(consejosDia({ ...base, hora: 18, totales: t })).toBeNull();
    expect(consejosDia({ ...base, hora: 19, totales: t })?.texto).toBe("Según lo que registraste, llevás 10 g de fibra; la referencia mínima es 25 g.");
    expect(consejosDia({ ...base, hora: 20, comidas: 2, totales: t })).toBeNull();
  });
  it("sodio por encima", () => {
    expect(consejosDia({ ...base, hora: 10, totales: { proteinas: 100, fibra: 30, sodio_mg: 2500 } })?.tipo).toBe("sodio_alto");
  });
  it("sin comidas o descartado: nada", () => {
    expect(consejosDia({ ...base, hora: 17, comidas: 0 })).toBeNull();
    expect(consejosDia({ ...base, hora: 17, descartado: true })).toBeNull();
  });
  it("sugerencias excluyen <10 g, registradas hoy y las que no entran", () => {
    const s = sugerenciasProteina([cand("a", 100, 9), cand("b", 200, 30), cand("c", 900, 80), cand("d", 100, 20)], 500, new Set(["d"]));
    expect(s.map((x) => x.clave)).toEqual(["b"]);
    expect(sugerenciasProteina([cand("b", 200, 30)], 0, new Set())).toEqual([]);
  });
  it("descartar oculta hasta el día siguiente; falla de storage no rompe", () => {
    const m = new Map<string, string>();
    const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    guardarDescarte(store, "u", "2026-12-10");
    expect(leerDescarte(store, "u", "2026-12-10")).toBe(true);
    expect(leerDescarte(store, "u", "2026-12-11")).toBe(false);
    const roto = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(() => guardarDescarte(roto, "u", "d")).not.toThrow();
    expect(leerDescarte(roto, "u", "d")).toBe(false);
  });
});

describe("promedios", () => {
  it("solo días con comidas", () => {
    const comidas = [
      { fecha: "d1", fibra_g: 20, azucares_g: 30, grasas_saturadas_g: 10, sodio_mg: 1000, proteinas_g: 100 },
      { fecha: "d3", fibra_g: 10, azucares_g: 10, grasas_saturadas_g: 20, sodio_mg: 3000, proteinas_g: 50 },
    ];
    const p = promediosNutrientes(["d1", "d2", "d3"], comidas);
    expect(p.dias).toBe(2);
    expect(p.valores.fibra_g).toBe(15);
    expect(p.valores.sodio_mg).toBe(2000);
    const s = proteinaSemanal(["d1", "d2", "d3"], comidas, [100, 200, 150]);
    expect(s).toEqual({ gramos: 75, pct: 60 });
  });
});


describe("límites promedio por tipo de día", () => {
  it("promedia referencias de descanso y entrenamiento solo de días registrados", () => {
    expect(limitePromedio("grasas_saturadas_g", 0, [1500, 1700])).toEqual({ valor: 18, tipo: "max", esReferencia: true });
    expect(limitePromedio("azucares_g", null, [1500, 1700]).valor).toBe(40.5);
  });
  it("un límite propio queda fijo aunque cambien las calorías efectivas", () => {
    expect(limitePromedio("grasas_saturadas_g", 15, [1500, 2500])).toEqual({ valor: 15, tipo: "max", esReferencia: false });
  });
  it("un período vacío no divide por cero", () => {
    expect(limitePromedio("fibra_g", 0, []).valor).toBe(25);
    expect(promediosNutrientes(["d1"], []).dias).toBe(0);
    expect(proteinaSemanal(["d1"], [], [120])).toBeNull();
  });
});
