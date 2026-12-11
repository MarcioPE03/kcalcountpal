import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { Card } from "./layout";
import { favoritosQuery, recientesQuery, type Comida } from "@/lib/data";
import { consejosDia, guardarDescarte, leerDescarte, type Candidato } from "@/lib/consejos";
import { claveComida } from "@/lib/mis-comidas";
import { horaLocal, type MetasBase, type Nutrientes } from "@/lib/nutri";

export function ConsejoHoy({ userId, fecha, comidas, totales, metas, restantes }: { userId: string; fecha: string; comidas: Comida[]; totales: Nutrientes; metas: MetasBase & { fibra_g?: number | null; sodio_mg?: number | null }; restantes: number }) {
  const [descartado, setDescartado] = useState(false);
  const [hora, setHora] = useState<number | null>(null);
  useEffect(() => {
    try { setDescartado(leerDescarte(window.localStorage, userId, fecha)); } catch { setDescartado(false); }
    setHora(horaLocal());
    const actualizar = () => setHora(horaLocal());
    const reloj = window.setInterval(actualizar, 60000);
    window.addEventListener("focus", actualizar);
    document.addEventListener("visibilitychange", actualizar);
    return () => { window.clearInterval(reloj); window.removeEventListener("focus", actualizar); document.removeEventListener("visibilitychange", actualizar); };
  }, [userId, fecha]);
  const buscar = hora != null && hora >= 16 && comidas.length > 0 && !descartado && Number(metas.proteinas_g) > 0 && totales.proteinas < Number(metas.proteinas_g) * 0.6 && restantes > 0;
  const favoritos = useQuery({ ...favoritosQuery(), enabled: buscar });
  const recientes = useQuery({ ...recientesQuery(), enabled: buscar });
  const candidatos = (): Candidato[] => [
    ...(favoritos.data ?? []).map((f): Candidato => ({ clave: f.clave, nombre: f.nombre, calorias: Number(f.calorias), proteinas: Number(f.proteinas_g), origen: "favorito", id: f.id })),
    ...(recientes.data ?? []).map((f): Candidato => ({ clave: claveComida(f.nombre, f.calorias), nombre: f.nombre, calorias: Number(f.calorias), proteinas: Number(f.proteinas_g), origen: "reciente", id: f.id })),
  ];
  const consejo = hora == null ? null : consejosDia({ hora, comidas: comidas.length, descartado, totales, metas: { calorias: Number(metas.calorias), proteinas_g: Number(metas.proteinas_g), fibra_g: metas.fibra_g ?? null, sodio_mg: metas.sodio_mg ?? null }, kcalRestantes: restantes, candidatos, clavesHoy: new Set(comidas.map((c) => claveComida(c.nombre, c.calorias))) });
  if (!consejo) return null;
  return (
    <Card className="mt-4 bg-primary-soft/40">
      <div className="flex items-start gap-2"><Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" /><div className="min-w-0 flex-1"><h2 className="text-sm font-semibold">Un consejo para hoy</h2><p className="mt-1 text-sm">{consejo.texto}</p></div>
        <button aria-label="Descartar consejos por hoy" className="-mr-2 -mt-2 rounded-full p-2 text-muted-foreground" onClick={() => { setDescartado(true); try { guardarDescarte(window.localStorage, userId, fecha); } catch { /* Storage can be disabled. */ } }}><X className="size-4" /></button>
      </div>
      {consejo.tipo === "proteina_baja" && consejo.sugerencias.length > 0 && <div className="mt-3 space-y-2">{consejo.sugerencias.map((s) => <Link key={s.clave} to="/agregar/mis-comidas" search={{ tab: s.origen === "favorito" ? "favoritos" : "recientes", fecha, seleccionar: s.clave }} className="block rounded-xl bg-card px-3 py-2 text-sm"><span className="font-medium">{s.nombre}</span><span className="mt-0.5 block text-xs text-muted-foreground">{s.proteinas} g de proteína · {s.calorias} kcal</span></Link>)}</div>}
    </Card>
  );
}
