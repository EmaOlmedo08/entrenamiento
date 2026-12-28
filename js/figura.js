// Dibujos técnicos a partir de datos: el pack dice qué hay y qué valores tiene; el trazo es siempre el mismo.
// Formato y ejemplos: docs/dibujos.md
import { nb } from "./base.js";
const N = "http://www.w3.org/2000/svg";
const s = (t, a, ...h) => { const e = document.createElementNS(N, t); for (const [k, v] of Object.entries(a || {})) if (v != null && v !== false) e.setAttribute(k, v); e.append(...h.flat(9).filter((x) => x != null && x !== false)); return e; };
const L = (d, c = "") => s("path", { d, class: "l " + c }), T = (x, y, t, c = "", a = "middle") => s("text", { x, y, class: c, "text-anchor": a }, String(t)), R = (x, y, width, height, c, rx = 5) => s("rect", { x, y, width, height, rx, class: c });
const coma = (n) => String(n).replace(".", ","), entero = (n) => coma(Math.round(n));
const marco = (alto, alt, ...h) => { const f = document.createElement("figure"); f.className = "figura"; f.append(s("svg", { viewBox: `0 0 328 ${alto}`, role: "img", "aria-label": alt }, h)); return f; };
export { s, L, T }; // los usa también js/viva.js
const pasa = (k) => (k.tipo === "nc" ? !k.vale : !!k.vale);

/* Programa en contactos, como se ve en línea: lo verde está cumplido. */
function escalera(f) {
  const alto = 88, y0 = 62, g = [];
  f.peldanos.forEach((p, i) => {
    const y = y0 + i * alto, paso = (p.bloque ? 150 : 210) / p.contactos.length; let si = true, x = 12;
    g.push(p.nota && T(22, y - 40, p.nota, "suave", "start"));
    p.contactos.forEach((k, j) => {
      const cx = 12 + paso * (j + 0.5); g.push(L(`M${x} ${y}H${cx - 9}`, si ? "si" : "")); si = si && pasa(k);
      g.push(L(`M${cx - 9} ${y - 11}V${y + 11}M${cx + 9} ${y - 11}V${y + 11}${k.tipo === "nc" ? `M${cx - 14} ${y + 10}L${cx + 14} ${y - 10}` : ""}`, "g " + (si ? "si" : "")), T(cx, y - 16, k.nombre, "rot")); x = cx + 9;
    });
    if (p.bloque) { g.push(L(`M${x} ${y}H172`, si ? "si" : ""), R(172, y - 17, 72, 38, "caja" + (si ? " prende" : ""), 3), T(208, y - 24, p.bloque.nombre, "rot"), T(208, y + 7, p.bloque.texto, "rot")); si = si && !!p.bloque.cumplido; x = 244; }
    const c = si ? "si" : "";
    g.push(L(`M${x} ${y}H262`, c), L(`M272 ${y - 12}q-10 12 0 24M296 ${y - 12}q10 12 0 24`, "g " + c), L(`M301 ${y}H316`), T(284, y - 16, p.bobina, "rot"), f.valores && T(284, y + 6, si ? 1 : 0, "rot " + c));
  });
  const fin = y0 + (f.peldanos.length - 1) * alto + 26;
  return marco(fin + 8, f.alt, L(`M12 14V${fin}M316 14V${fin}`, "g"), g);
}

/* La misma medida en varias unidades, una regla debajo de la otra. */
function escala(f, v = {}) {
  const val = (x) => (typeof x === "string" ? v[x] : x), lv = f.leida?.valor, lr = f.leida && f.reglas[f.leida.en], menos = lr && lv < val(lr.de), mas = lr && lv > val(lr.a), x0 = menos ? 112 : 74, x1 = mas ? 256 : 312, m = f.marca, donde = (r, n) => (val(n) - val(r.de)) / (val(r.a) - val(r.de)), x = x0 + (x1 - x0) * donde(f.reglas[m.en], m.valor), baja = f.leida ? 7 : 0, sep = f.leida ? 52 : 40, al = 52 + sep * (f.reglas.length - 1) + baja;
  const caja = (cx, y, t, c) => [R(cx - 27, y - 13, 54, 26, c), T(cx, y + 6, t, "rot " + { dato: "tinta", pide: "pide", falla: "tinta" }[c])];
  return marco(al, f.alt, L(`M${x} 14V${al - 14 - baja}`, "marca"), f.reglas.map((q, i) => {
    const y = 26 + i * sep, t = i === m.en ? coma(val(m.valor)) : i === m.pide ? "?" : i === m.da?.en ? coma(m.da.valor) : null;
    return [T(0, y + 5, q.unidad, "rot", "start"), L(`M${x0} ${y}H${x1}M${x0} ${y - 6}V${y + 6}M${x1} ${y - 6}V${y + 6}`, "g"), T(x0, y + 21 + baja, coma(val(q.de)), "suave"), T(x1 + 6, y + 21 + baja, coma(val(q.a)), "suave", "end"),
      f.leida?.en === i && [(menos || mas) && L(menos ? `M60 ${y}H${x0}` : `M${x1} ${y}H300`, "punteada"), caja(menos ? 62 : mas ? 300 : x0 + (x1 - x0) * donde(q, lv), y, coma(lv), "falla")], t !== null && caja(x, y, t, i === m.pide ? "pide" : "dato")];
  }));
}

/* Circuitos en serie, uno por renglón: verde hasta donde llega la tensión. */
function conexion(f) {
  const g = []; let arriba = 0;
  f.circuitos.forEach((q, i) => {
    const doble = q.elementos.some((k) => k.paralelo), y = 60 + arriba, fin = q.carga ? 216 : 316, paso = (fin - 52) / q.elementos.length; let si = true, x = 4;
    g.push(T(4, y - 40, q.nota, "nota", "start"), T(4, y - 9, q.desde, "suave", "start"));
    q.elementos.forEach((k, j) => {
      const cx = 52 + paso * (j + 0.5), c0 = si ? "si" : "", ancho = k.tipo === "resistencia" ? 27 : 15; g.push(L(`M${x} ${y}H${cx - ancho}`, c0)); x = cx + ancho;
      if (k.tipo === "resistencia") g.push(R(cx - 27, y - 13, 54, 26, "caja prende", 2), T(cx, y + 6, k.valor, "rot"), k.cae && T(cx, y + 31, k.cae, "rot mal"));
      else if (k.tipo === "corte") { g.push(L(`M${cx - 8} ${y - 8}L${cx + 8} ${y + 8}M${cx + 8} ${y - 8}L${cx - 8} ${y + 8}`, "g mal"), T(cx, y + 31, "cortado", "mal")); si = false; }
      else {
        const llega = si, dos = k.paralelo && [k, k.paralelo]; si = llega && (dos || [k]).some((z) => z.cerrado);
        const contacto = (z, yy) => { const p = llega && z.cerrado ? "si" : ""; g.push(L(z.cerrado ? `M${cx - 15} ${yy}L${cx + 17} ${yy - 4}` : `M${cx - 15} ${yy}L${cx + 12} ${yy - 15}`, "g " + p), s("circle", { cx: cx - 15, cy: yy, r: 3.6, class: "nudo " + c0 }), s("circle", { cx: cx + 15, cy: yy, r: 3.6, class: "nudo " + (si ? "si" : "") })); };
        contacto(k, y);
        // El segundo contacto va debajo, en paralelo: alcanza con que cierre uno de los dos.
        if (dos) { g.push(L(`M${cx - 36} ${y}V${y + 46}H${cx - 15}`, c0), L(`M${cx + 15} ${y + 46}H${cx + 36}V${y}`, si ? "si" : ""), T(cx, y + 26, k.paralelo.nombre, "rot")); contacto(k.paralelo, y + 46); }
        const est = (z) => `${z.tipo.toUpperCase()}, ${z.cerrado ? "cerrado" : "abierto"}`;
        if (!dos) g.push(T(cx, y + 31, est(k), "suave")); else if (est(k) === est(k.paralelo)) g.push(T(cx, y + 77, est(k) + "s", "suave"));
      }
      if (k.nombre) g.push(T(cx, y - 20, k.nombre, "rot"));
    });
    const c = si ? "si" : ""; g.push(L(`M${x} ${y}H${q.carga ? 222 : 324}`, c));
    if (q.carga) g.push(R(222, y - 16, 60, 32, "caja" + (si ? " prende" : "")), T(252, y + 6, si ? q.carga.si : q.carga.no, "rot " + (si ? "si" : "mal")), T(252, y - 23, q.carga.nombre, "rot"), L(`M282 ${y}H324`, c));
    g.push(T(324, y + 31, q.hasta, "suave", "end")); arriba += doble ? 142 : 96;
  });
  return marco(arriba + 4, f.alt, g);
}

/* Sensores de tres hilos y entrada del PLC, mientras detectan. comun: a qué va el otro lado de la entrada, 0 o 24. */
function sensor(f) {
  const uno = (x, tipo) => {
    const p = tipo === "PNP", a = x + 32, b = x + 118, y = 128, on = p === (f.comun === 0), si = on ? "si" : "", vivo = p ? "si" : "", punto = (py) => s("circle", { cx: a, cy: py, r: 3.6, class: "nudo " + si });
    // Adentro hay un solo contacto: en el PNP une la salida con +24 V; en el NPN, con 0 V. El otro hilo solo alimenta.
    const [p1, p2] = p ? [90, 110] : [146, 166], hilo = on ? "si" : "g";
    return [T(x + 76, 17, tipo, "rot"), T(x + 2, 38, "+24 V", "suave", "start"), L(`M${x + 2} 46H${x + 150}`, si), T(x + 2, 227, "0 V", "suave", "start"), L(`M${x + 2} 208H${x + 150}`, si), R(x + 6, 68, 52, 120, "caja", 6),
      L(`M${a} 46V68M${a} 188V208`), p ? L(`M${a} 46V${p1}M${a} ${p2}V${y}`, hilo) : L(`M${a} ${y}V${p1}M${a} ${p2}V208`, hilo), L(`M${a} ${p2}L${a + 3} ${p1 - 3}`, hilo), punto(p1), punto(p2),
      f.comun === 0 ? [L(`M${a} ${y}H${b}V140`, hilo), L(`M${b} 178V208`, si)] : [L(`M${a} ${y}H${b}V122`, hilo), L(`M${b} 84V46`, si)], s("circle", { cx: b, cy: y, r: 4, class: "borne " + vivo }), T(b + (f.comun === 0 ? 2 : 0), y + (f.comun === 0 ? -11 : 24), p ? "24 V" : "0 V", "rot " + si),
      R(b - 24, f.comun === 0 ? 140 : 84, 48, 38, "caja" + (on ? " prende" : ""), 6), T(b, f.comun === 0 ? 164 : 108, on ? "1" : "0", "rot " + (on ? "si" : "mal"))];
  };
  return marco(236, f.alt, uno(0, "PNP"), L("M164 8V226", "corte"), uno(174, "NPN"));
}

/* Tensiones de fase a escala: el neutro queda donde lo ponen las tres medidas. */
const lugarNeutro = ({ linea: U, fases: [a, b] }) => { const x = (a * a - b * b + U * U) / (2 * U); return [x, Math.sqrt(a * a - x * x)]; };
function neutro(f) {
  const U = f.linea, k = 214 / U, X = (x) => 57 + x * k, Y = (y) => 212 - y * k, A = [0, 0], B = [U, 0], C = [U / 2, (U * Math.sqrt(3)) / 2], [a, b, c] = f.fases, O = lugarNeutro(f), G = [U / 2, C[1] / 3], pt = (q) => `${X(q[0])} ${Y(q[1])}`, sano = U / Math.sqrt(3);
  const color = (t) => (t > sano * 1.1 ? "mal" : t < sano * 0.9 ? "aviso" : "si");
  // El valor va sobre su línea, corrido hacia el lado contrario a la punteada, y del mismo color.
  const rot = (q, t, en, corre) => { const x = X(q[0] + (O[0] - q[0]) * en), y = Y(q[1] + (O[1] - q[1]) * en), nx = Y(O[1]) - Y(q[1]), ny = X(q[0]) - X(O[0]), n = Math.hypot(nx, ny), g = nx * (X(G[0]) - x) + ny * (Y(G[1]) - y) > 0 ? -1 : 1, x2 = x + (g * corre * nx) / n, y2 = y + (g * corre * ny) / n; return [R(x2 - 23, y2 - 9, 46, 18, "tapa", 4), T(x2, y2 + 6, `${t} V`, "rot " + color(t))]; };
  return marco(250, f.alt, L(`M${pt(A)}L${pt(B)}L${pt(C)}Z`, "suavel"), [A, B, C].map((q) => L(`M${pt(q)}L${pt(G)}`, "punteada")), [A, B, C].map((q, i) => L(`M${pt(q)}L${pt(O)}`, "g " + color(f.fases[i]))),
    s("circle", { cx: X(G[0]), cy: Y(G[1]), r: 5, class: "hueco2" }), s("circle", { cx: X(O[0]), cy: Y(O[1]), r: 6, class: "punto" }), rot(A, a, 0.55, 13), rot(B, b, 0.5, 5), rot(C, c, 0.66, 3),
    T(X(0) - 8, Y(0) + 6, "L1", "rot", "end"), T(X(U) + 8, Y(0) + 6, "L2", "rot", "start"), T(X(U / 2), Y(C[1]) - 6, "L3", "rot"), T(X(U / 2), Y(0) + 26, `Los tres lados: ${U} V`, "suave"));
}

/* Los tres bobinados del motor en cada conexión, con la tensión que recibe cada uno. */
function bobinados(f) {
  const bob = (x1, y1, x2, y2, c) => { const d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d], a = [x1 + u[0] * (d / 2 - 22), y1 + u[1] * (d / 2 - 22)], b = [x1 + u[0] * (d / 2 + 22), y1 + u[1] * (d / 2 + 22)]; return [L(`M${x1} ${y1}L${a[0]} ${a[1]}M${b[0]} ${b[1]}L${x2} ${y2}`), L(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, "bobina " + c)]; };
  const uno = (x, tit, v, estrella) => {
    const c = v > f.bobinado * 1.05 ? "mal" : v < f.bobinado * 0.95 ? "aviso" : "si", A = [x + 12, 150], B = [x + 140, 150], C = [x + 76, 40], O = [x + 76, 113];
    return [T(x + 76, 17, tit, "rot"), estrella ? [A, B, C].map((q) => bob(...q, ...O, c)) : [bob(...A, ...B, c), bob(...B, ...C, c), bob(...C, ...A, c)], [A, B, C, ...(estrella ? [O] : [])].map((q) => s("circle", { cx: q[0], cy: q[1], r: 4, class: "nudo" })), T(x + 76, 180, `${entero(c === "si" ? f.bobinado : v)} V`, "grande " + c), T(x + 76, 200, "en cada bobinado", "suave")];
  };
  return marco(210, f.alt, uno(0, "Estrella", f.linea / Math.sqrt(3), true), L("M164 8V202", "corte"), uno(176, "Triángulo", f.linea, false));
}

/* Corte de un rodamiento, su eje y su caja. Con medidas: separado, como en el plano. Con casos: por dónde pasa la fuerza al empujar cada aro. */
const bola = (cx, cy, r, c) => s("circle", { cx, cy, r, class: "caja " + c });
function montaje(f) {
  if (f.medidas) {
    const m = f.medidas, cota = (x0, x1, y, t, arriba) => [L(`M${x0} ${y}H${x1}M${x0} ${y - 5}V${y + 5}M${x1} ${y - 5}V${y + 5}`), T(164, arriba ? y - 8 : y + 20, t, "rot")];
    const aro = (x) => R(x, 76, 24, 40, "metal", 3);
    return marco(302, f.alt, cota(72, 256, 26, `Aro exterior ${m.aro}`, true), cota(124, 204, 62, `Agujero ${m.agujero}`, true), aro(72), aro(100), aro(204), aro(232), bola(98, 96, 9, "prende2"), bola(230, 96, 9, "prende2"),
      L("M164 70V226", "corte"), L("M20 152H72V204H92V226H20ZM308 152H256V204H236V226H308Z", "pieza"), L("M124 140H204V226H124Z", "pieza"), T(46, 184, "Caja", "suave"), T(282, 184, "Caja", "suave"), T(148, 178, "Eje", "suave"),
      cota(124, 204, 240, `Eje ${m.eje}`), cota(72, 256, 276, `Alojamiento ${m.caja}`));
  }
  const uno = (x, q) => {
    const ap = (k) => q.aprieta.includes(k), em = (k) => q.empuja.includes(k), cruza = ["interior", "exterior"].some((k) => ap(k) && !em(k)), y = 96;
    const flecha = (cx, c) => L(`M${cx} 46V74M${cx - 6} 66L${cx} 75L${cx + 6} 66`, "g " + c);
    return [T(x + 76, 18, q.nota, "nota"), L(`M${x + 4} 34V214`, "corte"), L(`M${x + 4} 84H${x + 36}V210H${x + 4}`, "pieza"), L(`M${x + 104} 112H${x + 148}V210H${x + 92}V176H${x + 104}Z`, "pieza"), T(x + 20, 200, "Eje", "suave"), T(x + 122, 200, "Caja", "suave"),
      R(x + 37, y, 20, 48, "metal", 3), R(x + 83, y, 20, 48, "metal", 3), bola(x + 70, y + 24, 12, cruza ? "falla2" : "prende2"),
      em("interior") && flecha(x + 47, ap("interior") ? "si" : ""), em("exterior") && flecha(x + 93, ap("exterior") ? "si" : ""), R(em("interior") ? x + 37 : x + 83, 77, em("interior") && em("exterior") ? 66 : 20, 15, "util", 2),
      ap("interior") && L(`M${x + 36} ${y + 2}V${y + 46}`, "aprieta"), ap("exterior") && L(`M${x + 104} ${y + 18}V${y + 46}`, "aprieta"), cruza && L(em("exterior") ? `M${x + 92} ${y + 24}H${x + 48}` : `M${x + 48} ${y + 24}H${x + 92}`, "g mal"),
      T(x + 76, 236, cruza ? "pasa por las bolas" : "cada aro, su fuerza", "rot " + (cruza ? "mal" : "si"))];
  };
  return marco(246, f.alt, uno(0, f.casos[0]), L("M164 8V238", "corte"), uno(176, f.casos[1]));
}

/* Cilindro de simple efecto con bomba de mano. llave: null, "abierta" o "cerrada". vuelve: marca por dónde vuelve el aceite. */
function hidraulico(f) {
  const v = f.vuelve ? "mal" : "", c = f.llave === "cerrada" ? "mal" : "si";
  return marco(252, f.alt, R(16, 12, 88, 26, "caja", 4), T(60, 31, f.carga, "rot"), L("M60 38V104", "g"), R(29, 105, 62, 66, "aceite", 0), L("M28 60V172H92V88M92 76V60M28 60H54M66 60H92M30 104H90", "g"), L("M96 82H106"), T(110, 80, "Orificio,", "suave", "start"), T(110, 97, "seco", "suave", "start"),
    L("M60 172V196H166V46H300"), f.llave && [R(152, 126, 28, 28, "tapa", 0), L("M155 128L177 152H155L177 128Z", "g " + c), T(148, 137, "Llave", "rot " + c, "end"), T(148, 155, f.llave, "rot " + c, "end")],
    s("circle", { cx: 206, cy: 46, r: 4, class: "nudo" }), L("M206 46V78M206 104V132M206 160V222", v), L("M195 86L206 104L217 86", "g"), s("circle", { cx: 206, cy: 84, r: 6, class: "borne" }), s("circle", { cx: 206, cy: 146, r: 14, class: "borne" }), L("M199 143L206 133L213 143", "g"),
    L("M300 46V104M300 128V222", v), L("M289 104H311L289 128H311Z", "g"), T(218, 76, "Antirretorno", "suave", "start"), T(226, 151, "Bomba", "suave", "start"), T(282, 121, "Descarga", "suave", "end"), L("M184 204V240H322V204", "g"), L("M186 214H320", "suavel"), T(253, 233, "Depósito", "suave"));
}

const TIPO = { escalera, escala, conexion, sensor, neutro, bobinados, montaje, hidraulico };
/** Las figuras de un ejercicio para un lugar: "enunciado" o "explicacion". */
export const figuras = (e, donde, vars) => (e.dibujos || []).filter((f) => f.donde === donde).map((f) => { const g = TIPO[f.tipo](f, vars); if (f.pie) { const c = document.createElement("figcaption"); c.textContent = nb(f.pie); g.append(c); } return g; });

/* ---------- Control de forma: un dibujo mal cargado no llega a la pantalla ---------- */
const CAMPOS = { escalera: ["peldanos", "valores"], escala: ["reglas", "marca", "leida"], conexion: ["circuitos"], sensor: ["comun"], neutro: ["linea", "fases"], bobinados: ["linea", "bobinado"], montaje: ["medidas", "casos"], hidraulico: ["carga", "llave", "vuelve"] };
const txt = (x, max) => typeof x === "string" && x.trim() !== "" && x.length <= max, lista = (x, a, b) => Array.isArray(x) && x.length >= a && x.length <= b, dentro = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
const solo = (o, ...c) => o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).every((k) => c.includes(k));
const REVISA = {
  escalera: (f) => lista(f.peldanos, 1, 4) && f.peldanos.every((p) => solo(p, "nota", "contactos", "bloque", "bobina") && (p.nota === undefined || txt(p.nota, 40)) && txt(p.bobina, 7) && lista(p.contactos, 1, p.bloque ? 2 : 3) && p.contactos.every((k) => solo(k, "tipo", "nombre", "vale") && ["na", "nc"].includes(k.tipo) && txt(k.nombre, p.contactos.length > 2 || p.bloque ? 9 : 12) && typeof k.vale === "boolean") && (!p.bloque || (solo(p.bloque, "nombre", "texto", "cumplido") && txt(p.bloque.nombre, 8) && txt(p.bloque.texto, 8))) || false),
  escala: (f, e) => {
    const v = (x) => Number.isFinite(x) || (typeof x === "string" && Object.hasOwn(e.variables || {}, x)), m = f.marca, puesto = (i) => Number.isInteger(i) && i >= 0 && i < f.reglas.length;
    return lista(f.reglas, 2, 4) && f.reglas.every((r) => solo(r, "unidad", "de", "a") && txt(r.unidad, 8) && v(r.de) && v(r.a) && r.de !== r.a) && solo(m, "en", "valor", "pide", "da") && puesto(m.en) && v(m.valor) && (m.pide === undefined || (puesto(m.pide) && m.pide !== m.en)) && (m.da === undefined || (solo(m.da, "en", "valor") && puesto(m.da.en) && Number.isFinite(m.da.valor))) && (f.leida === undefined || (solo(f.leida, "en", "valor") && puesto(f.leida.en) && Number.isFinite(f.leida.valor)));
  },
  conexion: (f) => lista(f.circuitos, 1, 4) && f.circuitos.every((q) => solo(q, "nota", "desde", "hasta", "elementos", "carga") && txt(q.nota, 42) && txt(q.desde, 8) && txt(q.hasta, 8) && lista(q.elementos, 1, 3) && q.elementos.every((k) => solo(k, "tipo", "nombre", "cerrado", "valor", "cae", "paralelo") && (k.paralelo === undefined || (["na", "nc"].includes(k.tipo) && txt(k.nombre, 12) && solo(k.paralelo, "tipo", "nombre", "cerrado") && ["na", "nc"].includes(k.paralelo.tipo) && txt(k.paralelo.nombre, 12) && typeof k.paralelo.cerrado === "boolean")) && ["na", "nc", "corte", "resistencia"].includes(k.tipo) && (k.nombre === undefined || txt(k.nombre, 14)) && (k.tipo === "resistencia" ? txt(k.valor, 6) : k.tipo === "corte" || typeof k.cerrado === "boolean")) && (q.carga === undefined || (solo(q.carga, "nombre", "si", "no") && txt(q.carga.nombre, 10) && txt(q.carga.si, 6) && txt(q.carga.no, 6)))),
  sensor: (f) => f.comun === 0 || f.comun === 24,
  neutro: (f) => dentro(f.linea, 100, 1000) && lista(f.fases, 3, 3) && f.fases.every((x) => dentro(x, 1, f.linea)),
  bobinados: (f) => dentro(f.linea, 100, 1000) && dentro(f.bobinado, 100, 1000),
  montaje: (f) => (f.medidas ? !f.casos && solo(f.medidas, "aro", "agujero", "eje", "caja") && Object.values(f.medidas).length === 4 && Object.values(f.medidas).every((x) => txt(x, 9)) : lista(f.casos, 2, 2) && f.casos.every((q) => solo(q, "nota", "aprieta", "empuja") && txt(q.nota, 22) && [q.aprieta, q.empuja].every((l) => lista(l, 1, 2) && l.every((k) => ["interior", "exterior"].includes(k))))),
  hidraulico: (f) => txt(f.carga, 9) && [undefined, "abierta", "cerrada"].includes(f.llave) && [undefined, true, false].includes(f.vuelve),
};
/** Qué está mal en los dibujos de un ejercicio. Lista vacía: se pueden mostrar. */
export function revisarFiguras(e) {
  const r = []; if (!lista(e.dibujos, 1, 3)) return ["dibujos es una lista de 1 a 3"];
  e.dibujos.forEach((f, i) => {
    const mal = (x) => r.push(`dibujo ${i + 1}: ${x}`);
    if (!f || !Object.hasOwn(TIPO, f.tipo)) return mal(`tipo desconocido: ${f?.tipo}`);
    if (!["enunciado", "explicacion"].includes(f.donde)) mal('donde es "enunciado" o "explicacion"');
    if (!txt(f.alt, 400)) mal("falta alt: lo mismo contado con palabras");
    if (f.pie !== undefined && !txt(f.pie, 200)) mal("el pie va hasta 200 letras");
    const otro = Object.keys(f).filter((k) => !["tipo", "donde", "alt", "pie", ...CAMPOS[f.tipo]].includes(k)); if (otro.length) mal(`campo que ${f.tipo} no conoce: ${otro}`);
    try { if (!REVISA[f.tipo](f, e)) return mal(`los datos de ${f.tipo} no se pueden dibujar`); } catch { return mal(`los datos de ${f.tipo} están incompletos`); }
    if (f.tipo === "neutro") { const [x, y] = lugarNeutro(f), c = Math.hypot(x - f.linea / 2, y - (f.linea * Math.sqrt(3)) / 2); if (!(Math.abs(c - f.fases[2]) <= f.fases[2] * 0.02)) mal("esas tres tensiones no pueden darse juntas con esa tensión de línea"); }
  });
  return r;
}
