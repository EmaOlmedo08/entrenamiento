# Estado

**Al 28/12/2026.** La app está completa y probada en Chrome con pantalla de celular (288, 360 y 412 px). Está publicada en https://emaolmedo08.github.io/entrenamiento/ y ahí se comprobó, también sin internet. Falta instalarla en un celular de verdad.

## Qué anda
- 72 ejercicios sobre 45 temas en `packs/mecatronica-01.json`: 45 originales y 27 casos hermanos, que llevan la misma regla a otra situación. Todos los resolvió a ciegas una IA y los leyó otra preguntándose qué pasa si se hacen al pie de la letra; las huellas están en `revisiones/`.
- Repaso por tema: lo que salió mal vuelve igual y lo que salió bien vuelve como caso hermano. En una simulación con práctica diaria, los repasos con un texto ya sabido bajan de la mitad a una cuarta parte en las semanas 3 y 4. Desde la quinta vuelven a ser mayoría: ahí hacen falta temas nuevos.
- 31 dibujos técnicos en 25 de esos ejercicios. Son datos dentro del pack, no imágenes: [docs/dibujos.md](docs/dibujos.md).
- Sesión del día, repaso de lo que sale mal, manual por área, progreso con lo primero para repasar, resumen para mandar por WhatsApp, copia para llevar y traer, y sumar ejercicios de otra IA.
- Uso sin internet, comprobado con el servidor apagado, y llegada de una versión nueva sin perder el avance.
- Crear ejercicios con otra IA: una que solo vio `docs/para-gemini-crear.md` hizo tres, otra los resolvió a ciegas y los revisó, y entraron por la pantalla «Sumar ejercicios». No se probó con Gemini.

## Qué no se probó
- Un celular real: instalarla, el teclado, compartir la copia a Drive y que el sistema no borre los datos.
- Si la dificultad y el largo son los justos. Eso lo dice el uso.
- Que los mire una persona con años de planta. Hasta ahora los revisaron solo IA. La última lectura al pie de la letra de los 72, con seis lectores nuevos, no encontró ningún error; aun así se completaron tres pasos de seguridad que un caso hermano decía y el otro no. Las anteriores sí habían encontrado pasos de seguridad sin decir: puede quedar alguno.
- Cambiar la app desde el celular con Antigravity: los pasos de [docs/cambiar-con-ia.md](docs/cambiar-con-ia.md) salen de su guía oficial, no de una prueba.

Desde el 28/12/2026 la app ofrece instalarse con un botón, el enlace se comparte con título e imagen, y el tilde verde de GitHub comprueba que la app abre, se usa y anda sin internet (`pruebas/navegador/abre.mjs`). El botón se probó en Chrome de computadora, no en un celular.

## Qué sigue
1. Instalarla y hacer una sesión en modo avión.
2. A los 3 días de uso y otra vez a las dos semanas, mirar el resumen (Progreso → «Armar un resumen») y, si hace falta más detalle, una copia: cuántas sesiones se hicieron, qué quedó marcado como «Esto está mal» y qué sobró o faltó. Con eso se decide lo que viene. Hasta entonces no conviene sumar más contenido propio. Los 28 temas que siguen, con su fuente, están en [docs/proximos-temas.md](docs/proximos-temas.md).
3. Que Ema cree un pack solo desde el celular, con dos chats de Gemini.

## Decisiones, para no reabrirlas sin un motivo
- **Sin conexión, sin cuenta y sin servidor.** El avance vive en el teléfono y se lleva con una copia.
- **Tres controles para cada ejercicio.** Un programa mira la forma; una IA lo resuelve a ciegas y lo revisa; otra lo lee al pie de la letra. En una prueba con 8 errores puestos a propósito, el programa solo no vio ninguno; y la lectura al pie de la letra encontró pasos inseguros en ejercicios que ya habían pasado a ciegas.
- **Un hermano no se contesta de memoria.** Antes de sumarlo se prueba si alcanza con repetir la respuesta del original. El progreso y el manual cuentan por tema, no por caso.
- **«Firme» pide dos días.** Un tema queda firme cuando salió bien y con seguridad en dos días distintos desde el último error. Acertar una vez puede ser suerte o memoria de hace un rato.
- **La seguridad no se saltea.** En un caso de falla, acertar el diagnóstico con un paso inseguro no aprueba.
- **Quedan afuera** las secciones mínimas por circuito y los colores de fase y neutro: lo vigente está en una reglamentación paga (AEA 90364-7-770/771) que no se pudo abrir.
- **Los días para que vuelva un ejercicio** (1, 3, 7, 16, 35) son un punto de partida razonable, no algo medido. Se guarda cada intento, así que se pueden cambiar sin perder historia.
