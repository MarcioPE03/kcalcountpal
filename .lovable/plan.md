# Mejoras en Progreso › Estadísticas

No se borran ni modifican datos. Sin cambios en la base: todo sale de comidas, entrenamientos, metas y perfil existentes.

## 1. Tarjeta "Calorías quemadas" (debajo de "Ingesta de calorías")
- Usa el mismo selector Semana/Mes y período.
- Resumen arriba: total quemado del período, días de entrenamiento y promedio de kcal por día de entrenamiento.
- Barras por día en color "llama" (nuevo token propio, distinto de macros y del coral de exceso); días sin entrenamiento quedan vacíos.
- Estado vacío amable: "Todavía no registraste entrenamientos en este período."

## 2. Marca de llama en "Ingesta de calorías"
- Ícono chico de llama sobre la barra de los días con entrenamiento. No cambia alturas ni la línea escalonada del límite.

## 3. Dona "Quemadas por tipo"
- Kcal agrupadas por nombre normalizado (sin acentos, mayúsculas ni espacios sobrantes; se muestra el nombre tal como lo escribiste la primera vez).
- 5 mayores + "Otros", leyenda con kcal y %. Paleta de categorías.

## 4. Hoja de detalle del día
- Tocar una barra de "Ingesta de calorías", "Calorías quemadas" o "Ingesta nutricional" abre un panel inferior en el teléfono o una ventana en escritorio con:
  - Fecha (ej. "Lunes 7 de diciembre") y tipo de día: Descanso / Entrenamiento.
  - Kcal consumidas vs meta de ese día.
  - Entrenamientos: nombre, minutos, kcal.
  - Proteínas, carbohidratos y grasas en gramos sumados desde las comidas, con su % de las kcal y la meta en gramos de ese tipo de día.
  - Si el período tiene 3 o más días de entrenamiento: "Quemaste X kcal; tu promedio en días de entrenamiento es Y". Sin rojo ni juicios.
  - Botón "Ver día" que abre el detalle de ese día.
- Cada día tiene un área tocable de al menos 44 px de alto (también en la vista mensual), y la barra elegida queda resaltada (las demás se atenúan).

## 5. Una sola porción "Otros" en "Calorías por categoría"
- 5 categorías mayores sin contar "Otros"; todo lo demás, incluida la categoría "Otros", va en una única porción "Otros" (se elimina "Otras").
- Si "Otros" original supera el 25 % del período, texto chico: "Muchas comidas no tienen categoría; podés asignarla editando el ingrediente."

## 6. Fechas
- Todo en hora de Buenos Aires con los ayudantes existentes, sin `toISOString()`.

## Detalles técnicos
- `entrenamientosRangoQuery` amplía el select a `id, fecha, nombre, duracion_min, calorias_quemadas` (misma clave de consulta, ya invalidada por `invalidarDia`).
- Lógica pura nueva en `src/lib/nutri.ts`:
  - `normalizarNombreEntreno(s)`; `quemadasPorTipo(ents, n=5)` → top + "Otros".
  - `resumenQuemadas(dias, ents)` → `{ porDia, total, diasEntreno, promedioEntreno }` (días con >0 kcal).
  - `topCategorias` reemplazada para excluir "Otros" del ranking, fusionarlo en una única fila "Otros" y devolver `pctOtrosOriginal`.
  - `detalleDia(fecha, comidas, ents, metas, modo, umbral)` → usa `metasParaDia` para tipo de día y metas; gramos sumados de los campos de las comidas (no derivados de kcal); % de kcal con 4/4/9.
- UI: `estadisticas-tab.tsx` con `selected` (fecha), `onClick` en `Bar`/`Cell` más capa transparente de ancho completo por día (≥44 px de alto); nuevo componente `DetalleDiaSheet` (Drawer móvil / Dialog escritorio, mismo patrón que `IngredienteSheet`); `LabelList` con ícono de llama.
- Token CSS `--flame` (claro y oscuro) en `src/styles.css`.
- Tests (en `progreso.test.ts`): sin "Otros"/"Otras" duplicados y aviso >25 %; suma de quemadas por día; normalización de nombres; tipo de día de la hoja = `metasParaDia`; gramos de la hoja salen de las comidas aunque las kcal no coincidan; promedio por día de entrenamiento.
