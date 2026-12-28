# Cómo está hecha y cómo se trabaja

HTML, CSS y JavaScript, sin dependencias ni servidor.

## Comandos
No hay nada que instalar aparte de [Node](https://nodejs.org) 22 o más nuevo. Las pruebas en navegador usan Chrome.

| Para | Comando |
|---|---|
| Verla en la PC | `node herramientas/servidor.mjs` y abrir http://localhost:8123 |
| Pruebas rápidas | `node --test` |
| Comprobar que abre, se usa y anda sin conexión | `node pruebas/navegador/abre.mjs` (menos de medio minuto) |
| Probar el botón «Instalar» en todas sus situaciones | `node pruebas/navegador/instalar.mjs` |
| Usarla de punta a punta en pantalla de celular y sin conexión | `node pruebas/navegador/uso.mjs` (varios minutos; con `uso.mjs fotos parte1,parte2` guarda capturas y corre solo esas partes) |
| Rehacer las imágenes de GitHub y de WhatsApp | `node herramientas/imagenes.mjs`, si cambió el aspecto |
| Dejar lista la versión para publicar | `node herramientas/sellar.mjs` |

Las pruebas en navegador aceptan `TEMA=light` o `TEMA=dark` y `ANCHO=288`: el aspecto se comprueba de día, de noche y en un teléfono con la letra grande.

**El aspecto** sigue una sola regla, la misma en las dos apps (final de `estilo.css`): lo que se aprieta sobresale, lo que se lee es una chapa, lo que se escribe es un hueco y lo que se mide va en pantalla oscura. El color nunca va solo.

**Sellar** recalcula la versión de la copia sin conexión. Si no se hace, los celulares siguen con la anterior; `node --test` avisa.

Cada pull request y cada cambio en `main` corren solos `node --test` y `abre.mjs` en GitHub (`.github/workflows/probar.yml`): el tilde verde quiere decir que la app abre, se usa y anda sin conexión. El recorrido completo (`uso.mjs`) no: va a mano.

## Qué hace cada archivo
- `js/practica.js`: qué ejercicios tocan hoy, cuándo vuelven y cuándo una respuesta está bien. Sin pantalla.
- `js/pack.js` y `js/formula.js`: leen y controlan un pack. Las fórmulas tienen su propio intérprete, sin `eval`.
- `js/control.js` y `js/sumar.js`: comparan con quien resolvió a ciegas.
- `js/datos.js`: lo guardado en el teléfono, las copias y el cambio de formato.
- `js/escalera.js`: ejecuta el programa de una «escalera viva» y calcula qué queda en 1. `js/viva.js`: la dibuja y deja tocar sus contactos.
- `js/app.js` y `js/practicar.js`: las pantallas.
- `packs/mecatronica-01.json`: los ejercicios. `revisiones/`: la huella de cada uno, aprobado.
- `js/laboratorio.js`: el puente con M.E.W.A. Lab. Lee qué práctica se terminó allá; no escribe nada.
- `sw.js`: la copia sin conexión. La escribe `sellar.mjs`; la lista y la versión no se tocan a mano.
- `herramientas/`: servidor local, sellado y control de ejercicios. `pruebas/`: las rápidas y, en `navegador/`, la app usada en Chrome.
- `letras/`: Barlow Semi Condensed 1.408, normal y seminegrita, para títulos, botones y números. Sale de [Google Fonts](https://github.com/google/fonts/tree/main/ofl/barlowsemicondensed) y está recortada con fontTools a las letras latinas y los símbolos técnicos; lo que falte sale con la letra del teléfono. Licencia libre OFL, en `letras/OFL.txt`.

## Publicarla
En GitHub: Settings → Pages → «Deploy from a branch» → `main`, carpeta `/ (root)`. La dirección queda atada al avance guardado: si cambia, cada uno tiene que pasar su copia a mano. Cada cambio que entra en `main` se publica solo en unos minutos.
