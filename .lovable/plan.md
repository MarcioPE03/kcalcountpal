# Referencias de nutrientes y consejos

No se borran datos ni se modifican metas existentes. Único cambio en la base: un interruptor nuevo en el perfil.

## 1. Referencias (un solo archivo puro)
- Sodio: máximo 2.000 mg.
- Grasas saturadas: máximo 10 % de las kcal ÷ 9.
- Azúcares: referencia máxima 10 % de las kcal ÷ 4, con la aclaración "La OMS limita los azúcares libres; la app mide azúcares totales, así que es orientativo."
- Fibra: mínimo 25 g.
- Las kcal usadas son la meta efectiva del día (descanso o entrenamiento).
- Texto fijo: "Referencias generales para adultos sanos, no consejo médico."

## 2. "Ver todos los nutrientes" (detalle del día)
- Saturadas, fibra, azúcares y sodio sin meta propia (0 o vacía): se muestra la referencia con etiqueta "Referencia" y su barra. Con meta propia, se usa esa.
- Fibra se muestra como mínimo a alcanzar ("Mínimo 25 g"); las otras tres como máximo.
- Al superar un máximo: barra llena en su color y texto neutro "Por encima de la referencia" (o "de tu meta"). Sin rojo.
- Perfil › Otros límites: botón "Usar referencias como mis metas" que guarda solo esas 4 columnas (calculadas con tu meta de descanso), sin tocar calorías, macros ni porcentajes.

## 3. Estadísticas: tarjeta "Otros nutrientes"
- Promedio diario del período, solo días con comidas, de fibra, azúcares, saturadas y sodio contra su referencia o meta (la de cada día según su tipo), con barra y texto neutro.
- Nota fija: "Valores estimados: las fotos dan aproximaciones." Estado vacío amable.
- Línea en la vista Semana: "Tu proteína promedio fue X g (Y % de tu meta)".

## 4. Consejos en Hoy
- Tarjeta discreta, solo si la fecha es hoy, hay al menos una comida y "Mostrar consejos" está activado. Uno a la vez, con botón para descartarlo por el resto del día.
- Reglas, en este orden de prioridad:
  1. Desde las 16:00, proteína < 60 % de la meta: "Llevás X g de proteína; te faltan Y g", más hasta 2 sugerencias de tus Favoritos o Recientes con más proteína por kcal que entren en las kcal restantes (sin sugerencias si no quedan kcal).
  2. Proteína ≥ 100 %: mensaje positivo, una vez por día.
  3. Desde las 19:00, fibra < 50 % de la referencia o meta: aviso informativo.
  4. Sodio por encima de la referencia o meta: aviso informativo.
- Nunca mensajes sobre comer menos, culpa ni dramatismo; nada de rojo. Tocar una sugerencia abre Mis comidas para registrarla.
- Perfil: interruptor "Mostrar consejos" (activado por defecto).

## Detalles técnicos
- `src/lib/referencias.ts` (puro): `referencias(kcal)` → `{ sodio_mg, grasas_saturadas, azucares, fibra }`; `limiteNutriente(clave, metaPropia, kcal)` → `{ valor, tipo: 'min'|'max', esReferencia }`; `estadoNutriente(valor, limite)` → progreso + texto neutro; `filaReferencias(kcal)` para el guardado.
- Guardado: reutiliza `guardarOtrosLimites` con solo las 4 columnas.
- `src/lib/consejos.ts` (puro): `consejosDia({ hora, totales, metas, refs, candidatos, kcalRestantes, descartados })` → un consejo o null; `sugerenciasProteina(candidatos, kcalRestantes, n=2)`. La hora se calcula en Buenos Aires.
- Descartar: clave por usuario + fecha + tipo de consejo en el almacenamiento del navegador (es preferencia efímera del día, no un dato a conservar); al cambiar el día deja de aplicar.
- Migración aditiva: `profiles.mostrar_consejos boolean not null default true`.
- Estadísticas: `promediosNutrientes(dias, comidas, metasPorDia)` puro en `nutri.ts`.
- Tests: referencias con 1.500 kcal (saturadas 17 g, azúcares 38 g) y 1.700 kcal (19 g, 43 g); fibra mínimo y el resto máximo; `filaReferencias` solo contiene las 4 columnas; cada regla de consejos justo antes y después de 16:00 y 19:00; sin consejos sin comidas; descartado oculta hasta el día siguiente; promedio solo de días con comidas.

## 5. Ajustes incorporados
- **Significado del 0:** en Otros límites, 0 o vacío = usar la referencia general; el texto pasa a "0 = usar la referencia general".
- **Datos faltantes:** nota fija en "Otros nutrientes" y en el detalle del día: "Las comidas sin dato de fibra, azúcares, saturadas o sodio cuentan como 0, así que estos valores pueden quedar por debajo de lo real." El consejo de fibra requiere al menos 3 comidas ese día y dice "Según lo que registraste, llevás X g de fibra; la referencia mínima es Y g."
- **Azúcares:** etiqueta "Referencia orientativa" con la aclaración de azúcares libres vs totales; sin texto de exceso ni consejos. Solo con meta propia: "Por encima de tu meta". Sodio y saturadas mantienen el texto neutro de exceso.
- **Botón "Usar referencias como mis metas":** si alguno de los 4 límites tiene valor propio, confirmación "Esto reemplaza tus límites actuales". Texto debajo: "Se calculan con tu meta de descanso y quedan fijos: no cambian si modificás las calorías." Guarda solo las 4 columnas.
- **Descartar:** oculta todas las tarjetas de consejos hasta el día siguiente. El mensaje positivo queda hasta descartarlo. Almacenamiento del navegador dentro de try/catch; si falla, Hoy sigue funcionando.
- **Sugerencias de proteína:** mínimo 10 g de proteína cada una; se excluyen comidas ya registradas hoy (por `claveComida`); se calculan solo cuando se cumple la regla de las 16:00, reutilizando las consultas de Favoritos y Recientes. Al tocar una, se abre Mis comidas con esa comida seleccionada y la fecha de hoy.
- **Colores:** las barras de "Otros nutrientes" usan una paleta propia, distinta de macros y de quemadas.
- **Detalles:** en la línea semanal, Y % = promedio de gramos ÷ promedio de metas de los mismos días. Verificar que el trigger `protect_limite` no bloquee `profiles.mostrar_consejos`.
- **Tests adicionales:** límite 0 usa la referencia y uno propio la reemplaza; azúcares sin texto de exceso con referencia; consejo de fibra no salta con menos de 3 comidas; el botón pide confirmación con límites propios; descartar oculta todos los consejos hasta el día siguiente; sugerencias con < 10 g o ya registradas hoy quedan excluidas; falla del almacenamiento no rompe Hoy.
