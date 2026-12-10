import { Link } from "@tanstack/react-router";
import { CalendarX2, Dumbbell } from "lucide-react";
import { MACRO_BG, MACRO_LABEL } from "@/components/kcal/macro-ring";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { detalleDia, fmt, fmtFechaLarga, type MetasBase, type ModoEntreno } from "@/lib/nutri";

type Comida = { fecha: string; calorias: number | string; proteinas_g: number | string; carbohidratos_g: number | string; grasas_g: number | string };
type Entreno = { id?: string; fecha: string; nombre?: string | null; duracion_min?: number | null; calorias_quemadas: number | string };

export function DetalleDiaSheet({ fecha, onClose, comidas, entrenamientos, metas, modo, umbral, promedioEntreno }: {
  fecha: string | null; onClose: () => void; comidas: Comida[]; entrenamientos: Entreno[];
  metas: MetasBase; modo: ModoEntreno; umbral: number; promedioEntreno: number | null;
}) {
  const mobile = useIsMobile();
  const open = fecha != null;
  const titulo = fecha ? fmtFechaLarga(fecha) : "";
  const d = fecha ? detalleDia(fecha, comidas, entrenamientos, metas, modo, umbral) : null;

  const cuerpo = d && fecha && (
    <div className="space-y-4 px-4 pb-6">
      {d.vacio ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground">
          <CalendarX2 className="size-7 text-primary" />
          <p>No hay comidas ni entrenamientos registrados este día.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              {d.esDiaEntreno ? "Día de entrenamiento" : "Día de descanso"}
            </span>
            <span className="text-sm tabular"><b className="font-display text-lg">{fmt(d.consumidas)}</b> / {fmt(d.meta)} kcal</span>
          </div>

          {d.entrenamientos.length > 0 && (
            <ul className="space-y-1.5">
              {d.entrenamientos.map((e, i) => (
                <li key={e.id ?? i} className="flex items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2 text-sm">
                  <Dumbbell className="size-4 shrink-0" style={{ color: "var(--flame)" }} />
                  <span className="flex-1 truncate">{e.nombre || "Entrenamiento"}</span>
                  {e.duracion_min ? <span className="text-xs text-muted-foreground tabular">{e.duracion_min} min</span> : null}
                  <span className="font-semibold tabular">{fmt(Number(e.calorias_quemadas))} kcal</span>
                </li>
              ))}
            </ul>
          )}

          <ul className="space-y-2.5">
            {d.macros.map((m) => (
              <li key={m.key} className="space-y-1">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${MACRO_BG[m.key]}`} />{MACRO_LABEL[m.key]}</span>
                  <span className="tabular"><b>{fmt(m.g)} g</b> <span className="text-muted-foreground">/ {fmt(m.meta)} g · {fmt(m.pct)} %</span></span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-track">
                  <div className={`h-full rounded-full ${MACRO_BG[m.key]}`} style={{ width: `${m.meta > 0 ? Math.min(100, (m.g / m.meta) * 100) : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>

          {promedioEntreno != null && d.quemadas > 0 && (
            <p className="text-xs text-muted-foreground">Quemaste {fmt(d.quemadas)} kcal; tu promedio en días de entrenamiento es {fmt(promedioEntreno)}.</p>
          )}
        </>
      )}
      <Button asChild className="w-full rounded-full">
        <Link to="/dia/$fecha" params={{ fecha }}>Ver día</Link>
      </Button>
    </div>
  );

  return mobile ? (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>
        <DrawerHeader><DrawerTitle>{titulo}</DrawerTitle></DrawerHeader>
        {cuerpo}
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md rounded-3xl px-0">
        <DialogHeader className="px-4"><DialogTitle>{titulo}</DialogTitle></DialogHeader>
        {cuerpo}
      </DialogContent>
    </Dialog>
  );
}
