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
