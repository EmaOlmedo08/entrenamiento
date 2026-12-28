import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { hechas, paraLaMesa, EN_LA_MESA } from "../js/laboratorio.js";
const con = (x) => ({ getItem: () => x }), lab = (hecha) => con(JSON.stringify({ practicas: { arranque: { hecha } } })), seta = "seta-con-contacto-abierto";
test("lee lo hecho en el laboratorio y dice si fue con la placa o en el dibujo", () => {
  assert.match(hechas(lab({ placa: true }))[0].texto, /^Lo armaste/); assert.match(hechas(lab({ placa: false }))[0].texto, /Falta armarlo/); assert.equal(paraLaMesa(lab({ placa: true }), seta), null); assert(paraLaMesa(lab({ placa: false }), seta)); assert.equal(paraLaMesa(con(null), "otro"), null);
});
test("sin datos del laboratorio, o si no se entienden, no muestra nada y no falla", () => {
  for (const x of [null, "", "{", "null", "[]", "{}", '{"practicas":null}', '{"practicas":{"arranque":null}}', '{"practicas":{"nueva":{"hecha":{}}}}']) { assert.deepEqual(hechas(con(x)), [], String(x)); assert(paraLaMesa(con(x), seta)); }
  assert.deepEqual(hechas({ getItem() { throw Error("bloqueado"); } }), []);
});
test("los ejercicios con práctica existen", () => { const ids = new Set(JSON.parse(fs.readFileSync(new URL("../packs/mecatronica-01.json", import.meta.url), "utf8")).ejercicios.map((e) => e.id)); for (const id of Object.keys(EN_LA_MESA)) assert(ids.has(id), id); });
