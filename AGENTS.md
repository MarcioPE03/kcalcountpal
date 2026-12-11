<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Pure nutrition/date/format logic lives in `src/lib/nutri.ts` (tested in `nutri.test.ts`); keep it free of browser/server deps so rules stay testable.
- Dates are local-day strings computed in America/Argentina/Buenos_Aires (the app's audience), never UTC `toISOString()` of "now".
- AI calls go directly to Google Gemini with the `GEMINI_API_KEY` secret via `src/lib/gemini.server.ts`, used only from `src/lib/ai.functions.ts`; model ids live only in `src/lib/ai-model.ts` (no retries, minimal thinking).
- Food photos are never stored: compressed in the browser, sent only to the analysis server function, then discarded (`comidas.foto_path` is deprecated).
- Signed-in pages live under `src/routes/_authenticated/`; `/` is the Hoy screen there (no top-level index route).
- Weight history lives only in the `pesos` table (one row per user/day); never write `profiles.peso_kg` (deprecated) so there is a single source of truth.
- Barcode products come from Open Food Facts via a server function; parsing/coherence rules live in pure `src/lib/off.ts` (tested in `off.test.ts`).
- Day balance (remaining, ring progress, burned-kcal validation) lives in pure `balanceDia`/`validarQuemadas` in `nutri.ts`; UI never recomputes it.
- Favorites are independent value copies in `favoritos` keyed by `claveComida` (unique per user); never reference `comidas` rows. "Mis comidas" rules (dedup, scaling, bulk rows) live in pure `src/lib/mis-comidas.ts` (tested in `mis-comidas.test.ts`).
- Barcodes are normalized to EAN-13 (`normalizarCodigo`) before any lookup or save; `productos_propios` stores base values (per 100 g, or per serving only when the weight is unknown) and is always checked before Open Food Facts. Label-photo normalization lives in pure `off.ts`.
- Workout favorites are independent value copies in `favoritos_entrenamientos` keyed by `claveEntrenamiento` (name+kcal+duration, unique per user); never reference `entrenamientos` rows. Workout re-logging rules live in pure `src/lib/mis-entrenamientos.ts` (tested).
- AI corrections apply per-row actions by stable ingredient id (`aplicarCorreccion` in pure `src/lib/correccion.ts`); never match rows by content. Preview diffs the real lists. Visible-fat/skin rows are validated by the closed list in `filtrarDescartables` (`analisis.ts`).
- Macro goals are written only via `guardarMetasMacros` (kcal + grams + one-decimal percentages from pure `filaMacros`); optional limits only via `guardarOtrosLimites`. Grams stay the source the rest of the app reads; percentage math lives in `nutri.ts`.
- Training mode lives in `profiles.modo_entrenamiento` (`sumar_quemadas` is deprecated); effective per-day goals come only from pure `metasParaDia`/`limitesPorDia` in `nutri.ts` (UI via `useMetasDia`), and goal writes go through `guardarMetasTipos`/`filaMetasTipo` per type so rest/training columns never overwrite each other or optional limits.
- Stats aggregations (burned summary, workout types, single "Otros" slice, day sheet via `detalleDia`) are pure in `nutri.ts`; training-day counts reuse `esDiaEntrenamiento` so stats match goals.

- Nutrient references and average limits live in pure `referencias.ts`; tips and dismissal safety live in pure `consejos.ts`. All displays reuse these rules so optional zero limits consistently mean general references.
- Tips preference is saved on the signed-in profile; only daily tip dismissal uses ephemeral browser storage. Suggested meals navigate by `claveComida` and preselect without registering automatically.
