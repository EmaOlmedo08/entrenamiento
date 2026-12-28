// El dibujo de la escalera viva: igual que «en línea», y los contactos de las entradas se tocan.
import { s, L, T } from "./figura.js";
import { h } from "./base.js";
const ANCHO = 328, FIN = 256;
/** vista: lo que devuelve ciclo(). tocar(dir): qué hacer al tocar una entrada. marcadas: entradas que conviene tocar ahora. */
export function dibujarPrograma(e, vista, { tocar, marcadas } = {}) {
  const nombre = Object.fromEntries([...e.entradas, ...e.salidas].map((x) => [x.dir, x.nombre])), entrada = new Set(e.entradas.map((x) => x.dir)), g = [], botones = []; let alto = 4;
  e.programa.forEach((p, i) => {
    const y = alto + 74, y2 = y + 88, paso = (FIN - 12) / p.contactos.length, v = vista[i]; g.push(T(22, alto + 16, p.nota, "suave", "start"));
    const contacto = (k, cx, cy, llega, pasa, vale) => {
      const si = llega && pasa;
      g.push(marcadas?.includes(k.de) && s("rect", { x: cx - 37, y: cy - 53, width: 74, height: 86, rx: 6, class: "aca" }), L(`M${cx - 9} ${cy - 11}V${cy + 11}M${cx + 9} ${cy - 11}V${cy + 11}${k.tipo === "nc" ? `M${cx - 14} ${cy + 10}L${cx + 14} ${cy - 10}` : ""}`, "g " + (si ? "si" : "")), T(cx, cy - 34, nombre[k.de], "suave"), T(cx, cy - 17, k.de, "rot"), T(cx, cy + 27, vale ? 1 : 0, "rot " + (vale ? "si" : "suave")));
      if (tocar && entrada.has(k.de) && (!marcadas || marcadas.includes(k.de))) botones.push({ k, x: cx - paso / 2 + 2, y: cy - 50, w: paso - 4, vale });
    };
    let x = 12;
    p.contactos.forEach((k, j) => {
      const c = v.contactos[j], a = 12 + paso * j, cx = a + paso / 2, b = a + paso, on = (z) => (z ? "si" : "");
      g.push(L(`M${x} ${y}H${cx - 9}`, on(c.llega)), L(`M${cx + 9} ${y}H${b}`, on(c.llega && c.pasa)));
      if (k.paralelo) { g.push(L(`M${a + 5} ${y}V${y2}H${cx - 9}`, on(c.llega)), L(`M${cx + 9} ${y2}H${b - 5}V${y}`, on(c.llega && c.pasa2)), c.sale && L(`M${b - 5} ${y}H${b}`, "si")); contacto(k.paralelo, cx, y2, c.llega, c.pasa2, c.vale2); }
      contacto(k, cx, y, c.llega, c.pasa, c.vale); x = b;
    });
    const c = v.si ? "si" : ""; g.push(L(`M${FIN} ${y}H266`, c), L(`M276 ${y - 12}q-10 12 0 24M300 ${y - 12}q10 12 0 24`, "g " + c), L(`M305 ${y}H316`), T(288, y + 6, v.si ? 1 : 0, "rot " + (v.si ? "si" : "suave")), T(284, y - 34, nombre[p.bobina], "suave"), T(284, y - 17, p.bobina, "rot"));
    alto = (p.contactos.some((k) => k.paralelo) ? y2 : y) + 36;
  });
  const alt = e.programa.map((p, i) => `Renglón ${i + 1}: ${p.contactos.map((k) => `${uno(k, nombre)}${k.paralelo ? ` o ${uno(k.paralelo, nombre)}` : ""}`).join(" y ")}; bobina ${nombre[p.bobina]} en ${vista[i].si ? 1 : 0}`).join(". ");
  return h("figure", { class: "figura viva" }, h("div", {}, s("svg", { viewBox: `0 0 ${ANCHO} ${alto}`, role: "img", "aria-label": alt }, L(`M12 24V${alto - 6}M316 24V${alto - 6}`, "g"), g),
    botones.map(({ k, x, y, w, vale }) => h("button", { type: "button", class: "contacto", "aria-label": `${nombre[k.de]}, ${k.de}, en ${vale ? 1 : 0}`, style: `left:${(x / ANCHO) * 100}%;width:${(w / ANCHO) * 100}%;top:${(y / alto) * 100}%;height:${(84 / alto) * 100}%`, on: { click: () => tocar(k.de) } }))));
}
const uno = (k, nombre) => `contacto ${k.tipo === "nc" ? "cerrado" : "abierto"} de ${nombre[k.de]} (${k.de})`;
