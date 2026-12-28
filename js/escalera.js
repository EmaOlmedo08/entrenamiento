// Escalera viva: ejecuta un programa en contactos como un PLC, renglón por renglón y de arriba abajo. Sin pantalla.
// La respuesta de cada situación sale de acá: nadie la escribe a mano.
export const bobinas = (e) => [...new Set(e.programa.map((p) => p.bobina))];
const pasa = (k, m) => (k.tipo === "nc" ? !m[k.de] : !!m[k.de]);

/** Un ciclo. m: cuánto vale cada dirección. vista: qué tenía cada contacto cuando se leyó, para dibujarlo. */
export function ciclo(e, m) {
  const x = { ...m }, vista = [];
  for (const p of e.programa) {
    let si = true; const contactos = p.contactos.map((k) => { const v = { llega: si, pasa: pasa(k, x), vale: !!x[k.de] }; if (k.paralelo) Object.assign(v, { pasa2: pasa(k.paralelo, x), vale2: !!x[k.paralelo.de] }); si = si && (v.pasa || !!v.pasa2); v.sale = si; return v; });
    x[p.bobina] = si; vista.push({ contactos, si });
  }
  return { m: x, vista };
}
/** Repite ciclos hasta que nada cambia, como hace un PLC en milésimas. */
export function asentar(e, m) {
  for (let i = 0; i < 20; i++) { const r = ciclo(e, m); if (bobinas(e).every((b) => !!r.m[b] === !!m[b])) return r; m = r.m; }
  throw Error("el programa no se queda quieto: una bobina prende y apaga sin parar");
}
export const reposo = (e) => asentar(e, Object.fromEntries(e.entradas.map((x) => [x.dir, x.reposo])));
/** Un paso deja las entradas como dice «pone», o aprieta y suelta las de «pulsa». */
export function hacer(e, m, paso) {
  if (paso.pone) return asentar(e, { ...m, ...paso.pone });
  const con = (f) => Object.fromEntries(paso.pulsa.map((d) => [d, f(e.entradas.find((x) => x.dir === d).reposo)]));
  return asentar(e, { ...asentar(e, { ...m, ...con((r) => !r) }).m, ...con((r) => r) });
}
export const toca = (paso) => paso.pulsa || Object.keys(paso.pone);
/** Todos los estados de una situación: el de reposo y uno después de cada paso. */
export const recorrer = (e, i) => e.retos[i].pasos.reduce((l, p) => [...l, hacer(e, l.at(-1).m, p)], [reposo(e)]);
export const quedan = (e, i) => { const { m } = recorrer(e, i).at(-1); return bobinas(e).filter((b) => m[b]); };
export const acierta = (e, i, marcadas) => { const q = quedan(e, i), x = marcadas.filter((b) => b !== "ninguna"); return q.length === x.length && q.every((b) => x.includes(b)); };
/** Otra situación: nunca la misma dos veces seguidas. */
export function sortearReto(e, antes) { const l = e.retos.map((_, i) => i).filter((i) => i !== antes); return l[Math.floor(Math.random() * l.length)]; }

export function revisarEscalera(e, mal) {
  const txt = (x, n) => typeof x === "string" && x.trim() !== "" && x.length <= n, lista = (x, a, b) => Array.isArray(x) && x.length >= a && x.length <= b, dir = (x) => typeof x === "string" && /^[IQM]\d+(\.[0-7])?$/.test(x);
  if (!lista(e.entradas, 1, 6) || e.entradas.some((x) => !dir(x.dir) || !txt(x.nombre, 10) || typeof x.reposo !== "boolean")) return mal("cada entrada lleva dir, nombre de hasta 10 letras y reposo");
  if (!lista(e.salidas, 1, 4) || e.salidas.some((x) => !dir(x.dir) || !txt(x.nombre, 10))) return mal("cada salida lleva dir y nombre de hasta 10 letras");
  const ent = e.entradas.map((x) => x.dir), sal = e.salidas.map((x) => x.dir), todas = [...ent, ...sal]; if (new Set(todas).size !== todas.length) return mal("hay direcciones repetidas");
  const con = (k) => k && ["na", "nc"].includes(k.tipo) && todas.includes(k.de);
  if (!lista(e.programa, 1, 4) || e.programa.some((p) => !txt(p.nota, 40) || !sal.includes(p.bobina) || !lista(p.contactos, 1, 3) || p.contactos.some((k) => !con(k) || (k.paralelo && !con(k.paralelo))))) return mal("algún renglón del programa no se puede dibujar o nombra una dirección que no existe");
  const usadas = e.programa.flatMap((p) => p.contactos.flatMap((k) => [k.de, k.paralelo?.de])); if (ent.some((d) => !usadas.includes(d))) mal("hay una entrada que el programa no usa"); if (sal.some((d) => !bobinas(e).includes(d))) mal("hay una salida sin bobina");
  if (!lista(e.retos, 3, 8)) return mal("hacen falta de 3 a 8 situaciones");
  const r = e.retos.map((q, i) => {
    if (!txt(q.porque, 420) || !lista(q.pasos, 1, 5) || q.pasos.some((p) => !txt(p.que, 70) || !p.pone === !p.pulsa || !toca(p).length || toca(p).some((d) => !ent.includes(d)))) { mal(`la situación ${i + 1} está incompleta`); return null; }
    try { recorrer(e, i).slice(0, -1).forEach(({ m }, j) => { const p = q.pasos[j]; if (p.pone && Object.entries(p.pone).every(([d, v]) => !!m[d] === v)) mal(`situación ${i + 1}, paso ${j + 1}: no cambia nada`); }); return quedan(e, i).join(); } catch (x) { mal(`situación ${i + 1}: ${x.message}`); return null; }
  });
  if (new Set(r).size < 2) mal("todas las situaciones terminan igual: se aprende de memoria");
}
