// La escalera viva usada con el dedo y con el servidor apagado: los tres ejercicios, todas las situaciones, bien y mal.
//   node pruebas/navegador/viva.mjs [carpeta para las fotos]
import assert from "node:assert/strict"; import fs from "node:fs"; import { chrome, servidor, raiz } from "./chrome.mjs"; import { bobinas, quedan } from "../../js/escalera.js";
const s = await servidor(), c = await chrome({ ancho: Number(process.env.ANCHO || 360), fotos: process.argv[2] }), pack = JSON.parse(fs.readFileSync(`${raiz}/packs/escalera-01.json`, "utf8")), K = "entrenamiento:datos"; let apagado = false;
const datos = (t) => t.ver(`JSON.parse(localStorage.getItem("${K}")||"null")`), mirar = async (t, n) => { await t.foto(n); assert.deepEqual(await t.flojo(), [], n); };
try {
  let t = await c.pestana(s.url); await t.tocar("Empezar"); await t.hasta(`!!JSON.parse(localStorage["${K}"]).sesion`); await t.hasta(`caches.keys().then(async k=>k.length===1&&(await (await caches.open(k[0])).keys()).length>20)`); await t.cerrar(); await s.apagar(); apagado = true;
  let n = 0;
  for (const e of pack.ejercicios) for (let i = 0; i < e.retos.length; i++) {
    // Se deja puesta la situación que toca, desde una página de la app que no la está usando.
    t = await c.pestana(); await t.enviar("Page.navigate", { url: s.url + "manifest.webmanifest" }); await t.hasta(`location.pathname.endsWith("webmanifest")`); const key = `escalera-01/${e.id}`;
    await t.ver(`import("./js/practicar.js").then(p=>{const d=JSON.parse(localStorage["${K}"]);Object.assign(d.sesion,{items:[{key:"${key}"},{key:"${key}"}],i:0,res:[],cur:{...p.abrir({key:"${key}"},${JSON.stringify(e)}),reto:${i}}});localStorage["${K}"]=JSON.stringify(d)})`);
    await t.abrir(s.url); await t.tocar((await t.hay("Seguir")) ? "Seguir" : "Empezar"); assert.equal((await datos(t)).sesion.cur.reto, i); if (!i) await mirar(t, `${e.id}-1-predecir`);
    const bien = i % 2 === 0, q = quedan(e, i), elijo = bien ? (q.length ? q : ["ninguna"]) : q.length ? ["ninguna"] : [bobinas(e)[0]], lista = [...bobinas(e), "ninguna"];
    for (const b of elijo) await t.tocar("css:.op", lista.indexOf(b)); await t.tocar(bien ? "Seguro" : "Dudo");
    for (let j = 0; j < e.retos[i].pasos.length; j++) { if (!i && !j) await mirar(t, `${e.id}-2-comprobar`); assert.equal((await datos(t)).sesion.cur.paso, j); await t.tocar("css:.contacto"); } // tocando el contacto, no el botón de abajo
    if (!i) await mirar(t, `${e.id}-3-comprobado`); await t.tocar("Ver cómo te fue"); const d = await datos(t), x = d.intentos.at(-1); assert.deepEqual([x.key, x.bien, x.reto], [key, bien, i], `${e.id}, situación ${i + 1}`); n++;
    if (!i) {
      await mirar(t, `${e.id}-4-resultado`); await t.ver(`document.querySelector(".viva").scrollIntoView({block:"start"})`); await mirar(t, `${e.id}-5-libre`);
      const dibujo = () => t.ver(`[...document.querySelectorAll(".viva text")].map(x=>x.textContent).join()`), antes = await dibujo(); await t.tocar("css:.contacto"); assert.notEqual(await dibujo(), antes, "tocar un contacto no cambió nada"); await t.tocar("Volver al reposo"); await t.tocar("Otra situación"); assert.match(await t.texto(), /¿qué salidas quedan en 1/);
    }
    await t.cerrar();
  }
  assert.deepEqual(c.errores, []); console.log(`bien: ${n} situaciones de ${pack.ejercicios.length} ejercicios, tocando los contactos y sin servidor`);
} catch (x) { console.error("MAL:", x.message, c.errores.join("\n")); process.exitCode = 1; } finally { await c.cerrar(); if (!apagado) await s.apagar(); }
