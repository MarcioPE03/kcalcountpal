import { describe, expect, it } from "vitest";
import { detalleDia, metasParaDia, normalizarNombreEntreno, pctOtrosOriginal, quemadasPorTipo, resumenQuemadas, topCategorias } from "./nutri";

const metas = { calorias: 2000, proteinas_g: 100, carbohidratos_g: 250, grasas_g: 60,
  calorias_entreno: 2500, proteinas_g_entreno: 150, carbohidratos_g_entreno: 300, grasas_g_entreno: 70 };
const dias = ["2026-12-07", "2026-12-08", "2026-12-09"];

describe("categorías sin Otros duplicado", () => {
  it("Otros original se funde con el resto en una sola porción", () => {
    const t = topCategorias({ Otros: 400, a: 100, b: 90, c: 80, d: 70, e: 60, f: 50 }, 5);
    const n = t.map((x) => x.nombre);
    expect(n).toEqual(["a", "b", "c", "d", "e", "Otros"]);
    expect(n.filter((x) => x === "Otros" || x === "Otras")).toHaveLength(1);
    expect(t[5]!.kcal).toBe(450);
  });
  it("aviso cuando Otros supera 25 %", () => {
    expect(pctOtrosOriginal({ Otros: 30, a: 70 })).toBe(30);
  });
});

describe("quemadas", () => {
  it("suma kcal quemadas por día", () => {
    const r = resumenQuemadas(dias, [{ fecha: dias[0]!, calorias_quemadas: 200 }, { fecha: dias[0]!, calorias_quemadas: "150" }, { fecha: dias[2]!, calorias_quemadas: 300 }], "sumar_quemadas", 0);
    expect(r.porDia.map((d) => d.kcal)).toEqual([350, 0, 300]);
    expect(r.total).toBe(650);
    expect(r.diasEntreno).toBe(2);
    expect(r.promedioEntreno).toBe(325);
  });
  it("100 kcal con umbral 200: suma al total, es Descanso y no cuenta como día de entrenamiento", () => {
    const ents = [{ fecha: dias[0]!, calorias_quemadas: 100 }, { fecha: dias[1]!, calorias_quemadas: 400 }];
    const r = resumenQuemadas(dias, ents, "por_tipo_dia", 200);
    expect(r.total).toBe(500);
    expect(r.diasEntreno).toBe(1);
    expect(r.promedioEntreno).toBe(400);
    const d = detalleDia(dias[0]!, [], ents, metas, "por_tipo_dia", 200);
    expect(d.esDiaEntreno).toBe(false);
    expect(d.entrenamientos).toHaveLength(1);
  });
  it("normaliza nombres", () => {
    expect(normalizarNombreEntreno("  Natación   Libre ")).toBe("natacion libre");
    const t = quemadasPorTipo([{ fecha: "x", nombre: "Natación", calorias_quemadas: 100 }, { fecha: "x", nombre: " natacion ", calorias_quemadas: 50 }]);
    expect(t).toHaveLength(1);
    expect(t[0]).toMatchObject({ nombre: "Natación", kcal: 150, pct: 100 });
  });
  it("dona con total 0 queda vacía", () => {
    expect(quemadasPorTipo([])).toEqual([]);
    expect(quemadasPorTipo([{ fecha: "x", nombre: "a", calorias_quemadas: 0 }])).toEqual([]);
  });
});

describe("hoja de detalle", () => {
  it("tipo de día coincide con metasParaDia y usa sus metas", () => {
    const ents = [{ fecha: dias[1]!, calorias_quemadas: 400 }];
    const d = detalleDia(dias[1]!, [], ents, metas, "por_tipo_dia", 200);
    const m = metasParaDia({ metas, modo: "por_tipo_dia", umbral: 200, quemadasDelDia: 400, hayEntrenamiento: true });
    expect(d.esDiaEntreno).toBe(m.esDiaEntreno);
    expect(d.meta).toBe(2500);
    expect(d.macros[0]!.meta).toBe(150);
  });
  it("gramos salen de las comidas, no de las kcal", () => {
    const d = detalleDia(dias[0]!, [{ fecha: dias[0]!, calorias: 999, proteinas_g: 30, carbohidratos_g: 50, grasas_g: 10 }], [], metas, "fija", 0);
    expect(d.macros.map((x) => x.g)).toEqual([30, 50, 10]);
    expect(d.macros[0]!.pct).toBeCloseTo((120 / 410) * 100);
  });
  it("día vacío sin errores", () => {
    const d = detalleDia("2026-12-12", [], [], metas, "por_tipo_dia", 0);
    expect(d.vacio).toBe(true);
    expect(d.macros.every((x) => x.pct === 0)).toBe(true);
  });
});
