import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Datos, CLAVE, vacio, copia, juntar, migrar, VERSION_DATOS } from "../js/datos.js";

const almacen = (x = {}) => ({ x, getItem: (k) => x[k] ?? null, setItem: (k, v) => { x[k] = v; } });
const intento = (t, key = "p/a") => ({ t, dia: "2026-01-01", key, bien: true, confianza: "seguro" });

test("exportar, borrar e importar deja todo igual", () => {
  const d = vacio(); d.intentos = [intento(1), intento(2, "p/b")]; d.manual = { "p/a": { nota: "ojo", t: 5 } }; d.marcas = { "p/b": { texto: "raro", version: 1, t: 3 } }; d.propias = [{ id: "x", texto: "mía" }];
  const { datos, nuevos } = juntar(vacio(), JSON.parse(JSON.stringify(copia(d)))); assert.equal(nuevos, 2);
  for (const k of ["intentos", "manual", "marcas", "propias"]) assert.deepEqual(datos[k], d[k]);
});
test("importar suma y no pisa: importar dos veces no duplica", () => {
  const a = vacio(), b = vacio(); a.intentos = [intento(1), intento(3)]; b.intentos = [intento(1), intento(2)]; a.manual = { k: { nota: "vieja", t: 1 } }; b.manual = { k: { nota: "nueva", t: 2 } };
  const r = juntar(a, copia(b)).datos; assert.deepEqual(r.intentos.map((x) => x.t), [1, 2, 3]); assert.equal(r.manual.k.nota, "nueva");
  assert.equal(juntar(r, copia(b)).nuevos, 0);
});
test("rechaza archivos ajenos o de una versión más nueva", () => {
  assert.throws(() => juntar(vacio(), { app: "otra" })); assert.throws(() => juntar(vacio(), null)); assert.throws(() => migrar({ ...vacio(), version: VERSION_DATOS + 1 }), /más nueva/);
});
test("si lo guardado está roto, lo aparta en vez de pisarlo", () => {
  const al = almacen({ [CLAVE]: "{roto" }), d = new Datos(al); assert.ok(d.error); d.guardar();
  assert.ok(Object.entries(al.x).some(([k, v]) => k.startsWith(`${CLAVE}:roto`) && v === "{roto"));
});
test("lee las copias de todos los formatos anteriores", () => {
  const dir = new URL("./copias/", import.meta.url);
  for (const f of fs.readdirSync(dir)) { const c = JSON.parse(fs.readFileSync(new URL(f, dir), "utf8")), r = juntar(vacio(), c); assert.equal(r.datos.version, VERSION_DATOS, f); assert.equal(r.nuevos, c.datos.intentos.length, f); }
});
test("sumar un pack de otra IA: solo quedan los aprobados y no se pierde lo que ya estaba", async () => {
  const { balance, unir } = await import("../js/sumar.js"), base = JSON.parse(fs.readFileSync(new URL("../packs/mecatronica-01.json", import.meta.url), "utf8")), [a, b] = base.ejercicios.filter((e) => e.tipo === "opcion"), p = { ...base, ejercicios: [a, b] };
  const ok = (e) => ({ id: e.id, elegida: e.opciones.findIndex((o) => o.correcta) + 1 }), rev = { [a.id]: { veredicto: "bien" }, [b.id]: { veredicto: "error", que_esta_mal: "x" } };
  assert.equal(balance({ p }).falta.length, 2); const r = balance({ p, respuestas: { [a.id]: ok(a), [b.id]: ok(b) }, revision: rev }); assert.deepEqual([r.bien.map((e) => e.id), r.mal.map((m) => m.e.id)], [[a.id], [b.id]]);
  assert.equal(balance({ p, respuestas: { [a.id]: ok(a) }, revision: { [a.id]: rev[a.id], [b.id]: { veredicto: "bien" } } }).mal.length, 1, "sin resolver no entra");
  const u = unir({ ...p, ejercicios: [b], pack: { ...p.pack, version: 3 } }, p, [a]); assert.deepEqual([u.ejercicios.map((e) => e.id).sort(), u.pack.version], [[a.id, b.id].sort(), 3]);
});
test("una copia con ejercicios dañados trae el avance y deja afuera lo dañado", () => {
  const base = JSON.parse(fs.readFileSync(new URL("../packs/mecatronica-01.json", import.meta.url), "utf8")), ej = base.ejercicios.filter((e) => e.tipo === "opcion" && !e.familia).slice(0, 2), p = (id, ejercicios) => ({ ...base, pack: { ...base.pack, id }, ejercicios });
  const traer = (packs) => juntar(vacio(), copia({ ...vacio(), intentos: [{ t: 1, key: "a/b" }], packs })), r = traer([p("sano", ej), { pack: { id: "roto" } }, null, p("a-medias", [ej[0], { ...ej[1], opciones: null }])]);
  assert.deepEqual(r.datos.packs.map((x) => [x.pack.id, x.ejercicios.length]), [["sano", 2], ["a-medias", 1]]); assert.deepEqual([r.nuevos, r.rotos, traer([p("sano", ej)]).rotos], [1, true, false]);
});
test("la app está sellada: el celular recibe esta versión", async () => { const { execFileSync } = await import("node:child_process"), { fileURLToPath } = await import("node:url"); execFileSync(process.execPath, [fileURLToPath(new URL("../herramientas/sellar.mjs", import.meta.url)), "--revisar"]); });
