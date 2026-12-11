import { fmt } from "@/lib/nutri";
import { estadoNutriente, REF_LABEL, REF_UNIDAD, type ClaveRef, type Limite } from "@/lib/referencias";

export function ReferenciaBar({ clave, valor, limite }: { clave: ClaveRef; valor: number; limite: Limite }) {
  const e = estadoNutriente(clave, valor, limite);
  const unidad = REF_UNIDAD[clave];
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{REF_LABEL[clave]}</span>
        <span className="text-xs tabular text-muted-foreground"><strong className="text-foreground">{fmt(valor, unidad === "mg" ? 0 : 1)}</strong> / {fmt(limite.valor, 1)} {unidad}</span>
      </div>
      <div role="progressbar" aria-label={REF_LABEL[clave]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(e.progreso * 100)} className="h-2 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full transition-[width]" style={{ width: `${e.progreso * 100}%`, background: `var(--ref-${clave})` }} />
      </div>
      <div className="flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground">
        <span>{e.etiqueta} · {limite.tipo === "min" ? "Mínimo" : "Máximo"} {fmt(limite.valor, 1)} {unidad}</span>
        {e.texto && <span>{e.texto}</span>}
      </div>
    </div>
  );
}
