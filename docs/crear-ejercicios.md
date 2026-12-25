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

**Fuentes.** Lo que toca seguridad, normas o datos de fabricante lleva `delicado`, dirección y fecha en que se abrió y se cotejó. Un resumen de un buscador no es la fuente. Quedan afuera las secciones mínimas por circuito y los colores de fase y neutro: lo vigente está solo en la reglamentación paga de la AEA (90364-7-770/771). Si Ema la tiene, se suman.
