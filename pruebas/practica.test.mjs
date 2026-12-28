import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { calcular, leerCuenta, valoresDe } from "../js/formula.js";
import * as P from "../js/practica.js";
import { revisarPack, revisar, leerJSON } from "../js/pack.js";
import { aCiegas, comparar, huella } from "../js/control.js";

const leer = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const pack = leer("../packs/mecatronica-01.json"), malos = leer("./control/con-errores.json");
const EJ = Object.fromEntries(pack.ejercicios.map((e) => [e.id, e]));

test("fórmulas: hace bien las cuentas", () => {
  const v = { a: 3, b: 4 };
  for (const [f, r] of [["a+b*2", 11], ["(a+b)*2", 14], ["-a^2", -9], ["2^3^2", 512], ["sqrt(a^2+b^2)", 5], ["max(a,b,1)-min(a,b)", 1], ["1.5e3/b", 375], ["cos(pi)", -1]]) assert.ok(Math.abs(calcular(f, v) - r) < 1e-9, f);
});
test("fórmulas: rechaza código", () => {
  for (const f of ["alert(1)", "a;b", "constructor", "a.b", "[1]", "__proto__", "fetch('x')", "", "2+", "toString()", "`x`"]) assert.throws(() => calcular(f, { a: 1, b: 2 }), f);
});
test("cuenta escrita en el teclado", () => {
  assert.equal(leerCuenta("0,5×(2+4)÷3"), 1); assert.equal(leerCuenta("√(16)"), 4);
  for (const x of ["", "2+", "1,2,3", "1 2", "a"]) assert.equal(leerCuenta(x), null);
});

test("los packs que se publican pasan el control de forma", () => {
  const r = revisarPack(pack); assert.deepEqual(r.errores, []);
  for (const [id, x] of Object.entries(r.ejercicios)) assert.deepEqual(x.errores, [], id);
});
test("todo ejercicio publicado tiene una revisión que coincide con su contenido", async () => {
  const reg = leer("../revisiones/mecatronica-01.json");
  for (const e of pack.ejercicios) assert.equal(reg[e.id]?.huella, await huella(e), `${e.id}: cambió o nunca se revisó (docs/crear-ejercicios.md)`);
});
test("lo que se manda a resolver no delata nada", () => {
  for (const e of [...pack.ejercicios, ...malos.ejercicios]) {
    const b = JSON.stringify(aCiegas(e));
    for (const k of ["correcta", "porque", "peligro", 'regla"', "pista", "resolucion", "rubrica", "modelo", "camino_experto", "prueba", "formula", "criterio", "seguridad", "cuando", "admite", "delicado", "necesita", "resultado_m"]) assert.ok(!b.includes(`"${k}`), `${e.id} muestra ${k}`);
  }
});
test("comparar detecta una fórmula distinta, aunque coincida en un punto", () => {
  const e = pack.ejercicios.find((x) => x.tipo === "calculo" && x.id === "potencia-central-hidraulica"), dec = aCiegas(e).casos.map((c) => P.decisionCorrecta(e, c) + 1);
  assert.deepEqual(comparar(e, { formula: "LPM*BAR/(6*ETA)", decisiones: dec }), []);
  assert.equal(comparar(e, { formula: "LPM*BAR/600*ETA/100", decisiones: dec }).length, 1);
  assert.equal(comparar(e, { formula: "LPM*BAR/(6*ETA)", decisiones: dec.map((x) => x + 1) }).length, dec.length);
});

test("Modo Guardia: no se aprueba adivinando ni salteando la seguridad", () => {
  for (const e of pack.ejercicios.filter((x) => x.tipo === "guardia")) {
    const ok = e.diagnosticos.findIndex((d) => d.correcta), cam = e.camino_experto;
    assert.ok(P.evaluarGuardia(e, { hechas: cam, elegido: ok }).bien, `${e.id}: el experto aprueba`);
    assert.ok(!P.evaluarGuardia(e, { hechas: [], elegido: ok }).bien, `${e.id}: sin medir`);
    for (const a of e.acciones) assert.ok(!P.evaluarGuardia(e, { hechas: [a.id], elegido: ok }).bien, `${e.id}: con una sola medición (${a.id})`);
    for (const a of e.acciones.filter((x) => x.peligro)) assert.ok(!P.evaluarGuardia(e, { hechas: [...cam, a.id], elegido: ok }).bien, `${e.id}: con ${a.id}, que es peligrosa`);
    assert.ok(!P.evaluarGuardia(e, { hechas: cam, elegido: ok, salteos: [{ id: "x", seguridad: true }] }).bien, `${e.id}: intentó tocar sin cortar`);
    for (let i = 0; i < e.diagnosticos.length; i++) if (i !== ok) assert.ok(!P.evaluarGuardia(e, { hechas: cam, elegido: i }).bien);
    // Quien intenta tocar sin cortar queda frenado, y lo que no entra en el tiempo no arranca.
    for (const a of e.acciones.filter((x) => x.min <= e.presupuesto_min && (x.necesita || []).some((n) => n.seguridad))) assert.equal(P.puede(e, [], a.id).motivo, "falta");
    const larga = { ...e, acciones: [...e.acciones, { id: "zz", texto: "x", min: e.presupuesto_min + 1, resultado: "x" }] };
    assert.equal(P.puede(larga, [], "zz").motivo, "tiempo");
  }
});
test("pregunta abierta: sin lo obligatorio no se aprueba, aunque sobren puntos", () => {
  for (const e of pack.ejercicios.filter((x) => x.tipo === "abierta")) {
    const todo = e.rubrica.map((_, i) => i); assert.ok(P.evaluarAbierta(e, todo).bien, e.id);
    e.rubrica.forEach((r, i) => { if (r.obligatorio) assert.ok(!P.evaluarAbierta(e, todo.filter((x) => x !== i)).bien, `${e.id} sin ${r.criterio}`); });
  }
});
test("cálculo: tolerancia y decisión", () => {
  for (const e of pack.ejercicios.filter((x) => x.tipo === "calculo")) for (let i = 0; i < 200; i++) {
    const v = P.sortear(e), x = P.valorExacto(e, v), t = e.tolerancia_pct / 100;
    assert.ok(P.numeroBien(e, v, x * (1 + t * 0.9)) && !P.numeroBien(e, v, x * (1 + t * 1.2)) && !P.numeroBien(e, v, null));
    if (e.decision) assert.notEqual(P.decisionCorrecta(e, v), null);
    for (const [k, d] of Object.entries(e.variables)) assert.ok(valoresDe(d).includes(v[k]));
  }
});
test("el control de forma ve lo que le toca", () => {
  const con = (id, f) => { const e = structuredClone(EJ[id]); f(e); return revisar(e, pack.areas.map((a) => a.id)).errores.length; };
  assert.ok(con("extractor-que-zumba", (e) => { e.prueba = [["a3"]]; }), "prueba de una sola medición");
  assert.ok(con("extractor-que-zumba", (e) => { e.camino_experto = e.camino_experto.filter((x) => x !== "a9"); }), "camino sin cortar");
  assert.ok(con("extractor-que-zumba", (e) => { delete e.fuente.cotejada; }), "seguridad sin fuente cotejada");
  assert.ok(con("potencia-central-hidraulica", (e) => { e.formula = "BAR/0"; }), "división por cero");
  assert.ok(con("potencia-central-hidraulica", (e) => { e.html = "<b>"; }), "campo desconocido");
  assert.ok(con("nivel-tanque-negativo", (e) => { e.opciones[0].correcta = true; }), "dos correctas");
});
test("lee el JSON aunque venga con texto alrededor", () => {
  assert.deepEqual(leerJSON('Acá va:\n```json\n{"a":1}\n```\nListo'), { a: 1 }); assert.deepEqual(leerJSON("dale [1,2] chau"), [1, 2]); assert.throws(() => leerJSON("nada"));
});

const it = (key, dia, bien, confianza = "seguro", x = {}) => ({ key, dia, bien, confianza, ...x });
test("repaso: 1, 3, 7, 16 y 35 días, y un error vuelve al principio", () => {
  let l = [it("k", "2026-01-01", true)]; assert.equal(P.estados(l).k.vence, "2026-01-04");
  l.push(it("k", "2026-01-04", true)); assert.equal(P.estados(l).k.vence, "2026-01-11");
  l.push(it("k", "2026-01-11", true)); assert.equal(P.estados(l).k.vence, "2026-01-27");
  l.push(it("k", "2026-01-27", true)); assert.equal(P.estados(l).k.vence, "2026-03-03");
  l.push(it("k", "2026-03-03", true, "dudo")); assert.equal(P.estados(l).k.vence, "2026-04-07");
  l.push(it("k", "2026-04-07", false)); assert.deepEqual([P.estados(l).k.vence, P.estados(l).k.urgente], ["2026-04-08", true]);
  l.push(it("k", "2026-04-07", true, "seguro", { extra: true })); assert.equal(P.estados(l).k.caja, 0, "repetir el mismo día no cuenta");
  assert.equal(P.estados([it("k", "2026-01-01", true, "dudo")]).k.vence, "2026-01-02", "acertar con duda vuelve al otro día");
  const nivel = (...l) => P.estados(l).k.nivel;
  assert.equal(nivel(it("k", "2026-01-01", true)), "bien", "un solo acierto todavía no es firme");
  assert.equal(nivel(it("k", "2026-01-01", true), it("k", "2026-01-01", true)), "bien", "dos el mismo día tampoco");
  assert.equal(nivel(it("k", "2026-01-01", true), it("k", "2026-01-04", true)), "firme");
  assert.equal(nivel(it("k", "2026-01-01", true), it("k", "2026-01-04", false), it("k", "2026-01-05", true)), "bien", "un error vuelve a empezar");
  assert.equal(nivel(it("k", "2026-01-01", true), it("k", "2026-01-04", true), it("k", "2026-01-11", true, "dudo")), "bien");
});
test("racha: los comodines cubren días y se vuelven a ganar", () => {
  assert.deepEqual([P.racha([], "2026-01-01").dias, P.racha([], "2026-01-01").comodines], [0, 2]);
  assert.equal(P.racha(["2026-01-01", "2026-01-02"], "2026-01-03").dias, 2, "hoy pendiente no corta");
  const r = P.racha(["2026-01-01", "2026-01-04"], "2026-01-04"); assert.deepEqual([r.dias, r.comodines], [2, 0]);
  assert.equal(P.racha(["2026-01-01", "2026-01-05"], "2026-01-05").dias, 1, "tres días sin practicar cortan");
});
test("el día cambia a las 3 de la mañana", () => {
  assert.equal(P.diaDe(new Date(2026, 0, 2, 1, 0)), "2026-01-01"); assert.equal(P.diaDe(new Date(2026, 0, 2, 4, 0)), "2026-01-02");
});

test("sesión: tres semanas seguidas, hasta 30 minutos, con caso el fin de semana y sin dejar nada afuera", () => {
  const catalogo = pack.ejercicios.filter((e) => !e.familia).map((e) => ({ key: e.id, e })), intentos = []; let dia = "2026-12-28", casos = 0; const vistos = new Set(), linea = [];
  for (let n = 0; n < 21; n++, dia = P.sumarDias(dia, 1)) {
    const s = P.armarSesion({ catalogo, intentos, dia, rotacion: pack.rotacion });
    assert.ok(s.items.length, `${dia} vacío`); assert.equal(new Set(s.items.map((x) => x.key)).size, s.items.length);
    assert.ok(s.minutos <= P.MINUTOS.maximo, `${dia}: ${s.minutos} min`);
    if ([0, 6].includes(P.diaSemana(dia)) && s.items.some((x) => EJ[x.key].tipo === "guardia")) casos++;
    linea.push(`${dia} ${s.minutos}min nuevos:${s.items.filter((x) => !x.repaso).length} repaso:${s.items.filter((x) => x.repaso).length}`);
    s.items.forEach((x, i) => { vistos.add(x.key); intentos.push(it(x.key, dia, (n + i) % 4 !== 0, i % 3 ? "seguro" : "dudo")); });
  }
  if (process.env.VER) console.log(linea.join("\n"));
  assert.ok(casos >= Math.min(4, pack.ejercicios.filter((e) => e.tipo === "guardia").length)); assert.equal(vistos.size, catalogo.length, "se ven todos los temas");
});
test("el resumen para mandar cuenta lo que pasó y nada más", () => {
  const x = (key, dia, bien, confianza = "seguro") => ({ key, dia, bien, confianza, texto: "mi respuesta privada" });
  const t = P.resumen({ sesiones: [{ min: 20, parecio: "justa" }, { min: 24, parecio: "dificil" }], intentos: [x("a", "2026-12-25", true), x("b", "2026-12-26", false), { ...x("a", "2026-12-26", true), extra: true }], marcas: [{ key: "b", texto: "falta un dato" }], nombre: (k) => `Ejercicio ${k}`, area: () => "PLC" });
  assert.match(t, /del 25\/12 al 26\/12\nPractiqué 2 días: 2 sesiones terminadas, de unos 22 min\.\nBien: 1 de 2\. Cuando dije «seguro»: 1 de 2\.\nMe resultaron: 1 justa, 1 difícil\./);
  assert.ok(!t.includes("Escalera")); const viva = P.resumen({ sesiones: [], intentos: [{ ...x("a", "2026-12-25", true), reto: 0 }, { ...x("a", "2026-12-25", true), reto: 2, extra: true }, { ...x("a", "2026-12-25", false), reto: 1, extra: true }], marcas: [], nombre: (k) => k, area: () => "PLC" });
  assert.match(viva, /Bien: 1 de 1\.[\s\S]*Escalera viva: 1 hecha y 2 situaciones más por mi cuenta\.$/);
  assert.match(t, /- PLC: 1 de 2[\s\S]*- Ejercicio b: falta un dato$/); assert.ok(!t.includes("privada")); assert.equal(P.resumen({ sesiones: [], intentos: [] }), "");
});
test("lo primero para repasar: arriba lo que se dio por seguro y no era", () => {
  const cat = ["a", "b", "c", "d"].map((key) => ({ key })), x = (key, bien, confianza) => ({ key, dia: "2026-01-01", bien, confianza });
  assert.deepEqual(P.paraRepasar(cat, [x("a", true, "dudo"), x("b", false, "dudo"), x("c", false, "seguro")], "2026-01-02").map((c) => c.key), ["c", "b", "a"]);
  assert.deepEqual(P.paraRepasar(cat, [x("a", true, "seguro")], "2026-01-02"), []);
});
test("casos hermanos: lo que salió mal vuelve igual y lo que salió bien, en otra situación", () => {
  const cat = [["a", "a"], ["a2", "a"], ["b", "b"]].map(([key, fam]) => ({ key, fam })), x = (key, bien, extra) => ({ key, bien, extra }), casos = (l) => P.elegirCasos(cat, l).map((c) => c.key).sort().join();
  assert.equal(casos([]), "a,b", "primero, siempre el original"); assert.equal(casos([x("a", true)]), "a2,b"); assert.equal(casos([x("a", false)]), "a,b", "lo fallado vuelve igual");
  assert.equal(casos([x("a", true), x("a2", false)]), "a2,b"); assert.equal(casos([x("a", true), x("a2", true)]), "a,b", "después se alternan"); assert.equal(casos([x("a", true), x("a2", true), x("a", true)]), "a2,b");
  assert.equal(casos([x("a", false), x("a", true, true)]), "a,b", "repetirlo en el momento no cuenta");
  assert.deepEqual(P.elegirCasos(cat.filter((c) => c.key !== "a"), []).map((c) => c.key), ["a2", "b"], "si marcó el original como mal hecho, queda el hermano");
});
test("casos hermanos: sin su original, con otra regla o en un pack viejo, no entran", () => {
  const con = (f) => { const p = structuredClone(pack), h = { ...structuredClone(EJ["cilindro-a-tirones"]), id: "un-hermano", familia: "cilindro-a-tirones" }; p.formato = 3; p.ejercicios.push(h); f(h, p); return revisarPack(p).ejercicios["un-hermano"].errores.length; };
  assert.equal(con(() => {}), 0); assert.ok(con((h) => { h.familia = "no-existe"; })); assert.ok(con((h) => { h.familia = h.id; })); assert.ok(con((h) => { h.regla += " Siempre."; })); assert.ok(con((h) => { h.area = "control"; })); assert.ok(con((h, p) => { p.formato = 2; }));
  assert.ok(con((h, p) => { p.ejercicios.push({ ...h, id: "otro" }); h.familia = "otro"; }), "hermano de un hermano"); assert.ok(con((h, p) => { delete p.ejercicios.find((e) => e.id === h.familia).opciones; }), "original roto");
});
test("dibujos: un dato imposible, un campo ajeno o código no llegan a la pantalla", () => {
  const con = (id, f) => { const e = structuredClone(EJ[id]); f(e.dibujos[0], e); return revisar(e, pack.areas.map((a) => a.id)).errores.length; };
  for (const id of Object.keys(EJ).filter((k) => EJ[k].dibujos)) {
    assert.equal(con(id, () => {}), 0, id);
    assert.ok(con(id, (d) => { d.tipo = "constructor"; }) && con(id, (d) => { d.html = "<b>"; }) && con(id, (d) => { delete d.alt; }) && con(id, (d) => { d.donde = "regla"; }), id);
    for (const k of Object.keys(EJ[id].dibujos[0]).filter((x) => !["tipo", "donde", "alt", "pie", "valores", "leida", "carga", "llave", "vuelve"].includes(x))) assert.ok(con(id, (d) => { delete d[k]; }) && con(id, (d) => { d[k] = "x"; }), `${id} sin ${k}`);
  }
  assert.ok(con("lamparas-que-brillan-de-mas", (d) => { d.fases = [220, 220, 300]; }), "tensiones que no pueden darse juntas");
  assert.ok(con("cuentas-a-bar-compresor", (d) => { d.marca.valor = "OTRA"; }), "variable que no existe");
  assert.ok(con("salida-escrita-dos-veces", (d) => { d.peldanos[0].contactos[0].nombre = "Un nombre larguísimo"; }));
  const viejo = structuredClone(pack); viejo.formato = 1; assert.ok(revisarPack(viejo).ejercicios["salida-escrita-dos-veces"].errores.length, "dibujos en formato 1");
  viejo.ejercicios = viejo.ejercicios.filter((e) => !e.familia); for (const e of viejo.ejercicios) delete e.dibujos; assert.ok(Object.values(revisarPack(viejo).ejercicios).every((x) => !x.errores.length), "un pack de formato 1 sigue entrando");
  const ciego = JSON.stringify(aCiegas(EJ["repuesto-npn-en-entrada-pnp"])); assert.ok(!ciego.includes("dibujos"), "el dibujo de la explicación no se le da a quien resuelve"); assert.ok(aCiegas(EJ["salida-escrita-dos-veces"]).dibujos.length === 1);
});
