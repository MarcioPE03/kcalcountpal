import { Card } from "./layout";
import { ReferenciaBar } from "./referencia-bar";
import type { Comida, Metas } from "@/lib/data";
import { fmt, promediosNutrientes, proteinaSemanal } from "@/lib/nutri";
import { CLAVES_REF, limitePromedio, TEXTO_AZUCARES, TEXTO_FALTANTES, TEXTO_REFERENCIAS } from "@/lib/referencias";

export function OtrosNutrientes({ dias, comidas, metas, kcalDias, proteinaDias, semanal }: { dias: string[]; comidas: Comida[]; metas: Metas; kcalDias: number[]; proteinaDias: number[]; semanal: boolean }) {
  const p = promediosNutrientes(dias, comidas);
  const kcalRegistradas = p.fechas.map((f) => kcalDias[dias.indexOf(f)] ?? Number(metas.calorias));
  const proteina = semanal ? proteinaSemanal(dias, comidas, proteinaDias) : null;
  return (
    <Card className="space-y-4">
      <div><h2 className="font-bold">Otros nutrientes</h2><p className="text-xs text-muted-foreground">Promedio diario · {p.dias} {p.dias === 1 ? "día con comidas" : "días con comidas"}</p></div>
      {p.dias ? CLAVES_REF.map((k) => <ReferenciaBar key={k} clave={k} valor={p.valores[k]} limite={limitePromedio(k, metas[k], kcalRegistradas)} />) : <p className="py-4 text-center text-sm text-muted-foreground">Cuando registres comidas, vas a ver tus promedios acá.</p>}
      {proteina && <p className="rounded-xl bg-muted p-3 text-sm">Tu proteína promedio fue {fmt(proteina.gramos)} g ({fmt(proteina.pct)} % de tu meta).</p>}
      <div className="space-y-2 text-xs text-muted-foreground"><p>Valores estimados: las fotos dan aproximaciones.</p><p>{TEXTO_FALTANTES}</p><p>{TEXTO_AZUCARES}</p><p>{TEXTO_REFERENCIAS}</p></div>
    </Card>
  );
}
