// Control de ejercicios desde la línea de comandos. Pasos y formato de las respuestas: docs/crear-ejercicios.md
//   node herramientas/control.mjs forma <pack.json>
//   node herramientas/control.mjs preparar <pack.json> <carpeta> [ids separados por coma]
//   node herramientas/control.mjs comparar <pack.json> <respuestas.json> [revision.json]
//   node herramientas/control.mjs aprobar <pack.json> <respuestas.json> <revision.json> "<quién revisó>"
import fs from "node:fs";
import path from "node:path";
import { revisarPack } from "../js/pack.js";
import { aCiegas, comparar, compararRevision, huella } from "../js/control.js";

const [modo, archivo, a, b, quien] = process.argv.slice(2);
const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
const guardar = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(x, null, 1) + "\n"); };
if (!modo || !archivo) { console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(0, 5).join("\n")); process.exit(1); }
const pack = leer(archivo), r = revisarPack(pack);
let fallas = r.errores.length;
r.errores.forEach((x) => console.log("PACK:", x));
const forma = (id) => { const f = r.ejercicios[id]; f.avisos.forEach((x) => console.log(`  aviso  ${id}: ${x}`)); return f.errores; };

if (modo === "forma") {
  for (const e of pack.ejercicios) { const m = forma(e.id); fallas += m.length; if (m.length) console.log(`MAL ${e.id}: ${m.join("; ")}`); }
  console.log(`${pack.ejercicios.length} ejercicios, ${fallas} problemas de forma.`);
} else if (modo === "preparar") {
  const ids = b ? b.split(",") : null, l = pack.ejercicios.filter((e) => !ids || ids.includes(e.id));
  guardar(path.join(a, "a-ciegas.json"), l.map(aCiegas));
  guardar(path.join(a, "completo.json"), l);
  console.log(`${l.length} ejercicios. A quien resuelve se le da solo a-ciegas.json; completo.json, recién cuando entregó sus respuestas.`);
} else if (modo === "comparar" || modo === "aprobar") {
  const lista = (f) => Object.fromEntries((f ? leer(f) : []).map((x) => [x.id, x]));
  const res = lista(a), rev = lista(b), todos = pack.ejercicios.filter((e) => res[e.id]);
  const arch = path.join(path.dirname(archivo), "..", "revisiones", `${pack.pack.id}.json`), reg = modo === "aprobar" && fs.existsSync(arch) ? leer(arch) : {};
  for (const e of todos) {
    const m = [...forma(e.id).map((x) => `forma: ${x}`), ...comparar(e, res[e.id]), ...(b ? compararRevision(rev[e.id]) : [])];
    console.log(m.length ? `MAL  ${e.id}: ${m.join("; ")}` : `bien ${e.id}`);
    fallas += !!m.length;
    if (modo === "aprobar" && !m.length) reg[e.id] = { version: e.version, huella: await huella(e), reviso: quien || "sin nombre", dia: new Date().toISOString().slice(0, 10) };
  }
  if (modo === "aprobar") guardar(arch, Object.fromEntries(Object.entries(reg).sort()));
  console.log(`${todos.length} comparados, ${todos.filter((e) => comparar(e, res[e.id]).length).length} con diferencias en la respuesta.`);
}
process.exitCode = fallas ? 1 : 0;
