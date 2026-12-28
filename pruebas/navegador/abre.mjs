// ¿La app anda? Es la prueba que decide el tilde verde de GitHub: la abre como en un celular, la usa y la vuelve a abrir sin internet.
//   node pruebas/navegador/abre.mjs
// Se guía por la estructura de las pantallas, no por los textos: cambiar una palabra no la hace fallar. El recorrido fino está en uso.mjs.
import assert from "node:assert/strict"; import { chrome, servidor } from "./chrome.mjs";
const s = await servidor(), c = await chrome(), hecho = (x) => console.log(`bien: ${x}`); let paso = "abrir la app", apagado = false;
const datos = (t) => t.ver(`JSON.parse(localStorage.getItem("entrenamiento:datos")||"null")`), sano = () => assert.deepEqual(c.errores, [], "hubo errores");
/** Toca el elemento que devuelve esa expresión, como con el dedo. */
const dedo = async (t, js) => { await t.ver(`(()=>{document.querySelectorAll("[data-dedo]").forEach(x=>x.removeAttribute("data-dedo"));const e=${js};if(!e)throw Error("no está lo que había que tocar");e.setAttribute("data-dedo","")})()`); await t.tocar("css:[data-dedo]"); };
async function pestanas(t) {
  const n = await t.ver(`document.querySelectorAll("#app nav button").length`); assert(n >= 3, "no aparecen las pestañas de abajo");
  for (let i = 0; i < n; i++) { await dedo(t, `document.querySelectorAll("#app nav button")[${i}]`); await t.hasta(`document.querySelectorAll("#app nav button")[${i}].getAttribute("aria-current")==="true"||document.querySelectorAll("#app nav button")[${i}].getAttribute("aria-current")==="page"`); assert((await t.ver(`document.querySelector("#app main").innerText.trim().length`)) > 10, `la pestaña ${i + 1} está vacía`); for (const x of await t.flojo()) console.log(`para mirar (no frena), pestaña ${i + 1}: ${x}`); }
  await dedo(t, `document.querySelector("#app nav button")`); sano();
}
async function sinInternet(t) {
  await t.ver("navigator.serviceWorker.ready.then(()=>1)"); await t.hasta(`Promise.all([caches.keys(),fetch("sw.js").then(r=>r.text())]).then(async([k,x])=>k.length===1&&(await (await caches.open(k[0])).keys()).length>=JSON.parse(/ARCHIVOS = (.*);/.exec(x)[1]).length)`);
  await t.cerrar(); await s.apagar(); apagado = true; return c.pestana(s.url);
}
/** El próximo toque para avanzar en cualquier ejercicio: escribir, usar el teclado, elegir, medir o seguir. */
const SIGUE = `(()=>{const q=(s)=>[...document.querySelectorAll("#app "+s)].filter(e=>e.offsetParent&&!e.disabled),visor=q(".visor input")[0],libre=q("[role=radiogroup]").find(g=>!g.querySelector("[aria-checked=true]")),medir=q("button.acc"),marcar=q("[data-elegir]").find(g=>!g.querySelector("[aria-checked=true]"));
  if(visor&&!visor.value&&q(".teclas button").length)return q(".teclas button").find(b=>b.innerText.trim()==="1");if(marcar)return marcar.querySelector(".op");if(libre)return libre.querySelector(".op");if(medir.length&&!document.querySelector("#app .acc.hecha"))return medir[(window.__n=(window.__n??-1)+1)%medir.length];return q("footer .boton").at(-1)})()`;
try {
  let t = await c.pestana(s.url); await pestanas(t); hecho("abre y se ven todas las pestañas");
  paso = "empezar una sesión"; await dedo(t, `document.querySelector("#app .pulsador button")`); await t.hasta(`!!JSON.parse(localStorage.getItem("entrenamiento:datos")).sesion`); await t.cerrar();
  // La sesión del día no trae siempre lo mismo: se cambia por un ejercicio de cada tipo, para probarlos todos.
  t = await c.pestana(); await t.enviar("Page.navigate", { url: s.url + "manifest.webmanifest" }); await t.hasta(`location.pathname.endsWith("webmanifest")`);
  const tipos = await t.ver(`(async()=>{const x=await fetch("js/app.js").then(r=>r.text()),packs=JSON.parse(/PACKS = (\\[.*?\\])/.exec(x)[1]),por={};for(const p of packs){const j=await fetch(p).then(r=>r.json());for(const e of j.ejercicios)por[e.tipo]??=j.pack.id+"/"+e.id}const d=JSON.parse(localStorage["entrenamiento:datos"]);Object.assign(d.sesion,{items:Object.values(por).map(key=>({key})),i:0,res:[],cur:null});localStorage["entrenamiento:datos"]=JSON.stringify(d);return Object.keys(por)})()`);
  await t.abrir(s.url); await dedo(t, `document.querySelector("#app .pulsador button")`);
  for (let n = 0; !(await datos(t)).sesiones.length; n++) {
    paso = `resolver un ejercicio (${(await datos(t)).intentos.length + 1} de ${tipos.length}: ${tipos.join(", ")})`; assert(n < 80, "la sesión no avanza"); sano();
    if (await t.ver(`!!document.querySelector("#app textarea")&&!document.querySelector("#app textarea").value`)) await t.escribir("#app textarea", "Primero corto, bloqueo y compruebo. Después mido y comparo con la chapa."); else await dedo(t, SIGUE);
  }
  assert.equal((await datos(t)).intentos.length, tipos.length); sano(); hecho(`una sesión completa, con un ejercicio de cada tipo: ${tipos.join(", ")}`);
  paso = "abrirla sin internet"; t = await sinInternet(t); assert.equal((await datos(t)).intentos.length, tipos.length, "se perdió el avance"); await pestanas(t); hecho("sin internet abre igual y el avance sigue");
} catch (x) { console.error(`\nLA APP NO ANDA. Falló al ${paso}: ${x.message}\n${c.errores.join("\n")}`); process.exitCode = 1; } finally { await c.cerrar(); if (!apagado) await s.apagar().catch(() => {}); }
