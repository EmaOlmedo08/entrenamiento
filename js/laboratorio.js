// El puente con M.E.W.A. Lab, la otra app de Ema. Las dos comparten dirección web, así que se puede leer lo que hizo allá.
// Solo se lee: acá nunca se escribe nada del laboratorio. Si no hay datos o cambiaron de forma, no se muestra nada.
export const LABORATORIO = "../laboratorio/#banco";
/** Qué ejercicios se pueden ver en la mesa, y con qué práctica. */
export const EN_LA_MESA = { "seta-con-contacto-abierto": "arranque", "parada-cerrada-y-contacto-del-programa": "arranque" };
const PRACTICAS = { arranque: { nombre: "Arranque y parada", placa: "Lo armaste y le cortaste el cable. Viste que con el contacto abierto el motor sigue.", dibujo: "Le cortaste el cable en el dibujo. Viste que con el contacto abierto el motor sigue. Falta armarlo." } };
const guardado = (almacen) => { try { const x = JSON.parse(almacen.getItem("laboratorio:datos"))?.practicas; return x && typeof x === "object" ? x : {}; } catch { return {}; } };
/** Las prácticas terminadas: [{ nombre, texto, placa }]. */
export const hechas = (almacen) => Object.entries(guardado(almacen)).filter(([id, x]) => PRACTICAS[id] && x?.hecha).map(([id, x]) => ({ nombre: PRACTICAS[id].nombre, texto: PRACTICAS[id][x.hecha.placa ? "placa" : "dibujo"], placa: !!x.hecha.placa }));
/** La práctica de ese ejercicio, si todavía no la armó con la placa. */
export const paraLaMesa = (almacen, ejercicio) => { const id = EN_LA_MESA[ejercicio], x = guardado(almacen)[id]; return id && !x?.hecha?.placa ? { nombre: PRACTICAS[id].nombre } : null; };
