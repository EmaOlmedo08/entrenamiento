// Formato de los packs y control de forma. Lo usan la app (al importar) y la línea de comandos.
// Este control solo cuida la forma: que un ejercicio sea verdad lo decide otra IA que lo resuelve sin ver la respuesta.
import { calcular, valoresDe } from "./formula.js";
import { valorExacto, decisionCorrecta, evaluarGuardia, evaluarAbierta, puede, gastado, suma } from "./practica.js";
import { revisarFiguras } from "./figura.js";
import { revisarEscalera } from "./escalera.js";

export const FORMATO = 4; // el 2 suma los dibujos; el 3, los casos hermanos, y el 4, la escalera viva; los packs anteriores siguen entrando
export const TIPOS = { opcion: "Opción múltiple", calculo: "Cálculo", abierta: "Pregunta abierta", guardia: "Modo Guardia", escalera: "Escalera viva" };
export const DELICADO = ["seguridad", "norma", "fabricante"];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COMUNES = ["id", "version", "tipo", "titulo", "area", "nivel", "minutos", "enunciado", "regla", "fuente"];
const CAMPOS = {
  opcion: ["opciones"], calculo: ["variables", "formula", "unidad", "tolerancia_pct", "resultado_min", "resultado_max", "resolucion"],
  abierta: ["rubrica", "modelo", "aprueba"], guardia: ["presupuesto_min", "acciones", "diagnosticos", "camino_experto", "prueba"],
  escalera: ["entradas", "salidas", "programa", "retos"],
};
const OPCIONALES = ["familia", "pista", "etiquetas", "delicado", "decision", "estados_iniciales", "dibujos"];
const palabras = (s) => String(s).trim().split(/\s+/).length;
const texto = (s, max = 1500) => typeof s === "string" && s.trim() !== "" && s.length <= max;

/** Combinaciones para recorrer todo el rango: todos los valores si son pocos; si no, puntas y medio. */
export function combinar(variables, tope = 4000) {
  const claves = Object.keys(variables);
  let listas = claves.map((k) => valoresDe(variables[k]));
  if (listas.reduce((n, l) => n * l.length, 1) > tope) listas = listas.map((l) => [...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => l[Math.round((l.length - 1) * f)]))]);
  if (listas.reduce((n, l) => n * l.length, 1) > tope) listas = listas.map((l) => [...new Set([l[0], l[l.length >> 1], l.at(-1)])]);
  return listas.reduce((acc, l, i) => acc.flatMap((o) => l.map((v) => ({ ...o, [claves[i]]: v }))), [{}]);
}

/** {X} pone el valor de la variable y {= cuenta} pone el resultado de esa cuenta. R es el resultado final. */
export const PARTES = /(\{=[^{}]+\}|\{\w+\})/;
export const huecos = (s) => String(s).split(PARTES).filter((p) => PARTES.test(p));

function revisarCalculo(e, mal) {
  const v = e.variables;
  if (typeof v !== "object" || !Object.keys(v).length) return mal("no tiene variables");
  for (const [k, d] of Object.entries(v)) {
    if (!/^[A-Za-z]\w*$/.test(k) || k === "R" || k === "pi") mal(`nombre de variable no permitido: ${k}`);
    const lista = Array.isArray(d.valores);
    if (lista ? !d.valores.length || d.valores.some((x) => !Number.isFinite(x)) : !(Number.isFinite(d.min) && Number.isFinite(d.max) && d.max > d.min && d.paso > 0)) return mal(`${k}: hace falta una lista "valores", o "min", "max" y "paso"`);
    if (!lista && Math.abs((d.max - d.min) / d.paso - Math.round((d.max - d.min) / d.paso)) > 1e-6) mal(`${k}: el paso no llega justo del mínimo al máximo`);
    if (!e.enunciado.includes(`{${k}}`)) mal(`${k} no aparece en el enunciado`);
  }
  if (!(e.tolerancia_pct > 0 && e.tolerancia_pct <= 10)) mal("la tolerancia tiene que estar entre 0 y 10 %");
  const casos = combinar(v);
  if (casos.length < 6) mal("hay menos de 6 combinaciones de números: se aprende de memoria");
  try {
    const r = casos.map((c) => valorExacto(e, c));
    if (r.some((x) => !Number.isFinite(x))) return mal("con algunos números da un valor imposible");
    const lo = Math.min(...r), hi = Math.max(...r);
    if (lo < e.resultado_min || hi > e.resultado_max) mal(`sale de lo razonable: da de ${lo.toPrecision(4)} a ${hi.toPrecision(4)} y se esperaba de ${e.resultado_min} a ${e.resultado_max}`);
    for (const s of [e.enunciado, e.pista, ...(e.resolucion || [])]) for (const p of huecos(s ?? "")) {
      const c = p.startsWith("{=") ? p.slice(2, -1) : p.slice(1, -1);
      if (s === e.enunciado && (p.startsWith("{=") || c === "R")) mal("el enunciado no puede mostrar cuentas ni el resultado");
      for (const [i, x] of casos.entries()) if (!Number.isFinite(calcular(c, { ...x, R: r[i] }))) { mal(`la cuenta ${p} da un valor imposible`); break; }
    }
    if (e.decision) {
      const d = e.decision;
      if (!texto(d.pregunta) || !texto(d.porque)) mal("la decisión necesita pregunta y porque");
      if (!!d.valores === !!d.opciones) return mal('la decisión lleva "valores" o "opciones", una de las dos');
      if (d.valores && !["primero_mayor", "ultimo_menor"].includes(d.criterio)) return mal('la decisión con valores necesita criterio "primero_mayor" o "ultimo_menor"');
      if (d.valores && !texto(d.unidad)) mal("la decisión con valores necesita unidad");
      if (d.valores) { const a = d.valores.map((x) => (typeof x === "number" ? x : x.admite)); if (a.some((x, i) => !Number.isFinite(x) || (i && x <= a[i - 1]))) return mal("los valores de la decisión van de menor a mayor"); }
      if (d.opciones?.some((o) => !texto(o.texto) || !o.cuando || (o.cuando.min == null && o.cuando.max == null))) return mal('cada opción de la decisión necesita texto y "cuando" con min o max');
      const sale = casos.map((c) => decisionCorrecta(e, c)), claros = sale.filter((x) => x !== null);
      if (claros.length < casos.length / 2) mal(`la decisión queda dudosa en ${casos.length - claros.length} de ${casos.length} combinaciones`);
      if (new Set(claros).size < 2) mal("la decisión es siempre la misma: no hace falta calcular");
    }
  } catch (x) { mal(`fórmula: ${x.message}`); }
}

function revisarGuardia(e, mal, avisa) {
  const ids = new Map(e.acciones.map((a) => [a.id, a]));
  if (ids.size !== e.acciones.length) return mal("hay acciones con el mismo id");
  if (e.acciones.length < 6) mal("hacen falta al menos 6 acciones");
  for (const a of e.acciones) {
    if (!texto(a.texto) || !texto(a.resultado) || !(a.min > 0)) mal(`la acción ${a.id} necesita texto, min y resultado`);
    for (const n of a.necesita || []) {
      if (!texto(n.estado) || !texto(n.porque)) mal(`${a.id}: cada "necesita" lleva estado y porque`);
      if (!(e.estados_iniciales || []).includes(n.estado) && !e.acciones.some((x) => (x.pone || []).includes(n.estado))) mal(`${a.id} necesita «${n.estado}» y ninguna acción lo consigue`);
    }
  }
  const lista = [["el camino", e.camino_experto], ...e.prueba.map((g) => ["la prueba", g])];
  for (const [n, l] of lista) { const f = l.filter((x) => !ids.has(x)); if (f.length || !l.length) return mal(`${n} está vacío o nombra acciones que no existen: ${f}`); }
  const hechas = [];
  for (const id of e.camino_experto) {
    const p = puede(e, hechas, id);
    if (!p.ok) return mal(p.motivo === "tiempo" ? `el camino experto no entra en ${e.presupuesto_min} minutos` : `el camino experto hace ${id} sin «${p.falta.estado}»`);
    hechas.push(id);
  }
  const ok = e.diagnosticos.findIndex((d) => d.correcta), r = evaluarGuardia(e, { hechas, elegido: ok });
  if (r.peligros.length) mal("el camino experto incluye una acción peligrosa");
  if (!r.probado) mal("el camino experto no junta las mediciones de la prueba");
  if (e.prueba.some((g) => g.length < 2)) mal("la prueba del diagnóstico necesita al menos dos comprobaciones: con una sola se aprueba adivinando");
  if (e.prueba.some((g) => g.some((id) => ids.get(id).peligro))) mal("la prueba incluye una acción peligrosa");
  if (!e.acciones.some((a) => a.peligro || (a.necesita || []).some((n) => n.seguridad))) mal('no hay ningún límite de seguridad: marcá "peligro" o "necesita" con seguridad');
  if (suma(e.acciones.map((a) => a.min)) <= e.presupuesto_min) mal("el tiempo alcanza para hacer todo: no hay nada que elegir");
  if (e.presupuesto_min - gastado(e, e.camino_experto) > e.presupuesto_min * 0.6) avisa("al experto le sobra más de la mitad del tiempo");

}

/** Revisa un ejercicio. Devuelve { errores, avisos }. */
export function revisar(e, areas) {
  const errores = [], avisos = [], mal = (x) => errores.push(x), avisa = (x) => avisos.push(x);
  if (!e || typeof e !== "object") return { errores: ["no es un ejercicio"], avisos };
  if (!Object.hasOwn(TIPOS, e.tipo)) return { errores: [`tipo desconocido: ${e.tipo}`], avisos };
  for (const c of [...COMUNES, ...CAMPOS[e.tipo]]) if (e[c] === undefined || e[c] === "" || e[c] === null) mal(`falta ${c}`);
  for (const c of Object.keys(e)) if (![...COMUNES, ...CAMPOS[e.tipo], ...OPCIONALES].includes(c)) mal(`campo que el formato no conoce: ${c}`);
  if (errores.length) return { errores, avisos };
  if (!ID.test(e.id) || e.id.length > 60) mal("el id va en minúsculas, con números y guiones");
  if (!Number.isInteger(e.version) || e.version < 1) mal("version es un entero desde 1");
  if (areas && !areas.includes(e.area)) mal(`el área ${e.area} no está en el pack`);
  if (![1, 2, 3].includes(e.nivel)) mal("nivel es 1, 2 o 3");
  if (!(e.minutos >= 1 && e.minutos <= 15)) mal("minutos va de 1 a 15");
  if (!texto(e.titulo, 70)) mal("el título va hasta 70 letras");
  if (!texto(e.regla, 260)) mal("la regla va hasta 260 letras");
  for (const c of ["enunciado", "pista", "modelo"]) if (e[c] !== undefined && !texto(e[c], 2000)) mal(`${c} no es un texto válido`);
  if (palabras(e.enunciado) > 80) mal("el enunciado pasa de 80 palabras");
  if (typeof e.fuente !== "object" || !texto(e.fuente.texto, 500)) mal("fuente necesita texto");
  else if (e.fuente.url !== undefined && !/^https:\/\/[^\s"'<>]+$/.test(e.fuente.url)) mal("la dirección de la fuente tiene que empezar con https://");
  if (e.dibujos !== undefined) revisarFiguras(e).forEach(mal);
  const del = e.delicado || [];
  if (!Array.isArray(del) || del.some((x) => !DELICADO.includes(x))) mal(`delicado solo admite: ${DELICADO.join(", ")}`);
  else if (del.length && !(e.fuente.url && /^\d{4}-\d\d-\d\d$/.test(e.fuente.cotejada || ""))) mal("toca seguridad, norma o fabricante: la fuente necesita url y la fecha en que se cotejó");
  const una = (l, n) => {
    if (!Array.isArray(l) || l.length < 3) return mal(`${n}: hacen falta al menos 3`);
    if (l.filter((x) => x.correcta === true).length !== 1) mal(`${n}: tiene que haber una sola correcta`);
    if (l.some((x) => !texto(x.texto) || !texto(x.porque))) mal(`${n}: cada una lleva texto y porque`);
    if (new Set(l.map((x) => x.texto)).size !== l.length) mal(`${n}: hay dos iguales`);
  };
  try {
    if (e.tipo !== "calculo" && huecos(e.enunciado).length) mal("solo los cálculos llevan variables entre llaves");
    if (e.tipo === "opcion") {
      una(e.opciones, "opciones");
      const ok = e.opciones.find((o) => o.correcta), otras = e.opciones.filter((o) => !o.correcta);
      if (ok && otras.every((o) => ok.texto.length > o.texto.length * 1.5)) avisa("la correcta se nota por lo larga");
    }
    if (e.tipo === "calculo") revisarCalculo(e, mal);
    if (e.tipo === "abierta") {
      const r = e.rubrica;
      if (!Array.isArray(r) || r.length < 3 || r.some((x) => !texto(x.criterio) || !(x.puntos > 0))) mal("la rúbrica necesita al menos 3 criterios con puntos");
      else {
        const total = suma(r.map((x) => x.puntos));
        if (!(e.aprueba >= total * 0.5 && e.aprueba <= total)) mal("aprueba tiene que estar entre la mitad y el total de los puntos");
        if (del.includes("seguridad") && !r.some((x) => x.obligatorio)) mal("toca la seguridad: algún criterio tiene que ser obligatorio");
        if (!evaluarAbierta(e, r.map((_, i) => i)).bien) mal("cumpliendo toda la rúbrica no se aprueba");
      }
    }
    if (e.tipo === "escalera") revisarEscalera(e, mal);
    if (e.tipo === "guardia") { una(e.diagnosticos, "diagnósticos"); revisarGuardia(e, mal, avisa); }
  } catch (x) { mal(`no se pudo revisar: ${x.message}`); }
  return { errores, avisos };
}

/** Revisa un pack entero. Devuelve { errores:[…], ejercicios:{id:{errores,avisos}} }. */
export function revisarPack(p) {
  const errores = [], ejercicios = {};
  if (!p || typeof p !== "object" || Array.isArray(p)) return { errores: ["no es un pack"], ejercicios };
  if (![1, 2, 3, FORMATO].includes(p.formato)) return { errores: [p.formato > FORMATO ? "el pack es de una versión más nueva de la app" : 'falta "formato": 1'], ejercicios };
  if (!ID.test(p.pack?.id || "")) errores.push("pack.id va en minúsculas, con números y guiones");
  if (!Number.isInteger(p.pack?.version) || p.pack.version < 1) errores.push("pack.version es un entero desde 1");
  if (!texto(p.pack?.titulo, 80)) errores.push("falta pack.titulo");
  if (!Array.isArray(p.areas) || !p.areas.length || p.areas.some((a) => !ID.test(a.id || "") || !texto(a.nombre, 60))) errores.push("areas necesita id y nombre");
  if (!Array.isArray(p.ejercicios) || !p.ejercicios.length || p.ejercicios.length > 500) errores.push("ejercicios tiene que ser una lista de 1 a 500");
  if (errores.length) return { errores, ejercicios };
  const areas = p.areas.map((a) => a.id);
  for (const [d, l] of Object.entries(p.rotacion || {})) if (!/^[0-6]$/.test(d) || !Array.isArray(l) || l.some((a) => !areas.includes(a))) errores.push(`rotacion ${d}: nombra un área que no existe`);
  p.ejercicios.forEach((e, i) => {
    const id = typeof e?.id === "string" ? e.id : `número ${i + 1}`;
    if (Object.hasOwn(ejercicios, id)) errores.push(`el id ${id} está repetido`);
    ejercicios[id] = revisar(e, areas); if (e?.dibujos && p.formato < 2) ejercicios[id].errores.push('un pack con dibujos lleva "formato": 2');
    if (e?.tipo === "escalera" && p.formato < 4) ejercicios[id].errores.push('un pack con escaleras vivas lleva "formato": 4');
  });
  // Un hermano solo tiene sentido al lado de su original: comparten el tema, el área y la regla, palabra por palabra.
  for (const e of p.ejercicios.filter((x) => x?.familia !== undefined)) {
    const mal = (x) => ejercicios[e.id]?.errores.push(x), o = p.ejercicios.find((x) => x?.id === e.familia);
    if (p.formato < 3) mal('un pack con casos hermanos lleva "formato": 3');
    if (!o || o === e) mal(`es hermano de «${e.familia}», que no está en este pack`);
    else if (o.familia !== undefined) mal(`«${e.familia}» también es un hermano: la familia es el id del original`);
    else if (o.regla !== e.regla || o.area !== e.area) mal("un hermano lleva la misma regla y la misma área que su original");
    else if (ejercicios[o.id].errores.length) mal(`su original, «${e.familia}», no pasó el control`);
  }
  return { errores, ejercicios };
}

/** Saca el JSON de lo que devuelve un chat, aunque venga con texto alrededor o entre ```. */
export function leerJSON(t) {
  const s = String(t).replace(/^\uFEFF/, "").trim();
  try { return JSON.parse(s); } catch { /* sigue */ }
  const cerca = /```(?:json)?\s*([\s\S]*?)```/i.exec(s)?.[1];
  if (cerca) try { return JSON.parse(cerca); } catch { /* sigue */ }
  const a = s.search(/[[{]/), b = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  if (a >= 0 && b > a) return JSON.parse(s.slice(a, b + 1));
  throw Error("no hay un JSON para leer");
}
