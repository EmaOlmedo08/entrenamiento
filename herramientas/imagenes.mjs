// Rehace las dos imágenes que se ven en GitHub y al compartir el enlace, con la app tal como está hoy. Necesita Chrome.
//   node herramientas/imagenes.mjs
// Correlo cuando cambie el aspecto. Deja docs/portada.png (README) y docs/vista-previa.png (WhatsApp).
import fs from "node:fs"; import path from "node:path"; process.env.TEMA = "dark"; const { chrome, servidor, raiz, espera } = await import("../pruebas/navegador/chrome.mjs");
const EN_LA_VISTA = 0, TITULO = "Entrenamiento", BAJADA = "25 minutos por día para no perder criterio técnico", FONDO = "#1e2b28";
/** Las pantallas que se muestran: la sesión del día, un caso de guardia y un ejercicio resuelto. */
async function pantallas() {
  let t = await c.pestana(s.url); await t.ver(`document.querySelector(".instalar")?.remove()`); const hoy = await sacar(t);
  const abrir = async (id) => { await t.ver(`(async()=>{const m=await import("./js/practicar.js"),D=(await import("./js/datos.js")).vacio(),x=(await (await fetch("packs/mecatronica-01.json")).json()).ejercicios.find(x=>x.id==="${id}"),n=new Date(),dia=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);D.desde=dia;D.sesion={dia,areas:[],items:[{key:"mecatronica-01/"+x.id}],i:0,res:[],t0:Date.now(),cur:null};D.sesion.cur=m.abrir(D.sesion.items[0],x);localStorage.setItem("entrenamiento:datos",JSON.stringify(D));Storage.prototype.setItem=()=>{}})()`); await t.cerrar(); t = await c.pestana(s.url); await t.tocar("Seguir"); };
  const pack = JSON.parse(fs.readFileSync(path.join(raiz, "packs/mecatronica-01.json"), "utf8")).ejercicios; await abrir(pack.find((e) => e.tipo === "guardia").id); const guardia = await sacar(t);
  const e = pack.find((x) => x.id === "seta-con-contacto-abierto"); await abrir(e.id); const orden = (await t.ver(`JSON.parse(localStorage["entrenamiento:datos"]).sesion.cur.orden`)); await t.tocar("css:.op", orden.indexOf(e.opciones.findIndex((o) => o.correcta))); await t.tocar("Seguro"); const resuelto = await sacar(t); await t.cerrar(); return [hoy, guardia, resuelto];
}
const s = await servidor(), c = await chrome({ ancho: 360, alto: 740 }), b64 = (f) => fs.readFileSync(path.join(raiz, f)).toString("base64");
const sacar = async (t) => { await espera(300); return (await t.enviar("Page.captureScreenshot", { format: "png" })).data; };
/** Arma una página con las capturas y la guarda como imagen. */
async function componer(archivo, ancho, alto, html) {
  const t = await c.pestana(s.url); await t.enviar("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false }); await t.enviar("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const { frameTree } = await t.enviar("Page.getFrameTree"); await t.enviar("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<style>@font-face{font-family:B;font-weight:400;src:url(${s.url}letras/barlow-400.woff)}@font-face{font-family:B;font-weight:600;src:url(${s.url}letras/barlow-600.woff)}*{box-sizing:border-box}body{margin:0;font:400 38px/1.3 B}</style>${html}` });
  await t.ver(`Promise.all([document.fonts.load("400 38px B"),document.fonts.load("600 38px B"),...[...document.images].map(i=>i.decode())])`); fs.writeFileSync(path.join(raiz, "docs", archivo), Buffer.from(await sacar(t), "base64")); console.log(`docs/${archivo}`, Math.round(fs.statSync(path.join(raiz, "docs", archivo)).size / 1024), "KB"); await t.cerrar();
}
try {
  const fotos = await pantallas(), img = (d, e) => `<img src="data:image/png;base64,${d}" style="${e}">`;
  await componer("portada.png", 1120, 740, `<div style="display:flex;gap:20px">${fotos.map((f) => img(f, "width:360px;height:740px")).join("")}</div>`);
  await componer("vista-previa.png", 1200, 630, `<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:${FONDO};color:#eeeadf;padding:100px 0 0 90px"><img src="data:image/png;base64,${b64("iconos/icono-192.png")}" style="width:112px;border-radius:24px;display:block"><div style="font:600 88px/1.1 B;margin-top:36px">${TITULO}</div><div style="width:560px;margin-top:22px;color:#b7c8c8">${BAJADA}</div><div style="font-weight:600;color:#97dbab;margin-top:18px">Anda sin internet</div>${img(fotos[EN_LA_VISTA], "position:absolute;left:739px;top:69px;width:382px;border:12px solid #0b1417;border-radius:40px;outline:2px solid #4c625a")}</div>`);
  if (c.errores.length) throw Error(c.errores.join("\n"));
} catch (x) { console.error(x.message); process.exitCode = 1; } finally { await c.cerrar(); await s.apagar().catch(() => {}); }
