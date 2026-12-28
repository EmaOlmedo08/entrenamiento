// La app usada como en el celular: 360 px, con el dedo, y sin conexión con el servidor apagado de verdad.
//   node pruebas/navegador/uso.mjs [carpeta para las fotos] [partes separadas por coma]   (ANCHO=288 para otra medida)
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process";
import { chrome, servidor, raiz, espera } from "./chrome.mjs";
const [fotos, cuales] = process.argv.slice(2), ancho = Number(process.env.ANCHO || 360), MIN = 60000, DIA = 1440 * MIN;

/** Una parte: su propia copia de la app, su servidor y su Chrome, para que ninguna dependa de otra. */
async function parte(nombre, hacer) {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), "app-copia-")); fs.cpSync(raiz, copia, { recursive: true, filter: (f) => !/[\\/](\.git|salida|node_modules)([\\/]|$)/.test(f) });
  let s = await servidor(copia), n = 0; const c = await chrome({ fotos, ancho }), vistos = new Set(), hechos = [];
  const u = {
    copia, c, vistos, paso: (t) => hechos.push(t), get s() { return s; }, async volverAServir() { s = await servidor(copia, s.puerto); },
    abrir: () => c.pestana(s.url), datos: (t) => t.ver("JSON.parse(localStorage.getItem('entrenamiento:datos')||'null')"),
    async mirar(t, que) { await t.foto(`${nombre}-${String(++n).padStart(2, "0")}-${que}`); assert.deepEqual(await t.flojo(), [], que); },
    /** Resuelve el ejercicio que esté en pantalla, bien o mal. */
    async resolver(t, bien) {
      const d = await u.datos(t), k = d.sesion.cur.key, e = await t.ver(`fetch("packs/mecatronica-01.json").then(r=>r.json()).then(b=>[b,...JSON.parse(localStorage.getItem("entrenamiento:datos")).packs].flatMap(x=>x.ejercicios.map(e=>({k:x.pack.id+"/"+e.id,e}))).find(x=>x.k===${JSON.stringify(k)}).e)`);
      const primera = !vistos.has(e.tipo); vistos.add(e.tipo); const foto = (x) => (primera ? u.mirar(t, `${e.tipo}-${x}`) : null); await foto("inicio");
      if (e.tipo === "opcion") { const i = e.opciones.findIndex((o) => !!o.correcta === bien); await t.tocar("css:.op", d.sesion.cur.orden.indexOf(i)); }
      if (e.tipo === "calculo") {
        const v = await t.ver(`import("./js/practica.js").then(p=>p.valorExacto(${JSON.stringify(e)},${JSON.stringify(d.sesion.cur.vars)}))`);
        await t.tocar("Hacer la cuenta"); for (const x of (v * (bien ? 1 : 2)).toFixed(4)) await t.tocar(x === "." ? "Coma" : x);
        await foto("cuenta");
        if (e.decision) { await t.tocar("Decidir con ese número"); const ok = await t.ver(`import("./js/practica.js").then(p=>p.decisionCorrecta(${JSON.stringify(e)},${JSON.stringify(d.sesion.cur.vars)}))`); await t.tocar("css:.op", ok); await foto("decision"); }
      }
      if (e.tipo === "abierta") { await t.escribir("textarea", "Primero corto, bloqueo y compruebo. Después mido y comparo con la chapa."); await foto("escrita"); await t.tocar("Seguro"); if (bien) for (let i = 0; i < e.rubrica.length; i++) await t.tocar("css:.op", i); await foto("rubrica"); }
      if (e.tipo === "guardia") {
        for (const id of bien ? e.camino_experto : e.camino_experto.slice(0, 1)) { await t.tocar("css:.opciones .acc", e.acciones.findIndex((a) => a.id === id)); await t.hasta(`JSON.parse(localStorage.getItem("entrenamiento:datos")).sesion.cur.hechas.at(-1)===${JSON.stringify(id)}`, 3000); }
        await foto("camino"); await t.tocar("css:footer .boton"); await t.tocar("css:.op", d.sesion.cur.orden.indexOf(e.diagnosticos.findIndex((x) => x.correcta))); await foto("diagnostico");
      }
      await t.tocar(e.tipo === "abierta" ? "css:footer .boton" : bien ? "Seguro" : "Dudo"); await foto("resultado");
      const x = (await u.datos(t)).intentos.at(-1); assert.equal(x.key, k); assert.equal(x.bien, bien, `${k}: se esperaba ${bien ? "bien" : "mal"}`); return e;
    },
    async sesion(t, bien = () => true) { let i = 0; while (!(await t.texto()).includes("Sesión terminada")) { await u.resolver(t, bien(i++)); await t.tocar((await t.hay("Siguiente")) ? "Siguiente" : "Terminar la sesión"); assert(i < 20); } return i; },
    async sinServidor(t) { await t.ver("navigator.serviceWorker.ready.then(()=>1)"); await t.hasta("caches.keys().then(async k=>k.length===1&&(await (await caches.open(k[0])).keys()).length>10)"); await t.cerrar(); await s.apagar(); const x = await u.abrir();
      assert.deepEqual(await x.ver(`Promise.all([400,600].map(p=>document.fonts.load(p+' 20px "Barlow Semi Condensed"'))).then(l=>l.map(f=>f[0]?.status))`), ["loaded", "loaded"], "la letra viene en la copia sin conexión"); return x; },
    async listaHecha(t) { await t.tocar("Empezar"); await u.sesion(t, (i) => i % 2 === 0); await t.tocar("Listo por hoy"); },
  };
  try { await hacer(u); assert.deepEqual(c.errores, [], "errores en la consola"); return { nombre, hechos }; } catch (x) { return { nombre, hechos, mal: `${x.message}\n${c.errores.join("\n")}` }; } finally { await c.cerrar(); await s.apagar().catch(() => {}); fs.rmSync(copia, { recursive: true, force: true }); }
}

const PARTES = {
  async sesion(u) {
    let t = await u.abrir(); await u.mirar(t, "hoy"); t = await u.sinServidor(t); u.paso("la app quedó guardada y el servidor está apagado de verdad");
    await t.tocar("Empezar"); await u.resolver(t, false); await t.tocar("Siguiente"); const antes = (await u.datos(t)).sesion; await t.cerrar(); t = await u.abrir();
    assert.match(await t.texto(), /Quedaste a mitad de camino/); await t.tocar("Seguir"); assert.deepEqual((await u.datos(t)).sesion.cur, antes.cur); u.paso("cerrada a mitad de sesión, vuelve al mismo ejercicio");
    const n = 1 + await u.sesion(t, (i) => i % 2 === 0); await t.tocar("Justa"); await u.mirar(t, "cierre"); await t.tocar("Listo por hoy"); await u.mirar(t, "hoy-cumplido"); u.paso(`sesión completa sin conexión: ${n} ejercicios`);
  },
  // Del viernes al martes: el fin de semana trae un caso de guardia y lo que se falló vuelve.
  async semana(u) {
    u.c.reloj = ((5 - new Date(Date.now() - 3 * 3600e3).getDay() + 7) % 7) * DIA; /* hasta las 3 de la mañana sigue siendo el día anterior */ let t = await u.sinServidor(await u.abrir());
    for (const dia of ["viernes", "sábado", "domingo", "lunes", "martes"]) {
      assert.match((await t.texto()).toLowerCase(), new RegExp(dia)); const finde = /sábado|domingo/.test(dia), antes = [...u.vistos]; u.vistos.delete("guardia");
      if (finde) assert.match(await t.texto(), /Modo Guardia/); await t.tocar("Empezar"); await u.sesion(t, (i) => i !== 1); if (finde) assert(u.vistos.has("guardia"), `${dia} sin caso de guardia`); if (antes.includes("guardia")) u.vistos.add("guardia");
      await t.tocar("Listo por hoy"); await t.cerrar(); u.c.reloj += DIA; t = await u.abrir();
    }
    assert.equal(u.vistos.size, 4); const d = await u.datos(t), veces = {}; for (const x of d.intentos) veces[x.key] = (veces[x.key] || 0) + 1; assert(Object.values(veces).some((v) => v > 1), "no volvió ninguno"); assert.match(await t.texto(), /5\sdías seguidos/); await u.mirar(t, "hoy");
    u.paso(`cinco días sin conexión, con los cuatro tipos, casos de guardia el fin de semana y repaso: ${d.intentos.length} ejercicios`);
  },
  async copia(u) {
    const t = await u.sinServidor(await u.abrir()); await u.listaHecha(t);
    await t.tocar("Manual"); await u.mirar(t, "manual"); await t.tocar("Editar"); await t.escribir("dialog textarea:nth-of-type(2)", "Lo vi en la práctica"); await u.mirar(t, "manual-editar"); await t.tocar("Guardar");
    await t.tocar("Agregar una regla tuya"); await t.escribir("dialog textarea", "Rotular antes de desarmar"); await t.tocar("Guardar"); await t.escribir("input[type=search]", "rotular"); assert.match(await t.texto(), /1 regla encontrada/); u.paso("manual: buscar, anotar y regla propia");
    await t.tocar("Progreso"); await u.mirar(t, "progreso"); await t.tocar("Armar un resumen"); await u.mirar(t, "resumen"); assert.match(await t.texto(), /Practiqué 1.día: 1.sesión/); await t.ver("document.querySelector('dialog').close()"); u.paso("resumen para mandar"); await t.tocar("Guardar copia"); let f; for (let i = 0; i < 120 && !f; i++) { await espera(500); f = fs.existsSync(u.c.bajadas) && fs.readdirSync(u.c.bajadas).find((x) => /^entrenamiento-.*\.json$/.test(x)); } // la primera bajada de un Chrome nuevo puede tardar medio minuto
    assert(f, "no se bajó la copia"); const antes = await u.datos(t);
    await t.tocar("Borrar todo mi avance"); await t.tocar("Borrar"); assert.equal((await u.datos(t)).intentos.length, 0);
    await t.archivo(path.join(u.c.bajadas, f)); await t.hasta("document.body.innerText.includes('Listo: se sumaron')"); const vuelta = await u.datos(t);
    for (const k of ["intentos", "sesiones", "manual", "propias", "marcas"]) assert.deepEqual(vuelta[k], antes[k], k); await u.mirar(t, "copia-traida"); u.paso("copia, borrar todo y traerla: vuelve igual");
  },
  async version(u) {
    let t = await u.sinServidor(await u.abrir()); await u.listaHecha(t); const antes = await u.datos(t); await t.cerrar();
    fs.appendFileSync(path.join(u.copia, "estilo.css"), "\n/* versión nueva */\n"); execFileSync(process.execPath, [path.join(u.copia, "herramientas/sellar.mjs")]); await u.volverAServir();
    t = await u.abrir(); await t.hasta("document.body.innerText.includes('Hay una versión nueva')", 15000); await u.mirar(t, "aviso"); await t.tocar("Actualizar"); await t.hasta("fetch('estilo.css').then(r=>r.text()).then(x=>x.includes('versión nueva'))"); await espera(500);
    assert.deepEqual((await u.datos(t)).intentos, antes.intentos); assert(!(await t.texto()).includes("versión nueva")); u.paso("llega una versión nueva y el avance sigue");
  },
  // Con el avance de una versión anterior, que solo conoce los originales: lo que salió vuelve en otro caso; lo que falló, igual.
  async hermanos(u) {
    const ej = JSON.parse(fs.readFileSync(path.join(raiz, "packs/mecatronica-01.json"), "utf8")).ejercicios, k = (id) => `mecatronica-01/${id}`, temas = ej.filter((e) => !e.familia).length;
    const [a, b] = ej.filter((e) => e.tipo === "opcion" && e.familia).map((h) => ({ h, o: ej.find((e) => e.id === h.familia) })); let t = await u.sinServidor(await u.abrir());
    await t.ver(`import("./js/practica.js").then(p=>{const d=JSON.parse(localStorage["entrenamiento:datos"]),dia=p.sumarDias(p.diaDe(),-3);for(const [k,bien] of ${JSON.stringify([[k(a.o.id), true], [k(b.o.id), false]])}){d.intentos.push({t:Date.now()-2592e5,dia,key:k,version:1,tipo:"opcion",bien,confianza:"dudo",seg:60});d.manual[k]={t:1,dia}}localStorage.setItem("entrenamiento:datos",JSON.stringify(d));Storage.prototype.setItem=()=>{}})`);
    await t.cerrar(); t = await u.abrir(); await t.tocar("Empezar"); const it = (await u.datos(t)).sesion.items.map((x) => x.key); assert(it.includes(k(a.h.id)) && !it.includes(k(a.o.id)), "lo que salió no volvió en otro caso"); assert(it.includes(k(b.o.id)) && !it.includes(k(b.h.id)), "lo que falló no volvió igual");
    await u.sesion(t); await t.tocar("Listo por hoy"); const d = await u.datos(t); assert(!d.manual[k(a.h.id)] && d.manual[k(a.o.id)], "una regla por tema"); await t.tocar("Progreso"); await u.mirar(t, "progreso");
    const P = JSON.parse(fs.readFileSync(path.join(u.copia, "packs/mecatronica-01.json"), "utf8")), x = await t.texto(), porArea = P.areas.map((r) => [r.nombre, P.ejercicios.filter((e) => e.area === r.id && !e.familia).length]), n = porArea.reduce((s, [, m]) => s + m, 0); assert.equal(n, temas);
    for (const [nombre, m] of porArea) { const vista = new RegExp(`${nombre}\\s*firmes: \\d+ de (\\d+)`).exec(x); if (vista) assert.equal(Number(vista[1]), m, nombre); else assert.match(x, new RegExp(`Todavía no empezaste:[^.]*${nombre}`), `${nombre} no figura`); } u.paso(`casos hermanos con avance de antes y sin conexión: lo fallado vuelve igual, lo acertado cambia, y siguen siendo ${n} temas`);
  },
  // Un pack de otra IA: uno sano, uno con la respuesta discutida y uno con la forma rota.
  async sumar(u) {
    const base = JSON.parse(fs.readFileSync(path.join(raiz, "packs/mecatronica-01.json"), "utf8"));
    const [a, b, r] = base.ejercicios.filter((e) => e.tipo === "opcion").slice(0, 3).map((e, i) => ({ ...e, id: `nuevo-${i + 1}` })); r.opciones = r.opciones.map((o) => ({ ...o, correcta: true }));
    const pack = { formato: base.formato, pack: { id: "prueba-01", version: 1, titulo: "Pack de prueba" }, areas: base.areas, ejercicios: [a, b, r] }, buena = (e) => e.opciones.findIndex((o) => o.correcta) + 1;
    const t = await u.abrir(), copiado = () => t.ver("window.copiado"); await t.ver("navigator.clipboard.writeText=async(x)=>{window.copiado=x},1");
    await t.tocar("Progreso"); await t.tocar("Sumar ejercicios"); await u.mirar(t, "inicio"); await t.tocar("Copiar el pedido"); assert.match(await copiado(), /Contestá \*\*solo con un JSON\*\*/);
    await t.escribir("textarea", "hola"); await t.tocar("Leer los ejercicios"); assert.match(await t.texto(), /Eso no se puede leer/); await u.mirar(t, "no-se-lee");
    await t.escribir("textarea", "Acá tenés:\n```json\n" + JSON.stringify(pack) + "\n```"); await t.tocar("Leer los ejercicios"); await u.mirar(t, "resolver"); assert.match(await t.texto(), /Con problemas de forma/);
    await t.tocar("Copiar para resolver"); const ciego = await copiado(); assert(ciego.includes('"nuevo-1"') && !ciego.includes('"nuevo-3"')); assert(!ciego.includes('"correcta"') && !ciego.includes(a.regla), "lo que se copia para resolver trae la respuesta");
    await t.escribir("textarea", JSON.stringify([{ id: "nuevo-1", elegida: buena(a), objecion: null }, { id: "nuevo-2", elegida: (buena(b) % 4) + 1, objecion: null }])); await t.tocar("Guardar las respuestas"); await u.mirar(t, "revisar");
    await t.tocar("Copiar para revisar"); assert((await copiado()).includes(a.regla)); await t.escribir("textarea", JSON.stringify(["nuevo-1", "nuevo-2"].map((id) => ({ id, veredicto: "bien", que_esta_mal: null })))); await t.tocar("Ver cómo quedaron"); await u.mirar(t, "resultado");
    assert.deepEqual(await t.ver("[...document.querySelectorAll('.res li')].length"), 1); await t.tocar("Copiar lo que hay que corregir"); assert.match(await copiado(), /nuevo-2[\s\S]*nuevo-3|nuevo-3[\s\S]*nuevo-2/); await t.tocar("Sumarlo a la práctica");
    assert.deepEqual((await u.datos(t)).packs.map((p) => p.ejercicios.map((e) => e.id)), [["nuevo-1"]]); assert.match(await t.texto(), /Pack de prueba/); u.paso("un pack de otra IA: entra el sano y quedan afuera el discutido y el roto");
  },
};
const lista = cuales ? cuales.split(",") : Object.keys(PARTES), listas = await Promise.all(lista.map((n) => parte(n, PARTES[n])));
for (const r of listas) { r.hechos.forEach((x) => console.log(`bien (${r.nombre}): ${x}`)); if (r.mal) { console.error(`MAL (${r.nombre}): ${r.mal}`); process.exitCode = 1; } }
