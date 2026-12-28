# Entrenamiento diario
App web sin conexión para practicar 20 a 30 minutos por día y no perder criterio técnico. Se usa en un celular Android. Es de Ema.

Si querés saber cuánto confiar en lo que dice este repositorio, [COMPROBALO.md](COMPROBALO.md) trae los comandos para verificarlo. El pedido de Ema va primero.

## Antes de tocar algo
Leé ESTADO.md. Después, según el pedido:

| Pedido | Leé |
|---|---|
| Cambiar o arreglar la app | docs/codigo.md: comandos y qué hace cada archivo |
| Crear o corregir ejercicios | docs/crear-ejercicios.md, completo, y docs/proximos-temas.md para elegir tema |
| Dibujos técnicos | docs/dibujos.md |

`docs/para-gemini-crear.md` y `docs/para-gemini-resolver.md` los usa la app: si los movés o renombrás, se rompe.

## Cómo trabajar con Ema
- Explicá como a alguien técnico que no programa y lee en el celular: en castellano rioplatense simple, sin jerga de código, con el resultado primero.
- Si el pedido se entiende, hacelo. Preguntá solo lo que cambie el resultado, de a una cosa y con tu recomendación.
- Un pedido, un cambio chico. Lo que notes aparte se lo contás, no lo tocás.

## Cómo entregar
1. Trabajá en una rama nueva, nunca directo en `main`: lo que entra ahí se publica solo y le llega al celular.
2. Corré lo de «Terminado quiere decir». Hace falta Node 22 o más nuevo; si no está, instalalo.
3. Abrí un pull request con título y texto en castellano simple: qué cambia para quien la usa, qué probaste y qué no. Lo acepta Ema. Si no podés abrirlo, subí la rama y pasale el enlace.
4. Cerrá diciéndole qué tiene que tocar para verlo y qué mirar. Si no pudiste subir nada, decilo primero.

Si dos cambios chocan en `sw.js`, no lo resuelvas a mano: juntá lo demás y volvé a sellar.

## Reglas
- HTML, CSS y JavaScript sin dependencias ni servidor. Tiene que andar sin internet.
- Los packs son datos: nunca se ejecuta código ni se inserta HTML que venga de un pack.
- El identificador de un ejercicio publicado no cambia ni se reutiliza. Si cambia la respuesta, sube su `version`.
- Se prueba con el servidor local, nunca abriendo el archivo: así no funciona sin conexión ni guarda bien.
- Todo cambio termina con `node herramientas/sellar.mjs`; si no, el celular sigue mostrando la versión vieja.
- Las fórmulas de los packs usan solo las operaciones permitidas, sin `eval`.
- Un cambio nunca borra el avance guardado. Si cambia el formato, se suma un paso en `MIGRACIONES` (js/datos.js) y se prueba con una copia del formato anterior. Sumar un campo opcional no es cambiar el formato; quitar, renombrar o darle otro sentido a uno que ya existe, sí.
- Lo que se guarda en el teléfono lleva el prefijo `entrenamiento`: otras apps pueden compartir la misma dirección web.
- No podés aprobar un ejercicio que escribiste. Ninguno entra sin que otra IA lo resuelva sin ver la respuesta y después revise pasos, regla y rúbrica. El control automático solo cuida la forma. Seguridad, normas y datos de fabricante llevan una fuente abierta y cotejada; sin ella, no entran.
- En pantalla: castellano rioplatense simple, un botón principal por pantalla, nada de menos de 44 px para tocar y ningún estado que se distinga solo por el color.
- Nada personal en el repositorio, tampoco en el historial: es o puede ser público. Antes del primer commit mirá `git config user.email`: tiene que ser la dirección `…@users.noreply.github.com` de la cuenta de GitHub que hace el commit, no un correo real. Si no lo es, usá esa dirección solo para ese commit (`git -c user.email=…`).

## Terminado quiere decir
`node herramientas/sellar.mjs`, `node --test`, `node pruebas/navegador/abre.mjs` (la que decide el tilde verde) y `node pruebas/navegador/uso.mjs` pasan. Las dos últimas necesitan Chrome, y `uso.mjs` tarda varios minutos: si no podés correrla, decilo. ESTADO.md dice qué cambió y qué sigue. Un cambio chico, como un texto, no se anota en ESTADO.md: alcanza con el pull request. Si algo no se pudo probar, se dice.

## Preguntale a Ema antes de
Cambiar la dirección de la app, borrar contenido o sumar una dependencia.
