// Pantallas de un ejercicio: responder, decidir, comparar y ver el resultado.
import { calcular, leerCuenta } from "./formula.js";
import { paraLaMesa, LABORATORIO } from "./laboratorio.js";
import { PARTES, TIPOS } from "./pack.js";
import { suma, sortear, valorExacto, numeroBien, decisionCorrecta, textoDecision, evaluarAbierta, evaluarGuardia, accionDe, gastado, puede, repetible, estados, diasEntre } from "./practica.js";
import { figuras } from "./figura.js";
import * as V from "./escalera.js";
import { dibujarPrograma } from "./viva.js";
import { h, boton, num, corto, cuantos, mezclar, abrirHoja, cerrarHoja } from "./base.js";

/** Arranca un ejercicio. Todo lo que devuelve se puede guardar como JSON, así se retoma donde quedó. */
export function abrir(item, e, antes) {
  return { key: item.key, version: e.version, repaso: item.repaso, fase: "responder", t0: Date.now(), pista: false, cuenta: "", texto: "", hechas: [], salteos: [], rub: [], elegido: null, decision: null,
    vars: e.tipo === "calculo" ? sortear(e, antes) : null,
    ...(e.tipo === "escalera" && { reto: V.sortearReto(e, antes), marcadas: [], paso: 0, libre: null }),
    orden: mezclar((e.opciones || e.diagnosticos || []).length) };
}

export function rellenar(texto, vars, e) {
  const R = () => valorExacto(e, vars);
  return String(texto).split(PARTES).map((p, i, l) => {
    if (p.startsWith("{=")) return h("b", {}, corto(calcular(p.slice(2, -1), { ...vars, R: R() })));
    const k = /^\{(\w+)\}$/.exec(p)?.[1];
    if (k === "R") return h("b", {}, corto(R()));
    if (k && Object.hasOwn(vars, k)) return h("b", {}, num(vars[k]));
    return i && PARTES.test(l[i - 1]) && /^ (?=[\p{L}%Ω°])/u.test(p) && /^ \S{1,6}(?=[\s.,;:)?]|$)/u.test(p) ? "\u00a0" + p.slice(1) : p;
  });
}

/** ctx: { c, e, area(id), marcada, pintar(mismoLugar), guardar(), resolver(resultado), marcar(), repetir(), siguiente(), ultimo, teniaRegla, intentos, dia } */
export function verEjercicio(ctx) {
  const { c, e } = ctx;
  if (c.fase === "resultado") return verResultado(ctx);
  return { escalera: c.fase === "comprobar" ? verComprobar : verEscalera, opcion: verOpcion, calculo: c.fase === "decidir" ? verDecidir : verCalculo, abierta: c.fase === "comparar" ? verComparar : verAbierta, guardia: c.fase === "diagnosticar" ? verDiagnosticar : verGuardia }[e.tipo](ctx);
}

const encabezado = ({ c, e, area }) => [h("div", { class: "tipo" }, h("span", {}, `${TIPOS[e.tipo]}, ${c.repaso ? "repaso" : "nuevo"}`), h("span", {}, area(e.area)))];
/** Separa el caso de lo que se pregunta: la oración con el último «¿» o, si no hay, la última. */
export function partir(t) { const o = t.trim().split(/(?<=[.?!:])\s+(?=[\p{Lu}¿«])/u), i = o.findLastIndex((x) => x.includes("¿")), n = i < 0 ? o.length - 1 : i; return [o.slice(0, n).join(" "), o.slice(n).join(" ")]; }
const enunciado = ({ c, e }) => { const [caso, pide] = e.tipo === "escalera" ? [e.enunciado, ""] : partir(e.enunciado), x = (t) => (c.vars ? rellenar(t, c.vars, e) : t); return [caso && h("p", { class: "enunciado" }, x(caso)), figuras(e, "enunciado", c.vars), pide && h("p", { class: "pregunta" }, x(pide))]; };
// Una medición con número se lee como en el instrumento; lo demás, como nota.
const lectura = (t) => { const m = /^(\d[\d,.]*) ?(V|A|mA|Ω|bar|°C)\b\.?\s*(.*)$/u.exec(t); return m ? [h("span", { class: "lcd" }, m[1], h("small", {}, m[2])), m[3] && h("span", { class: "tras" }, m[3])] : t; };
const enlaceMal = (ctx) => boton(ctx.marcada ? "Marcado para revisar" : "Esto está mal", ctx.marcar, "enlace");
function ayudas(ctx, noSale) {
  const { c, e } = ctx;
  return [c.pista && h("p", { class: "pista aparece" }, c.vars ? rellenar(e.pista, c.vars, e) : e.pista),
    h("div", { class: "enlaces" },
      !c.pista && e.pista && boton("Ver una pista", () => { c.pista = true; ctx.pintar(true); }, "enlace", { "data-i": "pista" }),
      noSale && boton("No me sale", noSale, "enlace"), enlaceMal(ctx))];
}
/* Contestar y decir qué tan seguro estás es un solo toque. */
function confianza(ctx, listo, antes, alResponder) {
  const b = (t, v) => boton(t, () => { ctx.c.confianza = v; alResponder(); }, "boton", { disabled: !listo });
  return h("div", { class: "confianza" }, h("p", { "aria-live": "polite" }, listo ? "¿Cómo lo respondés?" : antes), h("div", { class: "dos" }, b("Dudo", "dudo"), b("Seguro", "seguro")),
    ctx.intentos.length < 3 && h("p", { class: "queson" }, "Contestá con sinceridad: lo que acertás con duda vuelve antes, y lo que fallás seguro vuelve primero."));
}
const grupo = (ctx, orden, texto, campo) => h("div", { class: "opciones", role: "radiogroup", "aria-label": "Opciones" }, orden.map((i) =>
  h("button", { type: "button", class: "op", role: "radio", "aria-checked": String(ctx.c[campo] === i), on: { click: () => { ctx.c[campo] = i; ctx.pintar(true); } } }, h("span", { class: "marca" }), h("span", {}, texto(i)))));

function verOpcion(ctx) {
  const { c, e } = ctx;
  return { main: [encabezado(ctx), enunciado(ctx), grupo(ctx, c.orden, (i) => e.opciones[i].texto, "elegido"), ayudas(ctx)],
    footer: confianza(ctx, c.elegido !== null, "Elegí una opción", () => ctx.resolver({ bien: e.opciones[c.elegido].correcta })) };
}

/* Cálculo: el teclado propio deja escribir la cuenta entera. */
function verCalculo(ctx) {
  const { c, e } = ctx;
  const campo = h("input", { type: "text", inputmode: "none", autocomplete: "off", spellcheck: "false", "aria-label": `Tu cuenta o tu resultado, en ${e.unidad}`, placeholder: "Tu cuenta" });
  campo.value = c.cuenta;
  const sal = h("output", { "aria-live": "polite" }), pie = h("div");
  const listo = () => { c.valor = leerCuenta(c.cuenta); if (e.decision) { c.fase = "decidir"; ctx.pintar(); } else ctx.resolver({ bien: numeroBien(e, c.vars, c.valor) }); };
  const poner = () => {
    c.cuenta = campo.value; const v = leerCuenta(c.cuenta), aviso = c.cuenta ? "La cuenta está incompleta" : `Vale con ${num(e.tolerancia_pct)} % de diferencia`;
    sal.replaceChildren(v === null ? "" : corto(v), h("small", {}, e.unidad));
    pie.replaceChildren(e.decision ? boton(v === null ? aviso : "Decidir con ese número", listo, "boton", { disabled: v === null }) : confianza(ctx, v !== null, aviso, listo));
    ctx.guardar();
  };
  campo.addEventListener("input", () => { const p = campo.selectionStart; campo.value = campo.value.replace(/\./g, ",").replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−"); campo.setSelectionRange(p, p); poner(); });
  const tecla = (t) => {
    let a = campo.selectionStart ?? campo.value.length, b = campo.selectionEnd ?? a;
    if (document.activeElement !== campo) a = b = campo.value.length;
    if (t === "C") campo.value = "", a = 0;
    else if (t === "borrar") { if (a === b && a > 0) a--; campo.value = campo.value.slice(0, a) + campo.value.slice(b); }
    else { const x = t === "√" ? "√(" : t; campo.value = campo.value.slice(0, a) + x + campo.value.slice(b); a += x.length; }
    campo.focus({ preventScroll: true }); campo.setSelectionRange(a, a); if (a === campo.value.length) campo.scrollLeft = 9999; poner();
  };
  const T = ["7", "8", "9", "÷", "borrar", "4", "5", "6", "×", "(", "1", "2", "3", "−", ")", "0", ",", "√", "+", "C"];
  const teclas = h("div", { class: "teclas" }, T.map((t) => h("button", { type: "button", class: /[\d,]/.test(t) ? "" : "f", "aria-label": { borrar: "Borrar", C: "Borrar todo", "÷": "Dividido", "×": "Por", "−": "Menos", "+": "Más", "√": "Raíz cuadrada", ",": "Coma" }[t],
    on: { pointerdown: (ev) => ev.preventDefault(), click: () => tecla(t) } }, t === "borrar" ? "←" : t)));
  poner();
  return { main: [encabezado(ctx), enunciado(ctx), ayudas(ctx, () => { c.valor = null; c.confianza = "dudo"; ctx.resolver({ bien: false }); })], footer: [h("div", { class: "visor" }, campo, sal), c.teclado || c.cuenta ? [teclas, pie] : boton("Hacer la cuenta", () => { c.teclado = true; ctx.pintar(true); }, "boton sec", { style: "margin-top:10px" })] };
}
const listaDecision = (e) => e.decision.valores || e.decision.opciones;
function verDecidir(ctx) {
  const { c, e } = ctx;
  return { main: [encabezado(ctx), enunciado(ctx), h("div", { class: "cuanto" }, h("div", {}, h("span", { class: "suave" }, "Tu cuenta dio"), h("b", {}, `${corto(c.valor)} ${e.unidad}`))),
      h("h2", {}, e.decision.pregunta), grupo(ctx, [...listaDecision(e).keys()], (i) => textoDecision(e, i), "decision"),
      h("div", { class: "enlaces" }, boton("Volver a la cuenta", () => { c.fase = "responder"; ctx.pintar(); }, "enlace"), enlaceMal(ctx))],
    footer: confianza(ctx, c.decision !== null, "Elegí una opción", () => ctx.resolver({ bien: numeroBien(e, c.vars, c.valor) && c.decision === decisionCorrecta(e, c.vars) })) };
}

function verAbierta(ctx) {
  const { c, e } = ctx, pie = h("div"), listo = () => c.texto.trim().length >= 20;
  const comparar = () => { c.fase = "comparar"; ctx.pintar(); };
  const poner = () => pie.replaceChildren(confianza(ctx, listo(), "Escribí tu respuesta antes de comparar", comparar));
  const ta = h("textarea", { "aria-label": "Tu respuesta", placeholder: "Como se lo explicarías a un compañero. También podés dictarlo con el micrófono del teclado.", on: { input: () => { const a = listo(); c.texto = ta.value; if (a !== listo()) poner(); ctx.guardar(); } } });
  ta.value = c.texto; poner();
  return { main: [encabezado(ctx), enunciado(ctx), h("div", { style: "height:8px" }), ta, ayudas(ctx, () => { c.confianza = "dudo"; c.vacia = true; comparar(); })], footer: pie };
}
function verComparar(ctx) {
  const { c, e } = ctx, r = evaluarAbierta(e, c.rub);
  return { main: [encabezado(ctx), h("h1", {}, "Compará con la rúbrica"), h("h2", {}, "Lo que escribiste"), h("p", { class: "cita" }, c.texto.trim() || "No escribiste nada esta vez."),
      h("h2", {}, "Marcá lo que tu respuesta cubre"), h("p", { class: "chico suave", style: "margin:-6px 0 10px" }, `Se aprueba con ${e.aprueba} de ${r.total}${e.rubrica.some((x) => x.obligatorio) ? " y con todo lo que dice «no puede faltar»" : ""}.`),
      h("div", { class: "opciones" }, e.rubrica.map((x, i) => h("button", { type: "button", class: "op cuadro", role: "checkbox", "aria-checked": String(c.rub.includes(i)), on: { click: () => { c.rub = c.rub.includes(i) ? c.rub.filter((y) => y !== i) : [...c.rub, i]; ctx.pintar(true); } } },
        h("span", { class: "marca" }), h("span", {}, x.criterio, x.obligatorio && h("span", { class: "falta" }, "No puede faltar")), h("span", { class: "pts", "aria-label": cuantos(x.puntos, "punto", "puntos") }, `${x.puntos}`)))),
      h("details", { open: c.modelo, on: { toggle: (ev) => { c.modelo = ev.target.open; } } }, h("summary", {}, "Leer una respuesta modelo"), h("p", { class: "cita" }, e.modelo))],
    footer: boton(`Cerrar con ${r.puntos} de ${r.total}`, () => ctx.resolver({ bien: r.bien, puntos: r.puntos })) };
}

/* Escalera viva: predecir, comprobar tocando y seguir probando. */
const nombreDe = (e, d) => { const x = [...e.entradas, ...e.salidas].find((y) => y.dir === d); return `${x.nombre} (${d})`; };
const enUno = (e, l) => { const x = l.filter((b) => b !== "ninguna"); return x.length ? x.map((b) => nombreDe(e, b)).join(" y ") : "Ninguna"; };
function verEscalera(ctx) {
  const { c, e } = ctx, marcar = (b) => { c.marcadas = b === "ninguna" ? (c.marcadas.includes(b) ? [] : [b]) : c.marcadas.includes(b) ? c.marcadas.filter((x) => x !== b) : [...c.marcadas.filter((x) => x !== "ninguna"), b]; ctx.pintar(true); };
  return { main: [encabezado(ctx), enunciado(ctx), dibujarPrograma(e, V.reposo(e).vista), h("p", { class: "chico suave" }, "Así está sin tocar nada. Abajo de cada contacto, lo que vale su dirección."),
      h("h2", {}, "Qué pasa"), h("ol", { class: "situacion" }, e.retos[c.reto].pasos.map((p) => h("li", {}, p.que))), h("h2", {}, "Al final, ¿qué salidas quedan en 1 en los bornes?"),
      h("div", { class: "opciones", role: "group", "aria-label": "Qué queda en 1", "data-elegir": true }, [...V.bobinas(e), "ninguna"].map((b) => h("button", { type: "button", class: "op cuadro", role: "checkbox", "aria-checked": String(c.marcadas.includes(b)), on: { click: () => marcar(b) } }, h("span", { class: "marca" }), h("span", {}, b === "ninguna" ? "Ninguna" : nombreDe(e, b))))), ayudas(ctx)],
    footer: confianza(ctx, c.marcadas.length > 0, "Marcá las que quedan en 1", () => { c.fase = "comprobar"; ctx.pintar(); }) };
}
function verComprobar(ctx) {
  const { c, e } = ctx, pasos = e.retos[c.reto].pasos, falta = pasos[c.paso], avanzar = () => { c.paso++; ctx.pintar(true); };
  return { main: [encabezado(ctx), h("h1", {}, "Comprobalo"), h("p", { class: "suave", style: "margin-top:4px", "aria-live": "polite" }, falta ? "Tocá en el programa lo que está marcado." : "Así queda el programa."),
      dibujarPrograma(e, V.recorrer(e, c.reto)[c.paso].vista, falta && { tocar: avanzar, marcadas: V.toca(falta) }),
      h("ol", { class: "situacion" }, pasos.map((p, i) => h("li", { class: i < c.paso ? "ya" : i === c.paso ? "ahora" : "" }, p.que))), h("p", { style: "margin-top:12px" }, h("span", { class: "suave" }, "Dijiste que quedaba en 1: "), h("b", {}, enUno(e, c.marcadas)))],
    footer: falta ? boton(`Paso ${c.paso + 1}: ${falta.que}`, avanzar, "boton sec") : boton("Ver cómo te fue", () => ctx.resolver({ bien: V.acierta(e, c.reto, c.marcadas) })) };
}
function probarLibre(ctx) {
  const { c, e } = ctx; c.libre ||= V.recorrer(e, c.reto).at(-1).m;
  return [h("h2", {}, "Seguí probando"), h("p", { class: "chico suave" }, "Tocá cualquier entrada para cambiarla, y otra vez para soltarla. El programa responde al instante."),
    dibujarPrograma(e, V.asentar(e, c.libre).vista, { tocar: (d) => { c.libre = V.asentar(e, { ...c.libre, [d]: !c.libre[d] }).m; ctx.pintar(true); } }),
    h("div", { class: "dos", style: "margin-top:12px" }, boton("Volver al reposo", () => { c.libre = V.reposo(e).m; ctx.pintar(true); }, "boton sec"), boton("Otra situación", ctx.repetir, "boton sec"))];
}

/* Modo Guardia */
const unicas = (l) => [...new Set(l)];
const tira = (ctx, ids, escala) => h("div", { class: "tira", "aria-hidden": "true" }, ids.map((id) => { const a = accionDe(ctx.e, id); return h("i", { class: a.peligro ? "pel" : ctx.c.fase === "resultado" && !ctx.e.camino_experto.includes(id) ? "extra" : "", style: `width:${(a.min / escala) * 100}%` }); }));
function reloj(ctx) {
  const { c, e } = ctx, quedan = e.presupuesto_min - gastado(e, c.hechas);
  return [h("div", { class: "reloj" + (quedan <= 10 ? " poco" : "") }, h("span", { "aria-live": "polite" }, quedan ? "Quedan " : "", h("b", {}, quedan ? `${quedan} min` : "Sin tiempo")), h("span", {}, `de ${e.presupuesto_min}`)), tira(ctx, c.hechas, e.presupuesto_min),
    c.hechas.length > 0 && c.fase !== "resultado" && boton(`Ver lo que averiguaste (${c.hechas.length})`, () => abrirHoja("Lo que averiguaste", bitacora(ctx), boton("Cerrar", cerrarHoja, "boton sec", { style: "margin-top:16px" })), "enlace averiguado")];
}
const bitacora = ({ c, e }) => h("ol", { class: "bitacora" }, c.hechas.map((id) => h("li", {}, h("span", {}, accionDe(e, id).texto), h("strong", {}, lectura(accionDe(e, id).resultado)))));
function verGuardia(ctx) {
  const { c, e } = ctx;
  const hacer = (a) => {
    const p = puede(e, c.hechas, a.id);
    if (p.ok) { c.hechas.push(a.id); c.freno = null; } else if (p.motivo === "falta") { c.salteos.push({ id: a.id, seguridad: !!p.falta.seguridad }); c.freno = { id: a.id, porque: p.falta.porque, seguridad: !!p.falta.seguridad }; }
    ctx.pintar(true);
  };
  const algo = e.acciones.some((a) => (!c.hechas.includes(a.id) || repetible(e, c.hechas, a)) && puede(e, c.hechas, a.id).motivo !== "tiempo");
  return { header: reloj(ctx),
    main: [encabezado(ctx), enunciado(ctx), ayudas(ctx), h("h2", { style: "margin-top:12px" }, "¿Qué hacés?"),
      h("div", { class: "opciones", style: "margin-top:0" }, e.acciones.map((a) => {
        const otra = c.hechas.includes(a.id) && repetible(e, c.hechas, a), ya = c.hechas.includes(a.id) && !otra, p = puede(e, c.hechas, a.id);
        if (a.id === "reponer" && !c.hechas.includes("reponer") && !repetible(e, c.hechas, a)) return null; // solo aparece cuando cortaste
        const sinTiempo = !ya && p.motivo === "tiempo", freno = c.freno?.id === a.id && c.freno;
        const dentro = [h("span", { class: "l1" }, h("span", { class: "t" }, a.texto), h("span", { class: "min" }, `${a.min} min`)),
          sinTiempo && h("span", { class: "h chico" }, "No entra en el tiempo que queda"),
          freno && h("span", { class: freno.seguridad ? "peligro aparece" : "lectura aparece", role: "status" }, freno.seguridad && h("b", {}, "Pará: así no"), freno.porque),
          ya && h("span", { class: "lectura" + (a.peligro ? " pel" : "") + (c.hechas.at(-1) === a.id ? " aparece" : "") }, lectura(a.resultado)),
          ya && a.peligro && h("span", { class: "peligro" }, h("b", {}, "Paso peligroso"), a.peligro)];
        return ya ? h("div", { class: "acc hecha" }, dentro) : h("button", { type: "button", class: "acc" + (sinTiempo ? " no" : ""), disabled: sinTiempo, on: { click: () => hacer(a) } }, dentro);
      }))],
    footer: boton(!c.hechas.length ? "Primero medí o mirá algo" : algo ? "Ya sé qué es" : "Sin tiempo: diagnosticar", () => { c.fase = "diagnosticar"; ctx.pintar(); }, "boton", { disabled: !c.hechas.length }) };
}
function verDiagnosticar(ctx) {
  const { c, e } = ctx;
  return { header: reloj(ctx),
    main: [h("h1", {}, "¿Cuál es la falla?"), h("p", { class: "suave", style: "margin:6px 0 14px" }, "Elegí la que explica todo lo que mediste."), grupo(ctx, c.orden, (i) => e.diagnosticos[i].texto, "elegido"),
      h("div", { class: "enlaces" }, boton("Volver a medir", () => { c.fase = "responder"; ctx.pintar(); }, "enlace")), h("h2", {}, "Lo que averiguaste"), bitacora(ctx)],
    footer: confianza(ctx, c.elegido !== null, "Elegí un diagnóstico", () => { const r = evaluarGuardia(e, c); ctx.resolver({ bien: r.bien, acerto: r.acerto }); }) };
}

/* ---------- Resultado ---------- */
function veredicto(ctx) {
  const { c, e } = ctx, seg = c.confianza === "seguro", t = e.tipo;
  const est = ctx.estado(), faltan = est ? diasEntre(ctx.dia, est.vence) : 1;
  const cuando = c.bien ? `Vuelve en ${cuantos(faltan, "día", "días")}` : seg ? "Vuelve mañana, primero en la lista" : "Vuelve mañana";
  let clase = c.bien ? "bien" : "mal", tit, txt;
  if (t === "guardia" && !c.bien) {
    const r = evaluarGuardia(e, c);
    if (r.acerto) {
      clase = "medio";
      if (r.peligros.length) [tit, txt] = ["Diste con la falla, pero así no", "El diagnóstico es correcto. El camino tuvo un paso que en planta puede lastimar a alguien."];
      else if (r.inseguro.length) [tit, txt] = ["Diste con la falla, pero así no", "Quisiste tocar sin haber cortado y comprobado. Acá la app te frenó; en planta no hay quien te frene."];
      else [tit, txt] = ["Es esa, pero falta probarlo", "Con lo que mediste todavía podía ser otra cosa. Un diagnóstico vale cuando las mediciones descartan el resto."];
    } else [tit, txt] = ["La falla era otra", seg ? "Estabas seguro, y eso es lo que más vale encontrar: mejor acá que frente a la máquina." : "La duda estaba bien puesta: algo no cerraba."];
  } else if (c.bien) {
    tit = { opcion: "Correcto", calculo: "Correcto", abierta: "Bien resuelta", guardia: "Diste con la falla", escalera: "Correcto" }[t];
    txt = seg ? "Estabas seguro y tenías con qué." : "Dudaste y estaba bien. Mirá abajo qué lo confirma, para la próxima ir más firme.";
  } else {
    const nOk = t === "calculo" && numeroBien(e, c.vars, c.valor);
    tit = { escalera: "Queda distinto", opcion: "No era esa", calculo: c.valor === null ? "Se hace así" : nOk ? "El número está bien, la decisión no" : "No da eso", abierta: c.vacia ? "Esta queda para repasar" : "Le faltó una parte" }[t];
    if (t === "abierta" && evaluarAbierta(e, c.rub).faltan.length && c.texto) txt = "Faltó algo de seguridad que no se negocia: sin eso no se aprueba, por más puntos que sume el resto.";
    else txt = seg ? "Estabas seguro, y eso es lo que más vale encontrar: mejor acá que frente a la máquina. Por eso vuelve antes que el resto." : c.valor === null || c.vacia ? "Pedir ver cómo se hace también es practicar." : "La duda estaba bien puesta: algo no cerraba.";
  }
  return h("div", { class: `veredicto ${clase}`, "aria-live": "polite" }, h("h1", {}, tit), h("p", {}, txt), !c.extra && h("span", { class: "vuelve" }, cuando));
}
export const fuente = (f) => h("p", { class: "fuente" }, f.texto, f.url && [" ", h("a", { href: f.url, target: "_blank", rel: "noopener noreferrer" }, "Ver la fuente")]);
function opcionesExplicadas(lista, el) {
  const uno = (o, et, cls) => h("div", {}, h("span", { class: "e " + cls }, et), h("p", { class: "q" }, o.texto), h("p", {}, o.porque));
  const ok = lista.findIndex((o) => o.correcta), resto = lista.filter((_, i) => i !== ok && i !== el);
  return [h("div", { class: "pq" }, el !== ok && uno(lista[el], "Elegiste", "t-mal"), uno(lista[ok], el === ok ? "Elegiste, y es correcta" : "Era", "t-bien")),
    h("details", {}, h("summary", {}, "Por qué no eran las otras"), h("div", { class: "pq" }, resto.map((o) => uno(o, "Descartada", "suave"))))];
}
function verResultado(ctx) {
  const { c, e } = ctx, cuerpo = [], fila = (a, b, cls = "") => h("div", {}, h("span", { class: "suave" }, a), h("b", { class: cls }, b));
  if (e.tipo === "opcion") cuerpo.push(h("h2", {}, "Por qué"), opcionesExplicadas(e.opciones, c.elegido));
  if (e.tipo === "escalera") cuerpo.push(h("div", { class: "cuanto" }, fila("Dijiste", enUno(e, c.marcadas), c.bien ? "t-bien" : "t-mal"), !c.bien && fila("Queda en 1", enUno(e, V.quedan(e, c.reto)))), h("h2", {}, "Por qué"), h("ol", { class: "situacion" }, e.retos[c.reto].pasos.map((p) => h("li", {}, p.que))), h("p", { style: "margin-top:10px" }, e.retos[c.reto].porque), probarLibre(ctx));
  if (e.tipo === "calculo") {
    const x = valorExacto(e, c.vars), m = Math.abs(x) * e.tolerancia_pct / 100, ok = e.decision ? decisionCorrecta(e, c.vars) : null;
    cuerpo.push(h("div", { class: "cuanto" }, c.valor !== null && fila("Tu resultado", `${corto(c.valor)} ${e.unidad}`, numeroBien(e, c.vars, c.valor) ? "t-bien" : "t-mal"), fila("Da", `${corto(x)} ${e.unidad}`), fila("Se acepta", `de ${corto(x - m)} a ${corto(x + m)}`),
        e.decision && c.decision !== null && fila("Elegiste", textoDecision(e, c.decision), c.decision === ok ? "t-bien" : "t-mal"), e.decision && c.decision !== ok && fila("Era", textoDecision(e, ok))),
      h("h2", {}, "Cómo sale"), h("ol", { class: "resol" }, e.resolucion.map((p) => h("li", {}, h("span", { class: "enunciado", style: "font-size:inherit" }, rellenar(p, c.vars, e))))),
      e.decision && [h("h2", {}, e.decision.pregunta), h("p", {}, e.decision.porque)],
      h("details", {}, h("summary", {}, "Ver el enunciado con tus números"), h("p", { class: "cita" }, rellenar(e.enunciado, c.vars, e))),
      boton("Repetir con otros números", ctx.repetir, "boton sec", { style: "margin-top:12px" }));
  }
  if (e.tipo === "abierta") {
    const r = evaluarAbierta(e, c.rub), parte = (t, cls, l) => l.length > 0 && h("div", {}, h("span", { class: "e " + cls }, t), h("ul", { class: "pq", style: "gap:8px" }, l.map((x) => h("li", {}, x.criterio))));
    cuerpo.push(h("div", { class: "cuanto" }, fila("Tu cuenta con la rúbrica", `${r.puntos} de ${r.total}`), fila("Se aprueba con", `${e.aprueba}`)),
      h("h2", {}, "Por qué"), h("div", { class: "pq" }, parte("Te faltó y es obligatorio", "t-mal", r.faltan.map((i) => e.rubrica[i])), parte("Te faltó", "t-medio", e.rubrica.filter((x, i) => !c.rub.includes(i) && !x.obligatorio)), parte("Lo cubriste", "t-bien", e.rubrica.filter((_, i) => c.rub.includes(i)))),
      h("details", {}, h("summary", {}, "Leer una respuesta modelo"), h("p", { class: "cita" }, e.modelo)));
  }
  if (e.tipo === "guardia") {
    const exp = e.camino_experto, r = evaluarGuardia(e, c), extra = unicas(c.hechas).filter((id) => !exp.includes(id)), prueba = e.prueba.reduce((a, g) => (g.filter((id) => !c.hechas.includes(id)).length < a.filter((id) => !c.hechas.includes(id)).length ? g : a));
    cuerpo.push(r.peligros.map((id) => h("div", { class: "peligro", style: "margin-top:16px" }, h("b", {}, accionDe(e, id).texto), accionDe(e, id).peligro)),
      unicas(r.inseguro.map((x) => x.id)).map((id) => h("div", { class: "peligro", style: "margin-top:16px" }, h("b", {}, `Quisiste: ${accionDe(e, id).texto}`), accionDe(e, id).necesita.find((n) => n.seguridad).porque)),
      !r.probado && h("div", { class: "pista", style: "margin-top:16px" }, "Lo que lo prueba: ", prueba.map((id) => accionDe(e, id).texto).join("; "), "."),
      h("h2", {}, "Por qué"), opcionesExplicadas(e.diagnosticos, c.elegido), h("h2", {}, "Tu camino y el del experto"),
      h("div", { class: "compara" }, [["Vos", c.hechas], ["Experto", exp]].map(([t, ids]) => h("div", {}, h("div", { class: "fila" }, h("span", {}, t), h("span", {}, `${cuantos(ids.length, "paso", "pasos")}, ${gastado(e, ids)} min`)), tira(ctx, ids, e.presupuesto_min)))),
      h("ol", { class: "experto" }, exp.map((id, i) => { const a = accionDe(e, id), ya = c.hechas.includes(id); return h("li", {}, h("span", { class: "n" }, `${i + 1}`), h("span", {}, a.texto), h("span", { class: "h " + (ya ? "t-bien" : "t-medio") }, ya ? "Lo hiciste" : "Te faltó"), h("span", { class: "r" }, a.resultado)); })),
      extra.length > 0 && [h("h2", {}, `Fuera de ese camino: ${suma(extra.map((id) => accionDe(e, id).min))} min`), h("ul", { class: "bitacora" }, extra.map((id) => h("li", {}, h("strong", {}, accionDe(e, id).texto), h("span", {}, `${accionDe(e, id).min} min. ${accionDe(e, id).resultado}`))))]);
  }
  return { main: [veredicto(ctx), figuras(e, "explicacion", c.vars), cuerpo, h("h2", {}, ctx.teniaRegla ? "La regla, que ya está en tu manual" : "Se suma a tu manual"), h("div", { class: "chapa" }, h("div", { class: "rot2" }, h("span", {}, ctx.area(e.area))), h("p", { class: "regla" }, e.regla), fuente(e.fuente)), mesa(e), h("div", { class: "enlaces" }, enlaceMal(ctx))],
    footer: boton(ctx.ultimo ? "Terminar la sesión" : "Siguiente", ctx.siguiente) };
}
/** Si el ejercicio se puede ver en la mesa, lo ofrece. No corta la sesión: abre el laboratorio aparte. */
function mesa(e) {
  const p = paraLaMesa(localStorage, e.id); if (!p) return null;
  return h("div", { class: "aviso mesa" }, h("p", {}, h("b", {}, "Esto lo podés ver en tu mesa."), " Armalo con un LED, cortá el cable y fijate si para. Si no tenés la placa, en el dibujo."), h("a", { class: "enlace", href: LABORATORIO, target: "_blank", rel: "noopener" }, `Abrir «${p.nombre}» en el laboratorio`));
}
