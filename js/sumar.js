// Sumar ejercicios hechos por otra IA. Nada entra a la práctica hasta que un segundo chat lo resolvió sin ver
// las respuestas y después lo revisó entero. Los pasos se pueden hacer en días distintos: quedan como borrador.
import { TIPOS, leerJSON, revisarPack } from "./pack.js";
import { aCiegas, comparar, compararRevision } from "./control.js";
import { h, boton, cuantos, copiarTexto } from "./base.js";

let aviso = "", pegado = "";
/** Lo que se copia en un chat: el texto de docs/ que sigue a la línea ---. */
async function instrucciones(archivo) {
  const r = await fetch(`docs/${archivo}`); if (!r.ok) throw Error("no se pudieron abrir las instrucciones");
  const t = (await r.text()).replace(/\r/g, ""); return t.slice(t.indexOf("\n---\n") + 5).trim();
}
/** Botón que copia y avisa. El texto puede tardar en armarse. */
const copiador = (nombre, armar, cls = "boton") => boton(nombre, async (ev) => {
  const b = ev.currentTarget; let ok = false; try { ok = await copiarTexto(await armar()); } catch { /* se avisa abajo */ }
  b.textContent = ok ? "Copiado" : "No se pudo copiar"; setTimeout(() => { b.textContent = nombre; }, 2500);
}, cls);
const pegar = (etiqueta, nombre, alLeer, pintar) => {
  const t = h("textarea", { "aria-label": etiqueta, placeholder: etiqueta, on: { input: () => { pegado = t.value; } } }); t.value = pegado;
  return [t, aviso && h("p", { class: "aviso", role: "alert" }, aviso), boton(nombre, () => { aviso = ""; try { alLeer(leerJSON(t.value)); pegado = ""; } catch (x) { aviso = /JSON|token|Expected|Unterminated/i.test(x.message) ? "Eso no se puede leer. Copiá la respuesta entera del chat, desde el primer corchete o llave hasta el último." : x.message; } pintar(!!aviso); }, "boton", { style: "margin-top:12px" })];
};
/** Las respuestas llegan como lista o como { respuestas: [...] }. */
function lista(x, ids) {
  const l = Array.isArray(x) ? x : Object.values(x || {}).find(Array.isArray) || (x?.id ? [x] : []);
  const m = Object.fromEntries(l.filter((r) => ids.includes(r?.id)).map((r) => [r.id, r]));
  if (!Object.keys(m).length) throw Error("Ahí no hay respuestas de estos ejercicios. Fijate de haber pegado lo del chat que corresponde.");
  return m;
}

/** ¿En qué quedó cada ejercicio del borrador? */
export function balance(b) {
  const forma = revisarPack(b.p).ejercicios, bien = [], mal = [], falta = [];
  for (const e of b.p.ejercicios) {
    const f = forma[e.id].errores;
    if (f.length) { mal.push({ e, porque: f }); continue; }
    if (!b.respuestas) { falta.push(e); continue; }
    const p = [...comparar(e, b.respuestas[e.id]), ...(b.revision ? compararRevision(b.revision[e.id]) : [])];
    (p.length && b.revision ? mal : bien).push(p.length && b.revision ? { e, porque: p } : e);
  }
  // Un hermano no entra sin su original: o pasó ahora, o ya estaba.
  const huerfano = (e) => e.familia && mal.some((m) => m.e.id === e.familia);
  mal.push(...bien.filter(huerfano).map((e) => ({ e, porque: [`su original, «${e.familia}», no pasó el control`] })));
  return { bien: bien.filter((e) => !huerfano(e)), mal, falta };
}
/** Suma los aprobados al pack que ya estaba, si estaba. */
export function unir(viejo, nuevo, aprobados) {
  const ej = new Map((viejo?.ejercicios || []).map((e) => [e.id, e])); for (const e of aprobados) ej.set(e.id, e);
  const ar = new Map([...(viejo?.areas || []), ...nuevo.areas].map((a) => [a.id, a]));
  return { ...nuevo, pack: { ...nuevo.pack, version: Math.max(nuevo.pack.version, viejo?.pack.version || 0) }, areas: [...ar.values()], ejercicios: [...ej.values()] };
}

export function verSumar({ d, guardar, pintar, ir, base, activar }) {
  const b = d().borradores[0], chico = (t) => h("p", { class: "chico suave", style: "margin:4px 0 12px" }, t);
  const arriba = [h("div", { class: "barra" }, boton("Volver", () => { aviso = ""; ir("progreso"); }, "salir")), h("h1", {}, "Sumar ejercicios")];
  if (!b) return { main: [arriba, chico("Los escribe un chat y los controla otro. Son tres idas y vueltas de copiar y pegar, con internet; podés dejar por la mitad y seguir otro día."),
    h("h2", {}, "1. Pedilos"), chico("Pegá esto en un chat de Gemini y agregá al final el tema que querés."), copiador("Copiar el pedido", () => instrucciones("para-gemini-crear.md"), "boton sec"),
    h("h2", {}, "2. Traelos"), pegar("Pegá acá lo que te devolvió", "Leer los ejercicios", (p) => {
      const r = revisarPack(p); if (r.errores.length) throw Error(`El pack no se puede usar: ${r.errores.join("; ")}.`);
      if (base.some((x) => x.pack.id === p.pack.id)) throw Error(`«${p.pack.id}» es el pack que viene con la app. Pedile al chat que use otro id.`);
      d().borradores = [{ t: Date.now(), pack: p.pack, p, respuestas: null, revision: null }]; guardar();
    }, pintar)] };

  const { bien, mal, falta } = balance(b), sanos = b.p.ejercicios.filter((e) => !mal.some((m) => m.e === e)), ids = sanos.map((e) => e.id);
  const tirar = h("div", { class: "aparte" }, boton("Descartar este borrador", () => { d().borradores = []; aviso = pegado = ""; pintar(); }, "enlace"));
  const conMal = mal.length > 0 && [h("h2", {}, b.revision ? "No pasaron el control" : "Con problemas de forma"), h("ul", { class: "pq" }, mal.map((m) => h("li", {}, h("span", { class: "q" }, m.e.titulo || m.e.id), h("p", { class: "chico suave" }, m.porque.join("; "))))),
    h("div", { style: "margin-top:12px" }, copiador("Copiar lo que hay que corregir", () => `Estos ejercicios no pasaron el control. Fijate quién tiene razón, corregilos y devolveme el pack con solo estos, con el mismo id de pack.\n\n${mal.map((m) => `- ${m.e.id}: ${m.porque.join("; ")}`).join("\n")}`, "boton sec")), chico("Pegáselo al chat que los escribió. Cuando te los devuelva, entran de nuevo por acá.")];
  const cab = [arriba, h("p", { class: "suave", style: "margin-top:4px" }, `${b.pack.titulo}: ${cuantos(b.p.ejercicios.length, "ejercicio", "ejercicios")}.`)];
  if (!sanos.length) return { main: [cab, conMal, tirar] };
  if (!b.respuestas) return { main: [cab, h("h2", {}, "3. Que otro chat los resuelva"), chico("Abrí un chat nuevo, distinto del que los escribió. Lo que se copia no trae las respuestas: así se ve si llega solo a lo mismo."),
    copiador("Copiar para resolver", async () => `${await instrucciones("para-gemini-resolver.md")}\n\n**Los ejercicios (hacé la parte 1):**\n\n${JSON.stringify(falta.map(aCiegas))}`, "boton sec"),
    pegar("Pegá acá sus respuestas", "Guardar las respuestas", (x) => { b.respuestas = lista(x, ids); guardar(); }, pintar), conMal, tirar] };
  if (!b.revision) return { main: [cab, h("h2", {}, "4. Que los revise enteros"), chico("Seguí en el mismo chat que los resolvió. Ahora sí se copian con las respuestas, para que revise pasos, explicaciones y reglas."),
    copiador("Copiar para revisar", () => `Hacé la parte 2. Los ejercicios completos:\n\n${JSON.stringify(sanos)}`, "boton sec"),
    pegar("Pegá acá la revisión", "Ver cómo quedaron", (x) => { b.revision = lista(x, ids); guardar(); }, pintar),
    h("div", { class: "enlaces" }, boton("Volver a pegar las respuestas", () => { b.respuestas = null; aviso = pegado = ""; pintar(); }, "enlace")), conMal, tirar] };
  return { main: [cab, bien.length > 0 && [h("h2", {}, "Pasaron el control"), h("ul", { class: "res" }, bien.map((e) => h("li", {}, h("span", {}, e.titulo), h("span", { class: "suave" }, TIPOS[e.tipo])))),
      boton(bien.length === 1 ? "Sumarlo a la práctica" : `Sumar los ${bien.length} a la práctica`, () => { activar(unir(d().packs.find((x) => x.pack.id === b.pack.id), b.p, bien)); d().borradores = []; aviso = ""; guardar(); ir("progreso"); }, "boton", { style: "margin-top:14px" }),
      mal.length > 0 && chico("Antes de sumarlos, copiá abajo lo que hay que corregir: el borrador se cierra.")],
    conMal, h("div", { class: "enlaces" }, boton("Repetir el control desde el principio", () => { b.respuestas = b.revision = null; pintar(); }, "enlace")), tirar] };
}
