# Estado

**Al 24/12/2026.** La app está completa y probada en Chrome con pantalla de celular (360 y 288 px). Falta publicarla e instalarla en un celular de verdad.

## Qué anda
- 43 ejercicios en `packs/mecatronica-01.json`: alcanzan para dos o tres semanas. Todos se resolvieron a ciegas y se revisaron enteros con otra IA; las huellas están en `revisiones/`.
- 11 dibujos técnicos en 10 de esos ejercicios. Son datos dentro del pack, no imágenes: [docs/dibujos.md](docs/dibujos.md).
- Sesión del día, repaso de lo que sale mal, manual por área, progreso con lo primero para repasar, resumen para mandar por WhatsApp, copia para llevar y traer, y sumar ejercicios de otra IA.
- Uso sin internet, comprobado con el servidor apagado, y llegada de una versión nueva sin perder el avance.
- Crear ejercicios con otra IA: una que solo vio `docs/para-gemini-crear.md` hizo tres, otra los resolvió a ciegas y los revisó, y entraron por la pantalla «Sumar ejercicios». No se probó con Gemini.

## Qué no se probó
- Un celular real: instalarla, el teclado, compartir la copia a Drive y que el sistema no borre los datos.
- Si la dificultad y el largo son los justos. Eso lo dice el uso.

## Qué sigue
1. Publicarla, instalarla y hacer una sesión en modo avión.
2. A las dos semanas de uso, mirar el resumen (Progreso → «Armar un resumen») y, si hace falta más detalle, una copia: cuántas sesiones se hicieron, qué quedó marcado como «Esto está mal» y qué sobró o faltó. Con eso se decide lo que viene. Hasta entonces no conviene sumar más contenido propio.
3. Que Ema cree un pack solo desde el celular, con dos chats de Gemini.

## Decisiones, para no reabrirlas sin un motivo
- **Sin conexión, sin cuenta y sin servidor.** El avance vive en el teléfono y se lleva con una copia.
- **Dos controles para cada ejercicio.** Un programa mira la forma y otra IA, a ciegas, si es verdad. En una prueba con 8 errores puestos a propósito, el programa solo no vio ninguno.
- **«Firme» pide dos días.** Un tema queda firme cuando salió bien y con seguridad en dos días distintos desde el último error. Acertar una vez puede ser suerte o memoria de hace un rato.
- **La seguridad no se saltea.** En un caso de falla, acertar el diagnóstico con un paso inseguro no aprueba.
- **Quedan afuera** las secciones mínimas por circuito y los colores de fase y neutro: lo vigente está en una reglamentación paga (AEA 90364-7-770/771) que no se pudo abrir.
- **Dos avisos aceptados:** en `nivel-tanque-negativo` y `cilindro-a-tirones` la opción correcta es la más larga.
- **Los días para que vuelva un ejercicio** (1, 3, 7, 16, 35) son un punto de partida razonable, no algo medido. Se guarda cada intento, así que se pueden cambiar sin perder historia.
