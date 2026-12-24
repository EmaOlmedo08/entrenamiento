// Una semana de uso, como en el celular: sesión completa sin conexión, cerrar y abrir, copia, borrar, traer, y una versión nueva.
//   node pruebas/navegador/uso.mjs [carpeta para las fotos]
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { chrome, servidor, raiz, espera } from "./chrome.mjs";
const paso = (t) => console.log("bien:", t);
// Se prueba una copia, para poder publicar una versión nueva sin tocar la app.
const copia = fs.mkdtempSync(path.join(os.tmpdir(), "app-copia-"));
fs.cpSync(raiz, copia, { recursive: true, filter: (f) => !/[\\/](\.git|salida|node_modules)([\\/]|$)/.test(f) });
let s = await servidor(copia); const c = await chrome({ fotos: process.argv[2] }), vistos = new Set();
const D = (t) => t.ver("JSON.parse(localStorage.getItem('entrenamiento:datos')||'null')");
let n = 0; const mirar = async (t, nombre) => { await t.foto(`${String(++n).padStart(2, "0")}-${nombre}`); const f = await t.flojo(); assert.deepEqual(f, [], `${nombre}: ${f}`); };

/** Resuelve el ejercicio que esté en pantalla, bien o mal. */
async function resolver(t, bien) {
  const d = await D(t), k = d.sesion.cur.key, e = await t.ver(`import("./js/pack.js").then(async()=>{const p=[await (await fetch("packs/mecatronica-01.json")).json(),...JSON.parse(localStorage.getItem("entrenamiento:datos")).packs];return p.flatMap(x=>x.ejercicios.map(e=>({k:x.pack.id+"/"+e.id,e}))).find(x=>x.k===${JSON.stringify(k)}).e})`);
  const primera = !vistos.has(e.tipo); vistos.add(e.tipo); const foto = (x) => (primera ? mirar(t, `${e.tipo}-${x}`) : null); await foto("inicio");
  if (e.tipo === "opcion") { const i = e.opciones.findIndex((o) => !!o.correcta === bien); await t.tocar("css:.op", d.sesion.cur.orden.indexOf(i)); }
  if (e.tipo === "calculo") {
    const v = await t.ver(`import("./js/practica.js").then(p=>p.valorExacto(${JSON.stringify(e)},${JSON.stringify(d.sesion.cur.vars)}))`);
    for (const x of (v * (bien ? 1 : 2)).toFixed(4)) await t.tocar(x === "." ? "Coma" : x);
    await foto("cuenta");
    if (e.decision) { await t.tocar("Seguir"); const ok = await t.ver(`import("./js/practica.js").then(p=>p.decisionCorrecta(${JSON.stringify(e)},${JSON.stringify(d.sesion.cur.vars)}))`); await t.tocar("css:.op", ok); await foto("decision"); }
  }
  if (e.tipo === "abierta") { await t.escribir("textarea", "Primero corto, bloqueo y compruebo. Después mido y comparo con la chapa."); await foto("escrita"); await t.tocar("Seguro"); if (bien) for (let i = 0; i < e.rubrica.length; i++) await t.tocar("css:.op", i); await foto("rubrica"); }
  if (e.tipo === "guardia") {
    const nombre = (id) => e.acciones.findIndex((a) => a.id === id);
    for (const id of bien ? e.camino_experto : e.camino_experto.slice(0, 1)) await t.tocar("css:.opciones .acc", nombre(id));
    await foto("camino"); await t.tocar("css:footer .boton"); const i = e.diagnosticos.findIndex((x) => x.correcta); await t.tocar("css:.op", d.sesion.cur.orden.indexOf(i)); await foto("diagnostico");
  }
  await t.tocar(e.tipo === "abierta" ? "css:footer .boton" : bien ? "Seguro" : "Dudo"); await foto("resultado"); return e;
}
async function sesion(t, bien = () => true) { let i = 0; while (!(await t.texto()).includes("Sesión terminada")) { await resolver(t, bien(i++)); const u = await t.hay("Siguiente"); await t.tocar(u ? "Siguiente" : "Terminar la sesión"); assert(i < 20); } return i; }

try {
  let t = await c.pestana(s.url); await t.ver("navigator.serviceWorker.ready.then(()=>1)"); await t.hasta("caches.keys().then(async k=>k.length===1&&(await (await caches.open(k[0])).keys()).length>10)");
  await mirar(t, "hoy"); await t.cerrar(); await s.apagar(); paso("la app quedó guardada y el servidor está apagado de verdad");

  t = await c.pestana(s.url); await t.tocar("Empezar"); await resolver(t, false); await t.tocar("Siguiente");
  const antes = (await D(t)).sesion; await t.cerrar(); t = await c.pestana(s.url);
  assert.match(await t.texto(), /Quedaste a mitad de camino/); await t.tocar("Seguir"); assert.deepEqual((await D(t)).sesion.cur, antes.cur); paso("cerrada a mitad de sesión, vuelve al mismo ejercicio");
  const hechos = 1 + await sesion(t, (i) => i % 2 === 0); await t.tocar("Justa"); await mirar(t, "cierre"); await t.tocar("Listo por hoy"); await mirar(t, "hoy-cumplido"); paso(`sesión completa sin conexión: ${hechos} ejercicios`);
  for (let i = 0; i < 6 && (!i || vistos.size < 4); i++) { await t.tocar("Empezar"); await sesion(t); await t.tocar("Listo por hoy"); } paso("más listas el mismo día"); assert.equal(vistos.size, 4, `se vieron los tipos ${[...vistos]}`);

  await t.tocar("Manual"); await mirar(t, "manual"); await t.tocar("Editar"); await t.escribir("dialog textarea:nth-of-type(2)", "Lo vi en la práctica"); await mirar(t, "manual-editar"); await t.tocar("Guardar");
  await t.tocar("Agregar una regla tuya"); await t.escribir("dialog textarea", "Rotular antes de desarmar"); await t.tocar("Guardar"); await t.escribir("input[type=search]", "desarmar"); assert.match(await t.texto(), /1 regla encontrada/); paso("manual: buscar, anotar y regla propia");
  await t.tocar("Progreso"); await mirar(t, "progreso"); await t.tocar("Guardar copia"); await espera(700);
  const f = fs.readdirSync(c.bajadas).find((x) => x.endsWith(".json")); assert(f, "no se bajó la copia"); const antesD = await D(t);
  await t.tocar("Borrar todo mi avance"); await t.tocar("Borrar"); assert.equal((await D(t)).intentos.length, 0);
  const { root } = await t.enviar("DOM.getDocument"), { nodeId } = await t.enviar("DOM.querySelector", { nodeId: root.nodeId, selector: "input[type=file]" });
  await t.enviar("DOM.setFileInputFiles", { nodeId, files: [path.join(c.bajadas, f)] }); await t.hasta("document.body.innerText.includes('Listo: se sumaron')"); const vuelta = await D(t);
  for (const k of ["intentos", "sesiones", "manual", "propias", "marcas"]) assert.deepEqual(vuelta[k], antesD[k], k); await mirar(t, "copia-traida"); paso("copia, borrar todo y traerla: vuelve igual");

  await t.cerrar(); fs.appendFileSync(path.join(copia, "estilo.css"), "\n/* versión nueva */\n"); const { execFileSync } = await import("node:child_process"); execFileSync(process.execPath, [path.join(copia, "herramientas/sellar.mjs")]);
  s = await servidor(copia, s.puerto); t = await c.pestana(s.url); await t.hasta("document.body.innerText.includes('Hay una versión nueva')", 15000); await mirar(t, "version-nueva"); await t.tocar("Actualizar"); await t.hasta("fetch('estilo.css').then(r=>r.text()).then(x=>x.includes('versión nueva'))"); await espera(500);
  assert.deepEqual((await D(t)).intentos, antesD.intentos); assert(!(await t.texto()).includes("versión nueva")); paso("llega una versión nueva y el avance sigue");
  assert.deepEqual(c.errores, []); paso("ningún error en la consola");
} catch (x) { console.error("MAL:", x.message, c.errores); process.exitCode = 1; } finally { await c.cerrar(); await s.apagar().catch(() => {}); fs.rmSync(copia, { recursive: true, force: true }); }
