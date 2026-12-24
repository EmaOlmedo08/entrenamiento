// Intérprete de fórmulas propio, sin eval: recorre el texto y solo conoce estas operaciones.
// Un pack es solo datos; nada de lo que traiga se ejecuta como código.
const FUN = {
  sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, atan: Math.atan,
  ln: Math.log, log10: Math.log10, exp: Math.exp, min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor,
};
export const FUNCIONES = Object.keys(FUN);

export function calcular(formula, vars = {}) {
  if (typeof formula !== "string" || formula.length > 400) throw Error("fórmula inválida o demasiado larga");
  const t = formula.match(/\d+\.?\d*(?:[eE][+-]?\d+)?|[A-Za-z_]\w*|[-+*/^(),]|\S/g) || [];
  let i = 0, hondo = 0;
  const come = (x) => { if (t[i] !== x) throw Error(`esperaba ${x} y vino ${t[i] ?? "el final"}`); i++; };
  const suma = () => { let v = prod(); while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? v + prod() : v - prod(); return v; };
  const prod = () => { let v = signo(); while (t[i] === "*" || t[i] === "/") v = t[i++] === "*" ? v * signo() : v / signo(); return v; };
  const signo = () => (t[i] === "-" ? (i++, -signo()) : pot());
  const pot = () => { const b = atomo(); return t[i] === "^" ? (i++, b ** signo()) : b; };
  const atomo = () => {
    if (++hondo > 300) throw Error("fórmula demasiado compleja");
    const x = t[i++];
    if (x === "(") { const v = suma(); come(")"); return v; }
    if (/^\d/.test(x ?? "")) return Number(x);
    if (t[i] === "(" && Object.hasOwn(FUN, x)) {
      i++; const a = [suma()];
      while (t[i] === ",") { i++; a.push(suma()); }
      come(")"); return FUN[x](...a);
    }
    if (Object.hasOwn(vars, x)) return vars[x];
    if (x === "pi") return Math.PI;
    throw Error(`no permitido: ${x ?? "fórmula incompleta"}`);
  };
  const v = suma();
  if (i < t.length) throw Error(`sobra: ${t.slice(i).join(" ")}`);
  return v;
}

/** Lo que la persona escribe con el teclado de la app: números y las cuatro operaciones. */
export function leerCuenta(texto) {
  const s = String(texto).replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!s.trim() || !/^[\d.+\-*/()√ ]+$/.test(s) || /\d*\.\d*\.|\d\s+\d/.test(s)) return null;
  try { const v = calcular(s.replace(/√/g, "sqrt")); return Number.isFinite(v) ? v : null; } catch { return null; }
}

/** Todos los valores que puede tomar una variable: una lista, o un rango con paso. */
export function valoresDe(d) {
  if (Array.isArray(d.valores)) return d.valores;
  const n = Math.round((d.max - d.min) / d.paso);
  return Array.from({ length: n + 1 }, (_, i) => Number((d.min + i * d.paso).toPrecision(8)));
}
