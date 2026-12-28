// Reglas de la práctica, sin pantalla: qué se aprueba, cuándo vuelve cada ejercicio y cómo se arma la sesión.
import { calcular, valoresDe } from "./formula.js";

export const suma = (l) => l.reduce((s, x) => s + x, 0);

/* ---------- Días ---------- */
export const HORA_CORTE = 3; // hasta las 3 de la mañana sigue siendo el día anterior
export function diaDe(fecha = new Date()) {
  const d = new Date(fecha.getTime() - HORA_CORTE * 3600e3);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const aNumero = (dia) => { const [a, m, d] = dia.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const aDia = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
export const sumarDias = (dia, n) => aDia(aNumero(dia) + n);
export const diasEntre = (a, b) => aNumero(b) - aNumero(a);
export const diaSemana = (dia) => new Date(aNumero(dia) * 864e5).getUTCDay(); // 0 domingo

/* ---------- Cálculo ---------- */
export const valorExacto = (e, vars) => calcular(e.formula, vars);

/** Opción correcta de la decisión que sigue al número. null si con esos números hay más de una defendible. */
export function decisionCorrecta(e, vars) {
  const d = e.decision, R = valorExacto(e, vars);
  const x = d.formula ? calcular(d.formula, { ...vars, R }) : R;
  const margen = Math.abs(x) * (e.tolerancia_pct / 100);
  const cerca = (lim) => lim != null && Math.abs(x - lim) <= margen;
  if (d.valores) {
    const lista = d.valores.map((v) => (typeof v === "number" ? { valor: v, admite: v } : v));
    if (lista.some((v) => cerca(v.admite))) return null;
    if (d.criterio === "primero_mayor") { const i = lista.findIndex((v) => v.admite >= x); return i < 0 ? null : i; }
    const i = lista.findLastIndex((v) => v.admite <= x); return i < 0 ? null : i;
  }
  const ok = d.opciones.map((o, i) => [o.cuando, i]).filter(([c]) => (c.min == null || x >= c.min) && (c.max == null || x < c.max));
  if (d.opciones.some((o) => cerca(o.cuando.min) || cerca(o.cuando.max))) return null;
  return ok.length === 1 ? ok[0][1] : null;
}
export const textoDecision = (e, i) => {
  const o = (e.decision.valores || e.decision.opciones)[i];
  return typeof o === "number" ? `${String(o).replace(".", ",")} ${e.decision.unidad}` : o.texto ?? `${String(o.valor).replace(".", ",")} ${e.decision.unidad}`;
};

export function sortear(e, antes, azar = Math.random) {
  let ultimo = null;
  for (let n = 0; n < 200; n++) {
    const v = Object.fromEntries(Object.entries(e.variables).map(([k, d]) => { const l = valoresDe(d); return [k, l[Math.floor(azar() * l.length)]]; }));
    if (e.decision && decisionCorrecta(e, v) === null) continue; // justo en el límite no se puede juzgar
    ultimo = v;
    if (!antes || JSON.stringify(v) !== JSON.stringify(antes)) return v;
  }
  if (!ultimo) throw Error(`${e.id}: no hay números con una decisión clara`);
  return ultimo;
}
export const numeroBien = (e, vars, valor) => {
  const x = valorExacto(e, vars);
  return valor !== null && Number.isFinite(valor) && Math.abs(valor - x) <= Math.abs(x) * e.tolerancia_pct / 100 + 1e-9;
};

/* ---------- Pregunta abierta ---------- */
export function evaluarAbierta(e, marcados) {
  const puntos = suma(marcados.map((i) => e.rubrica[i].puntos));
  const faltan = e.rubrica.map((r, i) => i).filter((i) => e.rubrica[i].obligatorio && !marcados.includes(i));
  return { puntos, total: suma(e.rubrica.map((r) => r.puntos)), faltan, bien: puntos >= e.aprueba && !faltan.length };
}

/* ---------- Modo Guardia ---------- */
export const accionDe = (e, id) => e.acciones.find((a) => a.id === id);
export const gastado = (e, hechas) => suma(hechas.map((id) => accionDe(e, id).min));
/** Si el caso deja cortar la energía y no trae cómo reponerla, se agrega: cortar primero no puede dejarte sin salida. */
export function completar(e) {
  if (e.tipo !== "guardia") return e;
  const vuelve = (e.estados_iniciales || []).filter((s) => e.acciones.some((a) => (a.saca || []).includes(s)) && !e.acciones.some((a) => (a.pone || []).includes(s)));
  if (!vuelve.length) return e;
  const deja = [...new Set(e.acciones.filter((a) => (a.saca || []).some((s) => vuelve.includes(s))).flatMap((a) => a.pone || []))];
  return { ...e, acciones: [...e.acciones, { id: "reponer", texto: "Despejar la zona, sacar el bloqueo y reponer la energía", min: 3, resultado: "La máquina tiene energía otra vez.", pone: vuelve, saca: deja, necesita: [{ estado: deja[0], porque: "La máquina ya tiene energía." }] }] };
}
/** Cortar o reponer se puede repetir si volvió a hacer falta; una medición ya hecha, no. */
export function repetible(e, hechas, a) { const s = estadosTras(e, hechas); return !!a.pone?.length && a.pone.some((x) => !s.has(x)); }
/** Condiciones de la máquina después de esos pasos (por ejemplo: energizado, bloqueado). */
export function estadosTras(e, hechas) {
  const s = new Set(e.estados_iniciales || []);
  for (const id of hechas) { const a = accionDe(e, id); (a.saca || []).forEach((x) => s.delete(x)); (a.pone || []).forEach((x) => s.add(x)); }
  return s;
}
/** ¿Se puede hacer ahora? { ok } o { ok:false, motivo:"tiempo"|"falta", falta }. Lo que no entra en el tiempo no arranca. */
export function puede(e, hechas, id) {
  const a = accionDe(e, id);
  if (a.min > e.presupuesto_min - gastado(e, hechas)) return { ok: false, motivo: "tiempo" };
  const s = estadosTras(e, hechas), falta = (a.necesita || []).find((n) => !s.has(n.estado));
  return falta ? { ok: false, motivo: "falta", falta } : { ok: true };
}
export function evaluarGuardia(e, { hechas, salteos = [], elegido }) {
  const acerto = elegido != null && !!e.diagnosticos[elegido]?.correcta;
  const peligros = [...new Set(hechas)].filter((id) => accionDe(e, id).peligro);
  const probado = e.prueba.some((g) => g.every((id) => hechas.includes(id)));
  const inseguro = salteos.filter((x) => x.seguridad);
  return { acerto, peligros, probado, inseguro, bien: acerto && probado && !peligros.length && !inseguro.length };
}

/* ---------- Repaso ---------- */
export const PLAZOS = [1, 3, 7, 16, 35];
/** Estado de cada ejercicio, calculado siempre desde los intentos: si cambia el sistema, la historia queda. */
export function estados(intentos) {
  const r = {};
  for (const x of intentos) {
    if (x.extra) continue; // repetir con otros números es práctica de más: cuenta el primer intento
    const a = r[x.key], firme = x.bien && x.confianza === "seguro" && !x.pista;
    let caja;
    if (!x.bien) caja = 0;
    else if (!a) caja = firme ? 1 : 0;
    else caja = firme ? Math.min(a.caja + 1, PLAZOS.length - 1) : a.caja;
    // «Firme» es haber acertado seguro en dos días distintos desde el último error: una sola vez puede ser memoria fresca.
    const dias = !x.bien ? [] : firme ? [...new Set([...(a?.dias || []), x.dia])] : a?.dias || [];
    r[x.key] = { caja, dias, dia: x.dia, vence: sumarDias(x.dia, PLAZOS[caja]), urgente: !x.bien && x.confianza === "seguro", nivel: !x.bien ? "repasar" : firme && dias.length > 1 ? "firme" : "bien", veces: (a?.veces || 0) + 1 };
  }
  return r;
}

/* ---------- Casos hermanos ---------- */
/**
 * Los hermanos llevan la misma regla a otra situación, y el repaso se cuenta por familia (c.fam). De cada una sale un caso:
 * si el último salió mal, vuelve ese mismo para corregirlo; si salió bien, el menos visto. Primero siempre el original.
 */
export function elegirCasos(catalogo, intentos) {
  const veces = {}, ultimo = {}, malo = {}, de = Object.fromEntries(catalogo.map((c) => [c.key, c.fam])), r = new Map();
  intentos.forEach((x, i) => { if (x.extra || !de[x.key]) return; veces[x.key] = (veces[x.key] || 0) + 1; ultimo[x.key] = i + 1; malo[de[x.key]] = x.bien ? null : x.key; });
  for (const c of catalogo) {
    const a = r.get(c.fam), v = (z) => veces[z.key] || 0, u = (z) => ultimo[z.key] || 0;
    if (!a || c.key === malo[c.fam] || (a.key !== malo[c.fam] && (v(c) < v(a) || (v(c) === v(a) && u(c) < u(a))))) r.set(c.fam, c);
  }
  return [...r.values()];
}

/* ---------- Sesión ---------- */
export const MINUTOS = { objetivo: 25, maximo: 30, repaso: 12 };
/**
 * catalogo: [{ key, e, pack }] solo con lo que se puede practicar.
 * Devuelve { areas, items:[{key, repaso}], minutos, motivo }.
 */
export function armarSesion({ catalogo, intentos, dia, rotacion = {}, evitar = [] }) {
  const est = estados(intentos), finde = [0, 6].includes(diaSemana(dia));
  const areas = rotacion[diaSemana(dia)] || [];
  const items = []; let min = 0;
  const esta = (k) => items.some((x) => x.key === k) || evitar.includes(k);
  const poner = (c, repaso) => { items.push({ key: c.key, repaso }); min += c.e.minutos; };
  const guardias = () => items.filter((x) => catalogo.find((c) => c.key === x.key).e.tipo === "guardia").length;
  const orden = (a, b) => (est[b.key].urgente - est[a.key].urgente) || diasEntre(est[b.key].vence, est[a.key].vence) || 0;
  const vencidos = catalogo.filter((c) => est[c.key] && est[c.key].vence <= dia).sort(orden);
  const nuevos = catalogo.filter((c) => !est[c.key]);

  // El caso del fin de semana se reserva primero, así siempre entra.
  const deGuardia = (l) => l.find((c) => c.e.tipo === "guardia" && !esta(c.key));
  const caso = finde && (deGuardia(nuevos) || deGuardia(vencidos)); // el repaso de un caso también entra entre semana
  const reservado = caso ? caso.e.minutos : 0;

  for (const c of vencidos) {
    if (c === caso || esta(c.key) || (c.e.tipo === "guardia" && (caso || guardias()))) continue;
    const urgente = est[c.key].urgente;
    if (min + c.e.minutos <= MINUTOS.repaso || (!min && min + reservado + c.e.minutos <= MINUTOS.maximo) || (urgente && min + reservado + c.e.minutos <= MINUTOS.objetivo)) poner(c, true);
  }
  // Lo nuevo: primero el área del día; si se terminó, la que más tiene sin ver. Alterna tipos para no repetir la misma dinámica.
  const sinVer = (a) => nuevos.filter((c) => c.e.area === a && c.e.tipo !== "guardia" && !esta(c.key)).length;
  const resto = [...new Set(nuevos.map((c) => c.e.area))].filter((a) => !areas.includes(a)).sort((a, b) => sinVer(b) - sinVer(a));
  let previo = null;
  for (const grupo of [areas, ...resto.map((a) => [a])]) {
    for (;;) {
      const l = nuevos.filter((c) => grupo.includes(c.e.area) && c.e.tipo !== "guardia" && !esta(c.key) && min + reservado + c.e.minutos <= MINUTOS.maximo);
      if (!l.length || min + reservado >= MINUTOS.objetivo - 2) break;
      const n = Math.min(...l.map((c) => c.e.nivel)), c = l.find((x) => x.e.nivel === n && x.e.tipo !== previo) || l.find((x) => x.e.nivel === n);
      poner(c, false); previo = c.e.tipo;
    }
    if (min + reservado >= MINUTOS.objetivo - 2) break;
  }
  // Si queda lugar, más repaso vencido y después lo que está por vencer.
  const proximos = catalogo.filter((c) => est[c.key] && est[c.key].vence > dia && est[c.key].dia < dia).sort(orden);
  for (const c of [...vencidos, ...proximos]) {
    if (c === caso || esta(c.key) || (c.e.tipo === "guardia" && (caso || guardias()))) continue;
    if (min + reservado >= MINUTOS.objetivo - 5) break;
    if (min + reservado + c.e.minutos <= MINUTOS.maximo) poner(c, true);
  }
  if (caso) poner(caso, !!est[caso.key]);
  // Sin nada pendiente (por ejemplo, otra vuelta el mismo día con todo visto): lo más viejo.
  if (!items.length) for (const c of catalogo.filter((c) => est[c.key]).sort((a, b) => diasEntre(est[b.key].dia, est[a.key].dia))) {
    if (min + c.e.minutos <= MINUTOS.objetivo && !esta(c.key)) poner(c, true);
  }
  return { dia, areas, items, minutos: min };
}

/** Lo que más conviene repasar: primero lo que se dio por seguro y no era, después lo que falló y lo más atrasado. */
export function paraRepasar(catalogo, intentos, dia, tope = 3) {
  const est = estados(intentos);
  return catalogo.filter((c) => est[c.key] && (est[c.key].nivel === "repasar" || est[c.key].vence <= dia))
    .sort((a, b) => est[b.key].urgente - est[a.key].urgente || (est[b.key].nivel === "repasar") - (est[a.key].nivel === "repasar") || diasEntre(est[b.key].vence, est[a.key].vence))
    .slice(0, tope).map((c) => ({ ...c, porque: est[c.key].urgente ? "Lo diste por seguro y no era" : est[c.key].nivel === "repasar" ? "La última vez no salió" : "Ya le toca volver" }));
}

/* ---------- Resumen para mandar ---------- */
const fecha = (dia) => `${Number(dia.slice(8))}/${Number(dia.slice(5, 7))}`, plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
/** Texto corto para WhatsApp: cuánto practicó, cómo le fue y qué marcó. No lleva respuestas ni notas del manual. */
export function resumen({ sesiones, intentos, marcas, nombre, area }) {
  const l = intentos.filter((x) => !x.extra), bien = (x) => x.filter((y) => y.bien).length; if (!l.length) return "";
  const dias = [...new Set(l.map((x) => x.dia))].sort(), min = suma(sesiones.map((s) => s.min)), seg = l.filter((x) => x.confianza === "seguro"), por = new Map(), vivas = l.filter((x) => x.reto != null).length, mas = intentos.filter((x) => x.extra && x.reto != null).length;
  for (const x of l) { const a = area(x.key); if (a) por.set(a, [...(por.get(a) || []), x]); }
  const como = [["facil", "fácil"], ["justa", "justa"], ["dificil", "difícil"]].map(([k, t]) => [sesiones.filter((s) => s.parecio === k).length, t]).filter(([n]) => n);
  return [`Mi entrenamiento${dias.length > 1 ? `, del ${fecha(dias[0])} al ${fecha(dias.at(-1))}` : `, ${fecha(dias[0])}`}`,
    `Practiqué ${plural(dias.length, "día", "días")}: ${plural(sesiones.length, "sesión terminada", "sesiones terminadas")}${sesiones.length ? `, de unos ${Math.max(1, Math.round(min / sesiones.length))} min` : ""}.`,
    `Bien: ${bien(l)} de ${l.length}. Cuando dije «seguro»: ${bien(seg)} de ${seg.length}.`,
    como.length && `Me resultaron: ${como.map(([n, t]) => `${n} ${t}${n > 1 ? (t === "justa" ? "s" : "es") : ""}`).join(", ")}.`,
    "", "Por área:", ...[...por].map(([a, x]) => `- ${a}: ${bien(x)} de ${x.length}`),
    vivas > 0 && `Escalera viva: ${plural(vivas, "hecha", "hechas")} y ${plural(mas, "situación más", "situaciones más")} por mi cuenta.`,
    ...(marcas.length ? ["", "Marqué que algo está mal en:", ...marcas.map((m) => `- ${nombre(m.key)}${m.texto ? `: ${m.texto}` : ""}`)] : [])].filter((x) => x !== 0 && x !== false).join("\n");
}

/* ---------- Racha ---------- */
/** Días seguidos con comodines: un día sin practicar gasta uno en vez de cortar la racha. Se gana uno cada 5 días practicados. */
export const COMODINES = { inicio: 2, maximo: 2, cada: 5 };
export function racha(dias, hoy) {
  const hechos = new Set(dias.filter((d) => d <= hoy)); let n = 0, com = COMODINES.inicio, ganados = 0; const marca = {};
  if (!hechos.size) return { dias: 0, comodines: com, marca };
  let d = [...hechos].sort()[0];
  for (; d <= hoy; d = sumarDias(d, 1)) {
    if (hechos.has(d)) { n++; marca[d] = "hecho"; if (++ganados % COMODINES.cada === 0) com = Math.min(com + 1, COMODINES.maximo); }
    else if (d === hoy) marca[d] = "pendiente";
    else if (com > 0 && n > 0) { com--; marca[d] = "comodin"; }
    else { n = 0; marca[d] = "nada"; }
  }
  return { dias: n, comodines: com, marca };
}
