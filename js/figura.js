// Dibujos técnicos a partir de datos: un pack dice qué hay y qué valores tiene; el trazo es siempre el mismo.
import { nb } from "./base.js";
const N = "http://www.w3.org/2000/svg";
const s = (t, a, ...h) => { const e = document.createElementNS(N, t); for (const [k, v] of Object.entries(a || {})) if (v != null && v !== false) e.setAttribute(k, v); e.append(...h.flat(9).filter((x) => x != null && x !== false)); return e; };
const L = (d, c = "") => s("path", { d, class: "l " + c }), T = (x, y, t, c = "", a = "middle") => s("text", { x, y, class: c, "text-anchor": a }, String(t));
const miles = (n) => String(n).replace(".", ",");
const marco = (alto, alt, ...h) => { const f = document.createElement("figure"); f.className = "figura"; f.append(s("svg", { viewBox: `0 0 328 ${alto}`, role: "img", "aria-label": alt }, h)); return f; };

/* Programa en contactos, como se ve en línea: lo verde está cumplido. */
function escalera(f) {
  const alto = 88, y0 = 62, g = [];
  f.peldanos.forEach((p, i) => {
    const y = y0 + i * alto, n = p.contactos.length, paso = 210 / n; let pasa = true, x = 12;
    g.push(T(22, y - 40, p.nota, "suave", "start"));
    p.contactos.forEach((k, j) => {
      const cx = 12 + paso * (j + 0.5); g.push(L(`M${x} ${y}H${cx - 9}`, pasa ? "si" : ""));
      pasa = pasa && (k.tipo === "nc" ? !k.vale : k.vale);
      g.push(L(`M${cx - 9} ${y - 11}V${y + 11}M${cx + 9} ${y - 11}V${y + 11}${k.tipo === "nc" ? `M${cx - 14} ${y + 10}L${cx + 14} ${y - 10}` : ""}`, "g " + (pasa ? "si" : "")), T(cx, y - 16, k.nombre, "rot")); x = cx + 9;
    });
    g.push(L(`M${x} ${y}H262`, pasa ? "si" : ""), L(`M272 ${y - 12}q-10 12 0 24M296 ${y - 12}q10 12 0 24`, "g " + (pasa ? "si" : "")), L(`M301 ${y}H316`), T(284, y - 16, p.bobina, "rot"), f.valores && T(284, y + 6, pasa ? 1 : 0, "rot " + (pasa ? "si" : "")));
  });
  const fin = y0 + (f.peldanos.length - 1) * alto + 24;
  return marco(fin + 8, f.alt, L(`M12 14V${fin}M316 14V${fin}`, "g"), g);
}

/* La misma medida en varias unidades, una regla debajo de la otra. */
function escala(f, v = {}) {
  const val = (x) => (typeof x === "string" ? v[x] : x), x0 = 74, x1 = 312, m = f.marca, r = f.reglas[m.en], p = (val(m.valor) - val(r.de)) / (val(r.a) - val(r.de)), x = x0 + (x1 - x0) * p, al = f.reglas.length * 40 + 12;
  return marco(al, f.alt, L(`M${x} 14V${al - 14}`, "marca"), f.reglas.map((q, i) => {
    const y = 26 + i * 40, aca = i === m.en, pide = i === m.pide;
    return [T(0, y + 5, q.unidad, "rot", "start"), L(`M${x0} ${y}H${x1}M${x0} ${y - 6}V${y + 6}M${x1} ${y - 6}V${y + 6}`, "g"), T(x0, y + 21, miles(val(q.de)), "suave"), T(x1 + 6, y + 21, miles(val(q.a)), "suave", "end"),
      (aca || pide) && [s("rect", { x: x - 27, y: y - 13, width: 54, height: 26, rx: 5, class: pide ? "pide" : "dato" }), T(x, y + 6, pide ? "?" : miles(val(m.valor)), pide ? "rot pide" : "rot tinta")]];
  }));
}

/* Sensor de tres hilos y entrada del PLC con el común a 0 V, mientras detecta. */
function sensor(f) {
  const uno = (x, tipo) => {
    const p = tipo === "PNP", a = x + 32, b = x + 118, y = 128, si = p ? "si" : "", punto = (py) => s("circle", { cx: a, cy: py, r: 3.6, class: "nudo " + si });
    return [T(x + 76, 14, tipo, "rot"), T(x + 2, 38, "+24 V", "suave", "start"), L(`M${x + 2} 46H${x + 150}`, si), T(x + 2, 227, "0 V", "suave", "start"), L(`M${x + 2} 208H${x + 150}`, si),
      s("rect", { x: x + 6, y: 68, width: 52, height: 120, rx: 6, class: "caja" }),
      // Adentro hay un solo contacto: en el PNP une la salida con +24 V; en el NPN, con 0 V. El otro hilo solo alimenta.
      L(`M${a} 46V68M${a} 188V208`), p && L(`M${a} 46V68`, "si"), p ? L(`M${a} 68V90M${a} 90V110M${a} 110V${y}`, "si") : L(`M${a} ${y}V146M${a} 146V166M${a} 166V188V208`, "g"), s("rect", { x: a - 5, y: (p ? 90 : 146) + 2, width: 10, height: 16, class: "tapa2" }), L(`M${a} ${p ? 110 : 166}L${a + 6} ${p ? 88 : 144}`, p ? "si" : "g"), punto(p ? 90 : 146), punto(p ? 110 : 166),
      L(`M${a} ${y}H${b}V140`, p ? "si" : "g"), s("circle", { cx: b, cy: y, r: 4, class: "borne " + si }), T(b + 2, y - 11, p ? "24 V" : "0 V", "rot " + (p ? "si" : "mal")),
      s("rect", { x: b - 24, y: 140, width: 48, height: 38, rx: 6, class: "caja" + (p ? " prende" : "") }), T(b, 164, p ? "1" : "0", "rot " + (p ? "si" : "mal")), L(`M${b} 178V208`, si)];
  };
  return marco(236, f.alt, uno(0, "PNP"), L("M164 8V226", "corte"), uno(174, "NPN"));
}

/* Tensiones de fase a escala: el neutro corrido queda donde lo ponen las tres medidas. */
function neutro(f) {
  const U = f.linea, k = 214 / U, X = (x) => 57 + x * k, Y = (y) => 212 - y * k, A = [0, 0], B = [U, 0], C = [U / 2, (U * Math.sqrt(3)) / 2], [a, b, c] = f.fases, x = (a * a - b * b + U * U) / (2 * U), O = [x, Math.sqrt(a * a - x * x)], G = [U / 2, C[1] / 3], pt = (q) => `${X(q[0])} ${Y(q[1])}`;
  const rot = (x, y, t) => [s("rect", { x: x - 25, y: y - 15, width: 50, height: 20, rx: 4, class: "tapa" }), T(x, y, `${t} V`, "rot " + (t > 242 ? "mal" : t < 198 ? "aviso" : "si"))];
  return marco(250, f.alt, L(`M${pt(A)}L${pt(B)}L${pt(C)}Z`, "suavel"), [A, B, C].map((q) => L(`M${pt(q)}L${pt(G)}`, "punteada")), [A, B, C].map((q) => L(`M${pt(q)}L${pt(O)}`, "g")),
    s("circle", { cx: X(G[0]), cy: Y(G[1]), r: 5, class: "hueco2" }), s("circle", { cx: X(O[0]), cy: Y(O[1]), r: 6, class: "punto" }), rot((X(0) + X(O[0])) / 2 - 6, (Y(0) + Y(O[1])) / 2 + 2, a), rot(X(O[0]) + 6, Y(0) - 15, b), rot(X(O[0]) - 43, (Y(C[1]) + Y(O[1])) / 2 + 28, c),
    T(X(0) - 8, Y(0) + 6, "L1", "rot", "end"), T(X(U) + 8, Y(0) + 6, "L2", "rot", "start"), T(X(U / 2), Y(C[1]) - 6, "L3", "rot"), T(X(U / 2), Y(0) + 26, "Los tres lados: 380 V", "suave"));
}
const TIPO = { escalera, escala, sensor, neutro };
/** Las figuras de un ejercicio para un lugar: "enunciado" o "explicacion". */
export const figuras = (e, donde, vars) => (e.dibujos || []).filter((f) => f.donde === donde && TIPO[f.tipo]).map((f) => { const g = TIPO[f.tipo](f, vars); if (f.pie) { const c = document.createElement("figcaption"); c.textContent = nb(f.pie); g.append(c); } return g; });
