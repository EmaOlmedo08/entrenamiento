// Una foto de cada dibujo del pack, para mirarlos y para que otra IA los revise. Avisa si un texto se corta o se pisa con otro.
//   node pruebas/navegador/dibujos.mjs <carpeta para las fotos> [ids separados por coma]
import fs from "node:fs"; import path from "node:path"; import { chrome, servidor, raiz } from "./chrome.mjs";
const [sal, ids] = process.argv.slice(2), pack = JSON.parse(fs.readFileSync(path.join(raiz, "packs/mecatronica-01.json"), "utf8")); let mal = 0;
const s = await servidor(raiz), c = await chrome({ fotos: sal, alto: 520 });
try {
  const t = await c.pestana(s.url);
  for (const e of pack.ejercicios.filter((x) => x.dibujos && (!ids || ids.split(",").includes(x.id)))) for (const [i, f] of e.dibujos.entries()) {
    const nombre = `${e.id}-${i + 1}-${f.donde}`;
    const r = await t.ver(`(async()=>{const e=${JSON.stringify({ ...e, dibujos: [f] })},m=document.createElement("main");e.vars={};for(const[k,d]of Object.entries(e.variables||{}))e.vars[k]=d.valores?d.valores[0]:d.min+d.paso*Math.round((d.max-d.min)/d.paso*.4);
      m.append(...(await import("./js/figura.js")).figuras(e,${JSON.stringify(f.donde)},e.vars));document.getElementById("app").replaceChildren(m);await document.fonts.ready;
      const b=m.querySelector("svg").getBoundingClientRect(),l=[...m.querySelectorAll("text")].map(x=>[x.textContent,x.getBoundingClientRect()]),a=[];
      for(const[t,q]of l)if(q.left<b.left-1||q.right>b.right+1||q.top<b.top-1||q.bottom>b.bottom+1)a.push("se sale: "+t);
      l.forEach(([t,p],i)=>l.slice(i+1).forEach(([u,q])=>{if(Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>5)a.push("se pisan: "+t+" / "+u)}));for(const q of m.querySelectorAll("rect:not(.tapa,.tapa2)")){const r=q.getBoundingClientRect();for(const[t,p]of l){const dentro=p.left>=r.left-1&&p.right<=r.right+1;if(!dentro&&Math.min(p.right,r.right)-Math.max(p.left,r.left)>1&&Math.min(p.bottom,r.bottom)-Math.max(p.top,r.top)>5)a.push("un cuadro tapa: "+t)}}return a})()`);
    await t.foto(nombre); if (r.length) { mal++; console.log(`MAL ${nombre}: ${r.join("; ")}`); }
  }
} finally { await c.cerrar(); await s.apagar(); }
console.log(mal ? `${mal} dibujos con problemas` : "los dibujos se ven enteros y sin textos encimados"); process.exitCode = mal ? 1 : 0;
