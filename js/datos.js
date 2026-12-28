// Lo que se guarda en el teléfono. Un cambio de formato se migra acá; nunca se borra el avance.
import { revisarPack } from "./pack.js";
export const CLAVE = "entrenamiento:datos"; // con prefijo: el laboratorio comparte la misma dirección web
export const VERSION_DATOS = 1;

export const vacio = () => ({ version: VERSION_DATOS, intentos: [], sesiones: [], manual: {}, propias: [], marcas: {}, packs: [], borradores: [], sesion: null, ultimaCopia: null, desde: null });

// Para pasar de la versión N a la N+1: MIGRACIONES[N] = (datos) => datosNuevos. Sumá su prueba en pruebas/datos.test.mjs.
const MIGRACIONES = {};
export function migrar(d) {
  if (!d || typeof d !== "object" || !Number.isInteger(d.version)) throw Error("no son datos de esta app");
  if (d.version > VERSION_DATOS) throw Error("los datos son de una versión más nueva de la app: actualizala primero");
  let x = structuredClone(d);
  while (x.version < VERSION_DATOS) { if (!MIGRACIONES[x.version]) throw Error(`no sé leer la versión ${x.version}`); x = MIGRACIONES[x.version](x); }
  const v = vacio();
  for (const k of Object.keys(v)) if (x[k] === undefined || (Array.isArray(v[k]) && !Array.isArray(x[k]))) x[k] = v[k];
  return x;
}

export class Datos {
  constructor(almacen) { this.almacen = almacen; this.error = null; this.d = this.leer(); }
  leer() {
    const t = this.almacen.getItem(CLAVE);
    if (!t) return vacio();
    try { return migrar(JSON.parse(t)); } catch (x) {
      // Algo no se pudo leer: se aparta una copia y no se pisa.
      this.almacen.setItem(`${CLAVE}:roto:${Date.now()}`, t); this.error = `No se pudo leer lo guardado (${x.message}). Quedó una copia aparte.`;
      return vacio();
    }
  }
  guardar() {
    try { this.almacen.setItem(CLAVE, JSON.stringify(this.d)); this.error = null; return true; } catch (x) { this.error = "El teléfono no dejó guardar. Hacé una copia de seguridad ahora."; return false; }
  }
}

export const copia = (d, ahora = new Date()) => ({ app: "entrenamiento", exportado: ahora.toISOString(), datos: { ...d, sesion: null, ultimaCopia: ahora.toISOString() } });

const porClave = (a, b, clave) => { const m = new Map(a.map((x) => [clave(x), x])); let n = 0; for (const x of b) if (!m.has(clave(x))) { m.set(clave(x), x); n++; } return [[...m.values()], n]; };
/** Junta una copia con lo que ya hay: suma lo que falta y no pierde nada de ninguno de los dos lados. */
/** Un pack dañado no dejaría abrir la app: del que trae la copia entra solo lo que está sano. */
function sano(p) {
  const { errores, ejercicios } = revisarPack(p); if (errores.length) return null;
  const buenos = p.ejercicios.filter((e) => !ejercicios[e.id]?.errores.length); return buenos.length ? { ...p, ejercicios: buenos } : null;
}
export function juntar(actual, archivo) {
  if (archivo?.app !== "entrenamiento") throw Error("ese archivo no es una copia de esta app");
  const o = migrar(archivo.datos), r = structuredClone(actual);
  let n, s;
  [r.intentos, n] = porClave(actual.intentos, o.intentos, (x) => `${x.t}|${x.key}`); r.intentos.sort((a, b) => a.t - b.t);
  [r.sesiones, s] = porClave(actual.sesiones, o.sesiones, (x) => String(x.t)); r.sesiones.sort((a, b) => a.t - b.t);
  [r.propias] = porClave(actual.propias, o.propias, (x) => x.id);
  const reciente = (a, b) => (!a ? b : !b ? a : (b.t || 0) > (a.t || 0) ? b : a);
  for (const c of ["manual", "marcas"]) { r[c] = {}; for (const k of new Set([...Object.keys(actual[c]), ...Object.keys(o[c])])) r[c][k] = reciente(actual[c][k], o[c][k]); }
  const llegan = o.packs.map(sano).filter(Boolean), cuantosEj = (l) => l.reduce((t, p) => t + (p?.ejercicios?.length || 0), 0), rotos = llegan.length < o.packs.length || cuantosEj(llegan) < cuantosEj(o.packs);
  const packs = new Map();
  for (const p of [...actual.packs, ...llegan]) {
    const v = packs.get(p.pack.id); if (!v) { packs.set(p.pack.id, p); continue; }
    const [viejo, nuevo] = p.pack.version > v.pack.version ? [v, p] : [p, v], une = (c) => { const m = new Map(viejo[c].map((x) => [x.id, x])); for (const x of nuevo[c]) if (!(m.get(x.id)?.version > x.version)) m.set(x.id, x); return [...m.values()]; };
    packs.set(p.pack.id, { ...nuevo, areas: une("areas"), ejercicios: une("ejercicios") });
  }
  r.packs = [...packs.values()]; if (!r.borradores.length) r.borradores = structuredClone(o.borradores);
  r.desde = [actual.desde, o.desde].filter(Boolean).sort()[0] || null;
  return { datos: r, nuevos: n, sesiones: s, rotos };
}
