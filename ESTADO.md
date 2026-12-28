# Estado

**Al 28/12/2026.** La app anda y está publicada en https://emaolmedo08.github.io/entrenamiento/. **Falta usarla en un celular de verdad.**

## Qué sigue
1. Instalarla y hacer una sesión en modo avión.
2. A los 3 días de uso, y otra vez a las dos semanas, mirar el resumen (Progreso → «Armar un resumen»): cuántas sesiones se hicieron, qué quedó marcado como «Esto está mal» y qué sobró o faltó. Con eso se decide lo que viene. Hasta entonces no conviene sumar contenido propio. Los 28 temas que siguen están en [docs/proximos-temas.md](docs/proximos-temas.md).
3. Que Ema cree un pack solo desde el celular, con dos chats de Gemini.

## Qué anda
Comprobado en Chrome con pantalla de celular (288, 360 y 412 px), de día y de noche, sin internet y con el servidor apagado.
- **72 ejercicios sobre 45 temas:** 45 originales y 27 casos hermanos, que llevan la misma regla a otra situación. A todos los resolvió una IA a ciegas y los leyó otra preguntándose qué pasa si se hacen al pie de la letra. Las huellas están en `revisiones/`.
- **3 escaleras vivas** (`packs/escalera-01.json`), a prueba: programas de PLC que se tocan, con 15 situaciones resueltas a ciegas por una IA. Si gustan, se hacen más; si no, se sacan.
- **Repaso por tema:** lo que salió mal vuelve igual; lo que salió bien vuelve como caso hermano. En una simulación con práctica diaria, desde la quinta semana los repasos con un texto ya sabido vuelven a ser mayoría: ahí hacen falta temas nuevos.
- **31 dibujos técnicos** en 25 ejercicios. Son datos, no imágenes: [docs/dibujos.md](docs/dibujos.md).
- **Sesión, manual, progreso, resumen y copia.** Una versión nueva llega sin perder el avance.
- **Puente con M.E.W.A. Lab:** los ejercicios de la parada llevan a la práctica, y Progreso muestra lo hecho con las manos.
- **Sumar ejercicios de otra IA:** se probó con dos IA que solo vieron los textos de `docs/`. Con Gemini, no.

## Qué no se probó
- **Un celular real:** instalarla, el teclado, compartir la copia a Drive, que el sistema no borre los datos y si el fondo claro se lee al sol.
- **Si la dificultad y el largo son los justos.** Eso lo dice el uso.
- **Que los mire una persona con años de planta.** Hasta ahora los revisaron solo IA. La última lectura no encontró errores; las anteriores sí habían encontrado pasos de seguridad sin decir, y puede quedar alguno.
- **Cambiar la app con Antigravity:** los pasos de [docs/cambiar-con-ia.md](docs/cambiar-con-ia.md) salen de su guía oficial.

## Decisiones, para no reabrirlas sin un motivo
- **Sin conexión, sin cuenta y sin servidor.** El avance vive en el teléfono y se lleva con una copia.
- **Tres controles para cada ejercicio.** Un programa mira la forma; una IA lo resuelve a ciegas y lo revisa; otra lo lee al pie de la letra. En una prueba con 8 errores puestos a propósito, el programa solo no vio ninguno; y la lectura al pie de la letra encontró pasos inseguros en ejercicios que ya habían pasado a ciegas.
- **Un hermano no se contesta de memoria.** Antes de sumarlo se prueba si alcanza con repetir la respuesta del original. El progreso y el manual cuentan por tema, no por caso.
- **«Firme» pide dos días.** Un tema queda firme cuando salió bien y con seguridad en dos días distintos desde el último error. Acertar una vez puede ser suerte o memoria de hace un rato.
- **La seguridad no se saltea.** En un caso de falla, acertar el diagnóstico con un paso inseguro no aprueba.
- **Quedan afuera** las secciones mínimas por circuito y los colores de fase y neutro: lo vigente está en una reglamentación paga (AEA 90364-7-770/771) que no se pudo abrir.
- **Los días para que vuelva un ejercicio** (1, 3, 7, 16, 35) son un punto de partida razonable, no algo medido. Se guarda cada intento, así que se pueden cambiar sin perder historia.
