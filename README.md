# Entrenamiento diario

App para practicar 20 a 30 minutos por día y no perder criterio técnico en mecatrónica. Se usa en el celular y anda sin internet.

Trae 72 ejercicios sobre 45 temas, de cuatro tipos: opción múltiple, cálculo con números que cambian, preguntas abiertas con rúbrica y casos de falla con tiempo limitado («Modo Guardia», los fines de semana). Lo que sale mal vuelve a los pocos días. Cada ejercicio deja una regla corta en «Tu manual».

## Usarla en el celular
1. Abrí la dirección de la app en Chrome.
2. Menú de tres puntos → «Agregar a la pantalla principal» → «Instalar».
3. Abrila una vez con internet. Después ya no hace falta.

El avance queda solo en ese teléfono: guardá una copia de vez en cuando desde Progreso.

## Sumar ejercicios
Desde la app, en Progreso → «Sumar ejercicios», con dos chats de cualquier IA: uno los escribe y otro, sin ver las respuestas, los resuelve. Entran solo los que coinciden. Los textos para pegar están en [docs/para-gemini-crear.md](docs/para-gemini-crear.md) y [docs/para-gemini-resolver.md](docs/para-gemini-resolver.md).

Para corregir o ampliar los que vienen con la app: [docs/crear-ejercicios.md](docs/crear-ejercicios.md). Los dibujos técnicos, en [docs/dibujos.md](docs/dibujos.md). Temas para los próximos, con sus fuentes: [docs/proximos-temas.md](docs/proximos-temas.md).

## Trabajar en el código
No hay nada que instalar aparte de [Node](https://nodejs.org) 22 o más nuevo. Las pruebas en navegador usan Chrome.

| Para | Comando |
|---|---|
| Verla en la PC | `node herramientas/servidor.mjs` y abrir http://localhost:8123 |
| Pruebas rápidas | `node --test` |
| Usarla de punta a punta en pantalla de celular y sin conexión | `node pruebas/navegador/uso.mjs` (varios minutos; con `uso.mjs fotos parte1,parte2` guarda capturas y corre solo esas partes) |
| Dejar lista la versión para publicar | `node herramientas/sellar.mjs` |

**Sellar** recalcula la versión de la copia sin conexión. Si no se hace, los celulares siguen con la anterior; `node --test` avisa.

Los datos del código:
- `js/practica.js`: qué ejercicios tocan hoy, cuándo vuelven y cuándo una respuesta está bien. Sin pantalla.
- `js/pack.js` y `js/formula.js`: leen y controlan un pack. Las fórmulas tienen su propio intérprete, sin `eval`.
- `js/control.js` y `js/sumar.js`: comparan con quien resolvió a ciegas.
- `js/datos.js`: lo guardado en el teléfono, las copias y el cambio de formato.
- `js/app.js` y `js/practicar.js`: las pantallas.
- `letras/`: Barlow Semi Condensed 1.408, normal y seminegrita, para títulos, botones y números. Sale de [Google Fonts](https://github.com/google/fonts/tree/main/ofl/barlowsemicondensed) y está recortada con fontTools a las letras latinas y los símbolos técnicos; lo que falte sale con la letra del teléfono. Licencia libre OFL, en `letras/OFL.txt`.

## Publicarla
En GitHub: Settings → Pages → «Deploy from a branch» → `main`, carpeta `/ (root)`. La dirección queda atada al avance guardado: si cambia, cada uno tiene que pasar su copia a mano.
