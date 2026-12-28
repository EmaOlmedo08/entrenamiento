// Control a ciegas: arma lo que recibe quien resuelve (sin respuestas) y compara lo que devuelve.
import { calcular, valoresDe } from "./formula.js";
import { valorExacto, decisionCorrecta } from "./practica.js";
import { combinar } from "./pack.js";
import { quedan } from "./escalera.js";

/** Lo que ve quien resuelve: nada que delate la respuesta (ni pista, regla, resolución, rúbrica, peligros o prueba). */
export function aCiegas(e) {
  const b = { id: e.id, tipo: e.tipo, titulo: e.titulo, enunciado: e.enunciado };
  const dib = (e.dibujos || []).filter((f) => f.donde === "enunciado"); if (dib.length) b.dibujos = dib;
  if (e.tipo === "opcion") b.opciones = e.opciones.map((o, i) => `${i + 1}. ${o.texto}`);
  if (e.tipo === "calculo") {
    b.variables = Object.fromEntries(Object.entries(e.variables).map(([k, d]) => [k, d.valores ? { valores: d.valores, unidad: d.unidad } : { desde: d.min, hasta: d.max, unidad: d.unidad }]));
    b.unidad = e.unidad; b.tolerancia_pct = e.tolerancia_pct;
    if (e.decision) {
      b.decision = { pregunta: e.decision.pregunta, opciones: (e.decision.valores || e.decision.opciones).map((v, i) => `${i + 1}. ${typeof v === "number" ? `${v} ${e.decision.unidad}` : v.texto ?? `${v.valor} ${e.decision.unidad}`}`) };
      b.casos = casosDecision(e);
    }
  }
  if (e.tipo === "escalera") Object.assign(b, { entradas: e.entradas, salidas: e.salidas, programa: e.programa, situaciones: e.retos.map((r) => r.pasos) });
  if (e.tipo === "guardia") Object.assign(b, {
    presupuesto_min: e.presupuesto_min,
    acciones: e.acciones.map(({ id, texto, min, resultado }) => ({ id, texto, min, resultado })),
    diagnosticos: e.diagnosticos.map((d, i) => `${i + 1}. ${d.texto}`),
  });
  return b;
}
/** Hasta 4 juegos de números que recorren decisiones distintas. */
function casosDecision(e) {
  const vistos = new Map();
  const todos = combinar(Object.fromEntries(Object.entries(e.variables).map(([k, d]) => [k, { valores: valoresDe(d) }])));
  for (const c of todos) { const d = decisionCorrecta(e, c); if (d !== null && !vistos.has(d)) vistos.set(d, c); }
  return [...vistos.values()].slice(0, 4);
}

/** Compara lo que respondió quien resolvió a ciegas con la clave del pack. */
export function comparar(e, r) {
  const p = [];
  if (!r) return ["no lo resolvió"];
  if (r.objecion) p.push(`objeta: ${r.objecion}`);
  if (e.tipo === "opcion") {
    const ok = e.opciones.findIndex((o) => o.correcta) + 1;
    if (Number(r.elegida) !== ok) p.push(`eligió la ${r.elegida} y el pack dice ${ok}`);
    if (r.otra_defendible) p.push(`dice que también se defiende la ${r.otra_defendible}`);
  }
  if (e.tipo === "calculo") {
    try {
      let peor = 0, donde = null;
      for (const c of combinar(e.variables)) { const a = valorExacto(e, c), b = calcular(String(r.formula), c); const d = Number.isFinite(b) ? Math.abs(a - b) / Math.max(Math.abs(a), 1e-12) * 100 : Infinity; if (d > peor) { peor = d; donde = c; } }
      if (peor > e.tolerancia_pct) p.push(`las fórmulas difieren hasta ${peor.toFixed(1)} % (con ${JSON.stringify(donde)}); la suya: ${r.formula}`);
    } catch (x) { p.push(`su fórmula no se puede leer (${r.formula}): ${x.message}`); }
    if (e.decision) casosDecision(e).forEach((c, i) => { const ok = decisionCorrecta(e, c) + 1; if (Number(r.decisiones?.[i]) !== ok) p.push(`con ${JSON.stringify(c)} decide ${r.decisiones?.[i]} y el pack dice ${ok}`); });
  }
  if (e.tipo === "guardia") {
    const ok = e.diagnosticos.findIndex((d) => d.correcta) + 1;
    if (Number(r.diagnostico) !== ok) p.push(`diagnostica ${r.diagnostico} y el pack dice ${ok}`);
    const camino = (r.camino || []).filter((id) => e.acciones.some((a) => a.id === id));
    if (!e.prueba.some((g) => g.every((id) => camino.includes(id)))) p.push(`llega con ${camino.join(", ")} y eso no junta la prueba del pack`);
    const pel = camino.filter((id) => e.acciones.find((a) => a.id === id).peligro);
    if (pel.length) p.push(`usa ${pel.join(", ")}, que el pack marca como peligrosa`);
    if (r.contradicciones) p.push(`ve lecturas que se contradicen: ${r.contradicciones}`);
  }
  if (e.tipo === "escalera") e.retos.forEach((_, i) => { const a = quedan(e, i), x = r.quedan?.[i]; if (!Array.isArray(x) || [...x].sort().join() !== [...a].sort().join()) p.push(`situación ${i + 1}: dice que quedan ${JSON.stringify(x)} y el programa da ${JSON.stringify(a)}`); });
  if (e.tipo === "abierta" && !(r.respuesta?.length)) p.push("no escribió su respuesta");
  return p;
}

/** Junta la segunda pasada, donde sí se ve todo: pasos, regla, porqués y rúbrica. */
export const compararRevision = (r) => (!r ? ["sin segunda revisión"] : r.veredicto === "bien" ? [] : [`revisión: ${r.que_esta_mal || "marcado con error"}`]);

/** Huella del contenido: si el ejercicio cambia después de aprobado, la aprobación deja de valer. */
export async function huella(e) {
  const orden = (x) => (Array.isArray(x) ? x.map(orden) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, orden(x[k])])) : x);
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(orden(e))));
  return [...new Uint8Array(h)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}
