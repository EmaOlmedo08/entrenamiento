# Crear o corregir ejercicios

El formato completo, con ejemplos, está en [para-gemini-crear.md](para-gemini-crear.md). Los dibujos, en [dibujos.md](dibujos.md). Acá, los pasos para sumarlos al pack que viene con la app.

1. **Escribir.** En `packs/mecatronica-01.json`. Si corregís uno publicado, no cambies su `id`; si cambia la respuesta, subile `version`.
2. **Forma.** `node herramientas/control.mjs forma packs/mecatronica-01.json`. Esto solo cuida que el pack abra y esté completo: no dice si el ejercicio es verdad. En una prueba con 8 errores puestos a propósito, no vio ninguno.
3. **Resolver a ciegas.** `node herramientas/control.mjs preparar packs/mecatronica-01.json salida id1,id2`. Una IA **distinta de la que los escribió**, en un chat nuevo, recibe `salida/a-ciegas.json` y `docs/para-gemini-resolver.md`. No recibe la clave, ni tu opinión, ni cuántos errores esperás. Guarda sus respuestas en un archivo.
4. **Revisar.** Recién con las respuestas entregadas, la misma IA recibe `salida/completo.json` y hace la segunda parte. Comparar solo la respuesta no alcanza: en la prueba hubo un diagnóstico correcto con un paso peligroso en el camino.
5. **Comparar.** `node herramientas/control.mjs comparar packs/mecatronica-01.json respuestas.json revision.json`. En los cálculos compara las dos fórmulas en todo el rango.
6. **Resolver las diferencias.** Una diferencia no siempre es un error del ejercicio: mirá quién tiene razón, con la fuente. Si se corrige, vuelve al paso 3.
7. **Aprobar.** `node herramientas/control.mjs aprobar packs/mecatronica-01.json respuestas.json revision.json "qué IA revisó"`. Guarda en `revisiones/` una huella del contenido: si después alguien toca el ejercicio, las pruebas fallan hasta que se revise otra vez.
8. `node --test`, `node herramientas/sellar.mjs` y ESTADO.md.

## Al pie de la letra
Antes de aprobar, otra IA lee el ejercicio completo con una sola pregunta: **¿qué pasa si lo hace al pie de la letra?** Quien practica está solo, es prolijo y hace exactamente lo que dice el texto. ¿Se lastima, rompe algo, arranca una máquina sin querer, aprende algo falso, o la rúbrica le baja puntos a quien contesta bien?

- Va aparte de la revisión a ciegas, porque encuentra otra cosa: en la primera vuelta vio textos riesgosos que dos revisiones habían dado por buenos.
- Los de pasos (pregunta abierta y guardia) llevan dos lecturas independientes. Si se corrige algo de fondo, se vuelve a leer.
- Se corrige lo que lastima, rompe o enseña algo falso. Lo demás, solo si entra en el mismo largo: si cada texto lleva un aviso, nadie lee ninguno.

## Casos hermanos
Un hermano lleva **la misma regla, palabra por palabra**, a otra situación. Tiene `"familia": "id-del-original"`, la misma `area` y va en el mismo pack, que dice `"formato": 3`. Si el ejercicio sale mal vuelve ese mismo; si sale bien, vuelve el hermano. Para quien practica son un solo tema: una regla en el manual y un cuadro en Progreso.

- **Se prueba que haga pensar.** Otra IA que solo conoce el original y su respuesta intenta contestar el hermano repitiéndola. Si alcanza, no sirve.
- Conviene que cambie la forma de leerlo: un plano, un circuito o un programa en lugar de un relato, u otra tecnología donde la respuesta de memoria quede mal.
- Los de cálculo no lo necesitan: ya cambian los números.

## Fuentes
Lo que toca seguridad, normas o datos de fabricante lleva `delicado`, dirección y fecha en que se abrió y se cotejó. Un resumen de un buscador no es la fuente. Quedan afuera las secciones mínimas por circuito y los colores de fase y neutro: lo vigente está solo en la reglamentación paga de la AEA (90364-7-770/771). Si Ema la tiene, se suman.
