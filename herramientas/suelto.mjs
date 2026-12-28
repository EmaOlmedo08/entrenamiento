// Arma un HTML suelto con la app del piloto: se abre con doble clic, sin servidor ni internet. Solo trae los tres ejercicios.
import fs from "node:fs"; import path from "node:path";
const [,, R, sale] = process.argv, leer = (f) => fs.readFileSync(path.join(R, f), "utf8"), b64 = (f) => fs.readFileSync(path.join(R, f)).toString("base64"), orden = [], vistos = new Set();
const deps = (f) => [...leer("js/" + f).matchAll(/from "\.\/([\w-]+\.js)"/g)].map((m) => m[1]), ver = (f) => { if (vistos.has(f)) return; vistos.add(f); deps(f).forEach(ver); orden.push(f); }; ver("app.js");
let mods = {}; for (const f of orden) mods[f] = leer("js/" + f);
mods["app.js"] = mods["app.js"].replace(/const PACKS = \[.*?\];/, 'const PACKS = ["packs/escalera-01.json"];').replace(/^sinConexion\(\).*$/m, "").replace(/^cuidarInstalacion\(.*$/m, "");
mods["datos.js"] = mods["datos.js"].replaceAll('"entrenamiento:', '"piloto-escalera:');
let html = leer("index.html").replace(/<meta http-equiv="Content-Security-Policy".*\n/, "").replace(/<link rel="(manifest|icon|apple-touch-icon|preload)".*\n/g, "").replace(/<meta (property|name="twitter).*\n/g, "").replace(/<!-- La vista.*\n/, "").replace("<title>Entrenamiento diario</title>", "<title>Escalera viva, prueba</title>");
const css = leer("estilo.css").replace(/url\((letras\/[\w.-]+)\)/g, (_, f) => `url(data:font/woff;base64,${b64(f)})`), j = (x) => JSON.stringify(x).replaceAll("</", "<\\/");
html = html.replace('<link rel="stylesheet" href="estilo.css">', () => `<style>${css}</style>`).replace('<script type="module" src="js/app.js"></script>', () => `<script>
const PACK=${j(leer("packs/escalera-01.json"))},M=${j(mods)},O=${j(orden)},U={};
const real=window.fetch;window.fetch=(u,...a)=>String(u).endsWith("escalera-01.json")?Promise.resolve(new Response(PACK)):real(u,...a);
for(const f of O)U[f]=URL.createObjectURL(new Blob([M[f].replace(/from "\\.\\/([\\w-]+\\.js)"/g,(_,d)=>'from "'+U[d]+'"')],{type:"text/javascript"}));
const s=document.createElement("script");s.type="module";s.src=U["app.js"];document.body.append(s);
</script>`);
fs.writeFileSync(sale, html); console.log(orden.join(" "), Math.round(html.length / 1024) + " KB");
