// Arranque, sesión del día y las pantallas Hoy, Manual y Progreso.
import { Datos, copia, juntar, vacio } from "./datos.js";
import { armarSesion, completar, diaDe, diaSemana, diasEntre, elegirCasos, estados, paraRepasar, racha, resumen, sumarDias } from "./practica.js";
import { TIPOS, leerJSON } from "./pack.js";
import { h, boton, cuantos, sinTilde, abrirHoja, cerrarHoja, copiarTexto, bajarArchivo } from "./base.js";
import { hechas } from "./laboratorio.js";
import { avisoInstalar, cuidarInstalacion } from "./instalar.js";
import { abrir, verEjercicio, fuente } from "./practicar.js";
import { verSumar } from "./sumar.js";

const PACKS = ["packs/mecatronica-01.json", "packs/escalera-01.json"]; // los que vienen con la app
const app = document.getElementById("app");
const datos = new Datos(localStorage), d = () => datos.d;
let base = [], catalogo = new Map(), areas = new Map(), rotacion = {}, vista = "hoy", busca = "", nuevaVersion = null, aviso = "", protegido = null;

/* ---------- Contenido ---------- */
function armarCatalogo() {
  catalogo = new Map(); areas = new Map(); rotacion = {};
  for (const p of [...base, ...d().packs]) {
    for (const a of p.areas) if (!areas.has(a.id)) areas.set(a.id, a.nombre);
    for (const [k, l] of Object.entries(p.rotacion || {})) rotacion[k] = [...new Set([...(rotacion[k] || []), ...l])];
    for (const e of p.ejercicios) { const key = `${p.pack.id}/${e.id}`; catalogo.set(key, { key, e: completar(e), pack: p.pack.id, fam: `${p.pack.id}/${e.familia || e.id}` }); }
  }
}
const area = (id) => areas.get(id) || id;
const marcada = (key) => { const m = d().marcas[key], c = catalogo.get(key); return !!m && !m.quitada && !!c && m.version >= c.e.version; };
const practicables = () => [...catalogo.values()].filter((c) => !marcada(c.key));
const hoy = () => diaDe();
const diasHechos = () => d().sesiones.map((s) => s.dia);
// El repaso se lleva por familia: cada intento queda guardado con su ejercicio y acá se junta con sus hermanos.
const fam = (key) => catalogo.get(key)?.fam || key, porFamilia = () => d().intentos.map((x) => ({ ...x, key: fam(x.key) }));
const casos = () => elegirCasos(practicables(), d().intentos).map((c) => ({ ...c, caso: c.key, key: c.fam }));
function proponer(dia = hoy()) { const l = casos(), m = armarSesion({ catalogo: l, intentos: porFamilia(), dia, rotacion }); return { ...m, items: m.items.map((x) => ({ ...x, key: l.find((c) => c.key === x.key).caso })) }; }

/* ---------- Navegación: con #, así el botón atrás del celular no cierra la app ---------- */
const VISTAS = { hoy: verHoy, manual: verManual, progreso: verProgreso, practica: verPractica, sumar: () => verSumar({ d, guardar: () => datos.guardar(), pintar, ir, base, activar }) };
function ir(v) { if (location.hash === "#" + v) mostrar(v); else location.hash = v; }
function mostrar(v) { if (!VISTAS[v] || (v === "practica" && !d().sesion)) v = "hoy"; vista = v; cerrarHoja(); pintar(); }
addEventListener("hashchange", () => mostrar(location.hash.slice(1)));
// Un doble toque en «Seguro» caería sobre «Siguiente» y saltearía la explicación.
let cambio = -1e9;
app.addEventListener("click", (ev) => { if (performance.now() - cambio < 400) { ev.stopPropagation(); ev.preventDefault(); } }, true);
function pintar(mismoLugar) {
  if (!mismoLugar) cambio = performance.now();
  const viejo = mismoLugar ? app.querySelector("main")?.scrollTop : 0, v = VISTAS[vista]();
  datos.guardar();
  const main = h("main", { tabindex: "-1" }, datos.error && h("p", { class: "peligro", role: "alert" }, datos.error), v.main);
  app.replaceChildren(...[v.header && h("header", {}, v.header), main, v.footer && h("footer", {}, v.footer), vista !== "practica" && pestanas()].filter(Boolean));
  if (mismoLugar) main.scrollTop = viejo; else main.focus({ preventScroll: true });
}
const pestanas = () => h("nav", { "aria-label": "Pantallas" }, [["hoy", "Hoy"], ["manual", "Manual"], ["progreso", "Progreso"]].map(([id, t]) => boton(t, () => ir(id), "", { "data-i": id, "aria-current": (vista === id || (vista === "sumar" && id === "progreso")) && "page" })));

/* ---------- Hoy ---------- */
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function verHoy() {
  const s = d().sesion, dia = hoy(), hecho = diasHechos().includes(dia), p = s || proponer(), items = s ? s.items.slice(s.i) : p.items;
  const de = (f) => items.filter((x) => f(x, catalogo.get(x.key).e)).length, guardias = de((_, e) => e.tipo === "guardia"), repaso = de((x, e) => e.tipo !== "guardia" && x.repaso), nuevo = items.length - guardias - repaso;
  const min = items.reduce((n, x) => n + catalogo.get(x.key).e.minutos, 0), fila = (a, b) => h("div", {}, h("dt", {}, a), h("dd", {}, b)), r = racha(diasHechos(), dia);
  const ult = d().ultimaCopia ? diaDe(new Date(d().ultimaCopia)) : d().desde, sinCopia = d().intentos.length && ult ? diasEntre(ult, dia) : 0;
  const fechaLarga = h("p", { class: "suave" }, `${DIAS[diaSemana(dia)]} ${Number(dia.slice(8))} de ${MESES[Number(dia.slice(5, 7)) - 1]}`);
  const cuenta = h("div", { class: "racha chico suave" }, h("span", {}, r.dias ? `${cuantos(r.dias, "día seguido", "días seguidos")}${r.comodines ? `, podés faltar ${r.comodines}` : ""}` : d().intentos.length ? "Hoy arranca de nuevo la cuenta" : "Hoy arranca la cuenta de días"),
    h("span", { class: "dias", role: "img", "aria-label": "Los últimos siete días" }, [6, 5, 4, 3, 2, 1, 0].map((n) => { const m = r.marca[sumarDias(dia, -n)]; return h("i", { class: n ? { hecho: "", comodin: "comodin" }[m] ?? "nada" : m === "hecho" ? "hoy-si" : "hoy-no" }); })));
  const avisos = [avisoInstalar(), nuevaVersion && h("div", { class: "aviso" }, h("span", {}, "Hay una versión nueva de la app."), boton("Actualizar", actualizar, "enlace")),
    sinCopia >= 7 && h("div", { class: "aviso" }, h("span", {}, d().ultimaCopia ? `Hace ${sinCopia} días que no guardás una copia.` : "Todavía no guardaste ninguna copia de tu avance."), boton("Hacerla ahora", hacerCopia, "enlace"))];
  if (hecho && !s) return { main: h("div", { class: "hoy" }, fechaLarga, h("div", { class: "listo" }, h("i", { class: "piloto", "aria-hidden": "true" }), h("h1", {}, "Por hoy cumpliste")), avisos, loDeHoy(dia), cuenta, items.length > 0 && h("div", { class: "alpie" }, boton("Hacer otra sesión", empezar, "boton sec"))) };
  return { main: h("div", { class: "hoy" },
    fechaLarga, h("h1", {}, s ? "Quedaste a mitad de camino" : "La sesión de hoy"),
    items.length ? h("div", { class: "chapa" }, h("dl", { class: "datos" },
      p.areas.length > 0 && fila(p.areas.length > 1 ? "Áreas del día" : "Área del día", p.areas.map(area).join(" / ")),
      repaso > 0 && fila("Repaso", cuantos(repaso, "ejercicio", "ejercicios")), nuevo > 0 && fila("Nuevo", cuantos(nuevo, "ejercicio", "ejercicios")), guardias > 0 && fila("Modo Guardia", cuantos(guardias, "caso", "casos")),
      fila("Lleva", `unos ${Math.max(5, Math.round(min / 5) * 5)} min`))) : h("p", {}, "No hay ejercicios para practicar. Sumá un pack desde Progreso."),
    cuenta, avisos,
    items.length > 0 && h("div", { class: "pulsador" }, boton(s ? "Seguir" : "Empezar", empezar, ""))) };
}
/** Al terminar: una regla para llevarse y qué viene mañana. */
function loDeHoy(dia) {
  const reglas = Object.entries(d().manual).filter(([k, m]) => m.dia === dia && catalogo.has(k)).sort((a, b) => b[1].t - a[1].t).map(([k, m]) => ({ texto: m.texto || catalogo.get(k).e.regla, area: area(catalogo.get(k).e.area) }));
  const m = proponer(sumarDias(dia, 1)), rep = m.items.filter((x) => x.repaso).length, otras = reglas.length - 1;
  return [reglas.length > 0 && [h("h2", { style: "margin-top:18px" }, "Lo que te llevás"), h("div", { class: "chapa" }, h("div", { class: "rot2" }, h("span", {}, reglas[0].area)), h("p", { class: "regla" }, reglas[0].texto)),
      otras > 0 && h("div", { class: "enlaces" }, boton(otras === 1 ? "Ver la otra regla de hoy" : `Ver las otras ${otras} reglas de hoy`, () => ir("manual"), "enlace"))],
    m.items.length > 0 && [h("h2", {}, "Mañana"), h("p", {}, `${m.areas.map(area).join(" y ") || "Repaso"}${rep ? `, con ${cuantos(rep, "ejercicio", "ejercicios")} para repasar` : ""}.`)]];
}
function empezar() {
  if (!d().sesion) {
    const p = proponer();
    d().sesion = { ...p, i: 0, res: [], t0: Date.now(), cur: null }; d().desde ||= hoy();
    d().sesion.cur = abrir(p.items[0], catalogo.get(p.items[0].key).e);
    cuidar();
  }
  ir("practica");
}

/* ---------- Práctica ---------- */
function verPractica() {
  const s = d().sesion;
  if (s.i >= s.items.length) return verCierre(s);
  const c = s.cur, { e } = catalogo.get(c.key);
  const v = verEjercicio({ c, e, area, dia: hoy(), intentos: d().intentos, estado: () => estados(porFamilia())[fam(c.key)], marcada: marcada(c.key), ultimo: s.i + 1 >= s.items.length, teniaRegla: c.teniaRegla,
    pintar, guardar: () => datos.guardar(),
    resolver: (r) => {
      c.teniaRegla = !!d().manual[fam(c.key)]; c.fase = "resultado"; Object.assign(c, r);
      const x = { t: Date.now(), dia: hoy(), key: c.key, version: e.version, tipo: e.tipo, bien: r.bien, confianza: c.confianza, seg: Math.round((Date.now() - c.t0) / 1000) };
      if (c.pista) x.pista = true; if (c.extra) x.extra = true; if (r.puntos != null) x.puntos = r.puntos; if (e.tipo === "guardia") { x.acerto = r.acerto; x.camino = c.hechas; }
      if (e.tipo === "calculo") { x.valor = c.valor; x.vars = c.vars; }
      if (e.tipo === "escalera") x.reto = c.reto;
      if (c.texto) x.texto = c.texto;
      d().intentos.push(x); if (!c.extra) s.res[s.i] = { key: c.key, bien: r.bien, acerto: r.acerto, confianza: c.confianza, nueva: !c.teniaRegla };
      if (!c.teniaRegla) d().manual[fam(c.key)] = { t: Date.now(), dia: hoy() };
      pintar();
    },
    marcar: () => marcar(c.key), repetir: () => { s.cur = { ...abrir(s.items[s.i], e, c.vars ?? c.reto), extra: true }; pintar(); },
    siguiente: () => { s.i++; saltear(s); pintar(); } });
  return { ...v, header: [h("div", { class: "barra" }, boton("Salir", () => ir("hoy"), "salir", { "data-i": "volver" }), h("div", { class: "pasos", "aria-hidden": "true" }, s.items.map((_, i) => h("i", { class: i < s.i ? "ya" : i === s.i ? "act" : "" }))), h("span", { class: "num suave" }, `${s.i + 1} de ${s.items.length}`)), v.header] };
}
/** Abre el ejercicio que toca. Si cambió o se sacó mientras la sesión estaba a medias, se adapta. */
function saltear(s) {
  if (s.i < s.items.length) s.cur = abrir(s.items[s.i], catalogo.get(s.items[s.i].key).e);
  else { s.cur = null; if (!s.cerrada && s.res.length) { s.cerrada = Date.now(); d().sesiones.push({ t: s.cerrada, dia: hoy(), min: Math.round((Date.now() - s.t0) / 60000), hechos: s.res.length, bien: s.res.filter((r) => r?.bien).length }); } }
}
function acomodarSesion() {
  const s = d().sesion; if (!s) return;
  if (s.i >= s.items.length || (s.dia !== hoy() && !s.res.length && s.cur?.fase === "responder" && !s.cur.cuenta && !s.cur.texto && !s.cur.hechas.length)) { d().sesion = null; return; }
  s.items = s.items.filter((x, i) => i < s.i || catalogo.has(x.key));
  const x = s.items[s.i]; if (!x) { saltear(s); return; }
  if (s.cur?.key !== x.key || s.cur.version !== catalogo.get(x.key).e.version) saltear(s);
}
function verCierre(s) {
  const res = s.res.filter(Boolean), sorpresas = res.filter((r) => r.confianza === "seguro" && !r.bien).length, reglas = res.filter((r) => r.nueva).length, ses = d().sesiones.find((x) => x.t === s.cerrada);
  return { main: [h("h1", {}, "Sesión terminada"), h("p", { class: "suave", style: "margin-top:6px" }, `${reglas ? cuantos(reglas, "regla nueva", "reglas nuevas") + " en tu manual. " : ""}${res.filter((r) => r.bien).length} de ${res.length} bien.`),
      h("div", { class: "luces", "aria-hidden": "true" }, res.map((r) => h("i", { class: r.bien ? "bien" : r.acerto ? "medio" : "" }, r.bien ? "✓" : r.acerto ? "½" : "✕"))),
      h("ul", { class: "res", style: "margin-top:16px" }, res.map((r) => { const e = catalogo.get(r.key)?.e; return e && h("li", {}, h("span", {}, e.titulo, h("span", { class: "chico suave", style: "display:block" }, TIPOS[e.tipo])), h("span", { class: r.bien ? "t-bien" : r.acerto ? "t-medio" : "t-mal" }, `${r.bien ? "Bien" : r.acerto ? "A medias" : "A repasar"}, ${r.confianza === "seguro" ? "seguro" : "con duda"}`)); })),
      h("p", { style: "margin-top:18px" }, sorpresas ? `Mañana arrancás por ${sorpresas === 1 ? "el que diste por seguro y no era" : "los que diste por seguros y no eran"}.` : "Hoy no te confiaste de más en ninguno."),
      ses && [h("h2", {}, "¿Cómo te resultó?"), h("div", { class: "tres" }, [["facil", "Fácil"], ["justa", "Justa"], ["dificil", "Difícil"]].map(([k, t]) => boton(t, () => { ses.parecio = k; pintar(true); }, "boton " + (ses.parecio === k ? "" : "sec"), { "aria-pressed": String(ses.parecio === k) })))]],
    footer: boton("Listo por hoy", () => { d().sesion = null; ir("hoy"); }) };
}

/* ---------- «Esto está mal» ---------- */
function marcar(key) {
  const m = d().marcas[key], e = catalogo.get(key).e, t = h("textarea", { "aria-label": "Qué viste", placeholder: "Qué viste (opcional)" }); t.value = m?.texto || "";
  const poner = (x) => { d().marcas[key] = { texto: t.value.trim(), version: e.version, t: Date.now(), dia: hoy(), ...x }; cerrarHoja(); pintar(true); };
  abrirHoja("¿Algo está mal en este ejercicio?", h("p", { class: "chico suave" }, "Queda marcado y deja de salir hasta que se corrija. Las marcas se ven en Progreso y viajan en tu copia."), t,
    h("div", { class: "dos" }, marcada(key) ? boton("Sacar la marca", () => poner({ quitada: true }), "boton sec") : boton("Cancelar", cerrarHoja, "boton sec"), boton("Marcar", () => poner({}))));
}

/* ---------- Manual ---------- */
const abiertas = new Map(); // qué áreas dejó abiertas o cerradas
function verManual() {
  const lista = h("div"), cuenta = h("p", { class: "suave chico", "aria-live": "polite", style: "margin-top:10px" });
  const reglas = [...Object.entries(d().manual).filter(([k]) => catalogo.has(k)).map(([key, m]) => { const { e } = catalogo.get(key); return { key, t: m.t, titulo: e.titulo, rotulo: area(e.area), texto: m.texto || e.regla, original: e.regla, nota: m.nota, fuente: e.fuente, etiquetas: e.etiquetas }; }),
    ...d().propias.filter((p) => !p.borrada).map((p) => ({ propia: p, t: p.t, rotulo: "Tuyas", texto: p.texto, titulo: "" }))].sort((a, b) => b.t - a.t);
  const chapa = (r) => h("div", { class: "chapa" }, h("div", { class: "rot2" }, h("span", {}, r.titulo || "Tuya"), boton("Editar", () => editarRegla(r), "enlace oscuro", { "data-i": "editar" })), h("p", { class: "regla" }, r.texto), r.nota && h("p", { class: "nota" }, r.nota), r.fuente && h("details", {}, h("summary", {}, "De dónde sale"), fuente(r.fuente)));
  const grupo = (rot, l, abierto) => h("details", { class: "grupo", open: abierto, on: { toggle: (ev) => { if (!busca.trim()) abiertas.set(rot, ev.target.open); } } }, h("summary", {}, h("span", {}, rot), h("span", { class: "suave" }, `${l.length}`)), h("div", { class: "lista" }, l.map(chapa)));
  const filtrar = () => {
    const q = sinTilde(busca).split(/\s+/).filter(Boolean), l = reglas.filter((r) => { const t = sinTilde([r.texto, r.titulo, r.rotulo, r.nota, r.fuente?.texto, ...(r.etiquetas || [])].filter(Boolean).join(" ")); return q.every((p) => t.includes(p)); });
    cuenta.textContent = !reglas.length ? "Cada ejercicio que hagas suma su regla acá." : q.length ? (l.length ? cuantos(l.length, "regla encontrada", "reglas encontradas") : `Ninguna regla dice «${busca.trim()}». Probá con otra palabra.`) : cuantos(reglas.length, "regla", "reglas");
    // Van por área, con la más reciente arriba. Con pocas reglas se ven todas; buscando, también.
    const por = new Map(); for (const r of l) por.set(r.rotulo, [...(por.get(r.rotulo) || []), r]);
    if (!reglas.length) return lista.replaceChildren(h("div", { class: "chapa vacia" }, h("p", { class: "regla" }, "Acá va a quedar tu primera regla.")));
    lista.replaceChildren(...[...por].map(([rot, x], i) => grupo(rot, x, q.length > 0 || (abiertas.get(rot) ?? (i === 0 || reglas.length <= 6)))));
  };
  const b = h("input", { type: "search", "aria-label": "Buscar en el manual", placeholder: "Buscar: motor, 4-20, caudal", on: { input: () => { busca = b.value; filtrar(); } } }); b.value = busca; filtrar();
  return { main: [h("h1", { style: "margin-bottom:14px" }, "Tu manual"), reglas.length > 0 && b, h("div", { class: "enlaces" }, cuenta, boton("Agregar una regla tuya", () => editarRegla({ propia: null, texto: "" }), "enlace", { "data-i": "sumar" })), lista] };
}
function editarRegla(r) {
  const t = h("textarea", { "aria-label": "La regla" }), n = h("textarea", { "aria-label": "Tu nota", placeholder: "Una nota tuya: dónde lo viste, un ejemplo" }); t.value = r.texto; n.value = r.nota || "";
  const listo = () => { cerrarHoja(); pintar(true); };
  const guardar = () => {
    const txt = t.value.trim();
    if (r.key) { const m = d().manual[r.key]; m.t = Date.now(); m.nota = n.value.trim() || undefined; m.texto = txt && txt !== r.original ? txt : undefined; }
    else if (txt) { if (r.propia) Object.assign(r.propia, { texto: txt, t: Date.now() }); else d().propias.push({ id: `p${Date.now()}`, t: Date.now(), texto: txt }); }
    listo();
  };
  abrirHoja(r.key ? "Editar la regla" : "Tu regla", t, r.key && n, r.key && r.texto !== r.original && boton("Volver al texto original", () => { t.value = r.original; }, "enlace"),
    r.propia && boton("Borrar esta regla", () => { r.propia.borrada = true; r.propia.t = Date.now(); listo(); }, "enlace borra", { "data-i": "borrar" }), h("div", { class: "dos" }, boton("Cancelar", cerrarHoja, "boton sec"), boton("Guardar", guardar)));
}

/* ---------- Progreso ---------- */
function verProgreso() {
  const est = estados(porFamilia()), orden = { firme: 0, bien: 1, repasar: 2 }, reales = d().intentos.filter((x) => !x.extra), seg = reales.filter((x) => x.confianza === "seguro");
  const marcas = Object.keys(d().marcas).filter(marcada), primero = paraRepasar(casos(), porFamilia(), hoy()), cat = [...catalogo.values()].filter((c) => c.key === c.fam), archivo = h("input", { type: "file", hidden: true, on: { change: () => archivo.files[0] && traerCopia(archivo.files[0]) } }), sinVer = [], manos = hechas(localStorage);
  return { main: [h("h1", {}, "Tu progreso"), h("p", { class: "suave", style: "margin-top:6px" }, `${cuantos(d().sesiones.length, "sesión", "sesiones")}, ${cuantos(reales.length, "ejercicio", "ejercicios")}.`),
    aviso && h("p", { class: "aviso", role: "status" }, aviso),
    primero.length > 0 && h("div", { class: "primero" }, h("h2", {}, "Lo primero para repasar"), h("ul", { class: "res" }, primero.map((c) => h("li", {}, h("span", {}, c.e.titulo, h("span", { class: "chico suave", style: "display:block" }, `${area(c.e.area)}. ${c.porque}`))))), h("p", { class: "chico suave", style: "margin-top:10px" }, "Te van a ir saliendo en las próximas sesiones.")),
    manos.length > 0 && [h("h2", {}, "Con las manos"), manos.map((m) => h("div", { class: "chapa", style: "margin-top:6px" }, h("p", { class: "regla", style: "margin-top:0" }, m.nombre), h("p", { class: "nota" }, m.texto)))],
    h("h2", {}, "Por área"), h("div", {}, [...areas].map(([id, nombre]) => {
      const l = cat.filter((c) => c.e.area === id).map((c) => est[c.key]?.nivel || "").sort((x, y) => (orden[x] ?? 3) - (orden[y] ?? 3));
      if (l.length && !l.some(Boolean)) { sinVer.push(nombre); return null; }
      return l.length > 0 && h("div", { class: "area" }, h("div", { class: "fila" }, h("span", {}, nombre), h("span", {}, `firmes: ${l.filter((x) => x === "firme").length} de ${l.length}`)), h("div", { class: "barraarea", "aria-hidden": "true" }, l.map((x) => h("i", { class: x }))));
    })),
    sinVer.length > 0 && h("p", { class: "chico suave", style: "margin:4px 0 14px" }, sinVer.length === areas.size ? "Cada área aparece acá cuando hacés su primer ejercicio." : `Todavía no empezaste: ${sinVer.join(", ")}.`),
    sinVer.length < areas.size && h("ul", { class: "leyenda" }, [["firme", "Firme"], ["bien", "Bien, falta confirmarlo"], ["repasar", "A repasar"], ["", "Sin ver"]].map(([k, t]) => h("li", {}, h("i", { class: k }), t))),
    h("div", { class: "aparte" }, h("h2", { style: "margin-top:0" }, "Cuando decís «seguro»"), h("p", {}, seg.length ? `Acertaste ${seg.filter((x) => x.bien).length} de ${seg.length}.` : "Todavía no respondiste ninguna con «seguro».")),
    reales.length > 0 && h("div", { class: "aparte" }, h("h2", { style: "margin-top:0" }, "Contar cómo venís"), h("p", { class: "chico suave", style: "margin-bottom:12px" }, "Un texto corto para mandar por WhatsApp. Lo ves antes de compartirlo."), boton("Armar un resumen", () => verResumen(marcas), "boton sec")),
    h("div", { class: "aparte" }, h("h2", { style: "margin-top:0" }, "Copia de seguridad"), h("p", { class: "chico suave", style: "margin-bottom:12px" }, d().ultimaCopia ? `La última es del ${diaDe(new Date(d().ultimaCopia)).split("-").reverse().join("/")}.` : "Tu avance vive solo en este teléfono. Guardá una copia por semana, por ejemplo en Drive.", protegido === false ? " El teléfono podría borrarlo si se queda sin espacio." : ""),
      h("div", { class: "dos" }, boton("Guardar copia", hacerCopia, "boton sec"), boton("Traer copia", () => archivo.click(), "boton sec")), archivo, puedeCompartir() && h("div", { class: "enlaces" }, boton("Compartir la copia", () => hacerCopia(true), "enlace"))),
    h("div", { class: "aparte" }, h("h2", { style: "margin-top:0" }, "Contenido"), h("ul", { class: "res" }, [...base, ...d().packs].map((p) => h("li", {}, h("span", {}, p.pack.titulo), h("span", { class: "suave" }, cuantos(p.ejercicios.filter((e) => !e.familia).length, "tema", "temas"))))),
      marcas.length > 0 && [h("p", { style: "margin-top:14px" }, `Marcaste ${cuantos(marcas.length, "ejercicio", "ejercicios")} para revisar.`), h("div", { class: "enlaces" }, boton("Ver las marcas", () => verMarcas(marcas), "enlace"))],
      boton("Sumar ejercicios", () => ir("sumar"), "boton sec", { style: "margin-top:14px" })),
    h("div", { class: "aparte" }, boton("Borrar todo mi avance", borrarTodo, "enlace borra", { "data-i": "borrar" }))] };
}
function verResumen(marcas) {
  const t = resumen({ sesiones: d().sesiones, intentos: d().intentos, marcas: marcas.map((key) => ({ key, texto: d().marcas[key].texto })), nombre: (k) => catalogo.get(k)?.e.titulo || k, area: (k) => catalogo.has(k) && area(catalogo.get(k).e.area) });
  const copiar = async (ev) => { ev.target.textContent = (await copiarTexto(t)) ? "Copiado" : "No se pudo"; };
  abrirHoja("Tu resumen", h("p", { class: "cita" }, t), h("p", { class: "chico suave", style: "margin-top:10px" }, "No lleva tus respuestas ni las notas de tu manual."),
    h("div", { class: "dos", style: "margin-top:12px" }, navigator.share ? [boton("Copiar", copiar, "boton sec"), boton("Compartir", () => navigator.share({ text: t }).catch(() => {}))] : [boton("Cerrar", cerrarHoja, "boton sec"), boton("Copiar", copiar)]));
}
function verMarcas(l) {
  const t = l.map((k) => `${k} (versión ${d().marcas[k].version}): ${catalogo.get(k).e.titulo}\n  ${d().marcas[k].texto || "sin comentario"}`).join("\n");
  abrirHoja("Marcados para revisar", h("p", { class: "cita" }, t), h("div", { class: "enlaces" }, l.map((k) => boton(`Sacar la marca de «${catalogo.get(k).e.titulo}»`, () => { Object.assign(d().marcas[k], { quitada: true, t: Date.now() }); cerrarHoja(); pintar(true); }, "enlace"))), h("div", { class: "dos" }, boton("Cerrar", cerrarHoja, "boton sec"), boton("Copiar", async (ev) => { ev.target.textContent = (await copiarTexto(t)) ? "Copiado" : "No se pudo"; })));
}
const nombreCopia = (ext) => `entrenamiento-${hoy()}.${ext}`;
const textoCompartible = () => new File([JSON.stringify(copia(d()))], nombreCopia("txt"), { type: "text/plain" });
const puedeCompartir = () => { try { return !!navigator.canShare?.({ files: [new File(["x"], "x.txt", { type: "text/plain" })] }); } catch { return false; } };
async function hacerCopia(compartir) {
  if (compartir === true) { try { await navigator.share({ files: [textoCompartible()], title: "Copia de Entrenamiento" }); } catch { return; } } else bajarArchivo(nombreCopia("json"), JSON.stringify(copia(d())));
  d().ultimaCopia = new Date().toISOString(); aviso = compartir === true ? "Copia compartida." : "La copia quedó en Descargas. Subila a Drive para tenerla fuera del teléfono."; datos.guardar(); ir("progreso"); if (vista === "progreso") pintar();
}
async function traerCopia(f) {
  try {
    const { datos: n, nuevos, sesiones, rotos } = juntar(d(), leerJSON(await f.text()));
    datos.d = { ...n, sesion: d().sesion }; armarCatalogo(); acomodarSesion(); aviso = nuevos || sesiones ? `Listo: se sumaron ${cuantos(nuevos, "ejercicio hecho", "ejercicios hechos")} y ${cuantos(sesiones, "sesión", "sesiones")}.` : "Esa copia no traía nada que no tuvieras."; if (rotos) aviso += " Unos ejercicios sumados venían dañados y quedaron afuera.";
  } catch (x) { aviso = `No se pudo traer la copia: ${x.message}.`; }
  pintar();
}
function borrarTodo() {
  abrirHoja("¿Borrar todo tu avance?", h("p", {}, "Se borran sesiones, manual, marcas y ejercicios sumados de este teléfono. Si no guardaste una copia, no se recupera."), h("div", { class: "dos", style: "margin-top:16px" }, boton("Borrar", () => { datos.d = vacio(); armarCatalogo(); aviso = "Se borró todo."; cerrarHoja(); pintar(); }, "boton sec borra"), boton("Cancelar", cerrarHoja)));
}
function activar(p) { d().packs = [...d().packs.filter((x) => x.pack.id !== p.pack.id), p]; armarCatalogo(); acomodarSesion(); }

/* ---------- Sin conexión, versión nueva y resguardo ---------- */
async function cuidar() { try { protegido = (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { protegido = null; } }
let recargar = false;
function actualizar() { recargar = true; datos.guardar(); nuevaVersion.postMessage("actualizar"); }
async function sinConexion() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (recargar) location.reload(); });
  const r = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
  const mirar = () => { if (r.waiting && navigator.serviceWorker.controller) { nuevaVersion = r.waiting; if (vista === "hoy") pintar(true); } };
  mirar(); r.addEventListener("updatefound", () => r.installing?.addEventListener("statechange", mirar));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); });
}
document.addEventListener("visibilitychange", () => { if (document.hidden) datos.guardar(); else if (vista === "hoy") { acomodarSesion(); pintar(true); } });

cuidarInstalacion("entrenamiento", "Entrenamiento", () => { if (vista === "hoy" && catalogo.size) pintar(true); });
try {
  base = await Promise.all(PACKS.map(async (p) => { const r = await fetch(p); if (!r.ok) throw Error(`no se pudo abrir ${p}`); return r.json(); }));
  armarCatalogo(); acomodarSesion(); mostrar(location.hash.slice(1)); if (d().intentos.length) cuidar().then(() => vista === "progreso" && pintar(true));
} catch (x) { app.replaceChildren(h("main", {}, h("h1", {}, "No se pudo abrir"), h("p", {}, `${x.message}. Tu avance sigue guardado. Probá cerrar y abrir la app con internet.`))); }
sinConexion().catch((x) => console.warn("sin copia para usar sin internet:", x));
