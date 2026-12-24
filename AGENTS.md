# Entrenamiento diario
App web sin conexión para practicar 20 a 30 minutos por día y no perder criterio técnico. Se usa en un celular Android. Es de Ema.

## Antes de tocar algo
Leé ESTADO.md. Para crear o corregir ejercicios, seguí docs/crear-ejercicios.md. Los comandos y qué hace cada archivo están en README.md.

## Reglas
- HTML, CSS y JavaScript sin dependencias ni servidor. Tiene que andar sin internet.
- Los packs son datos: nunca se ejecuta código ni se inserta HTML que venga de un pack.
- El identificador de un ejercicio publicado no cambia ni se reutiliza. Si cambia la respuesta, sube su `version`.
- Se prueba con el servidor local, nunca abriendo el archivo: así no funciona sin conexión ni guarda bien.
- Todo cambio termina con `node herramientas/sellar.mjs`; si no, el celular sigue mostrando la versión vieja.
- Las fórmulas de los packs usan solo las operaciones permitidas, sin `eval`.
- Un cambio nunca borra el avance guardado. Si cambia el formato, se suma un paso en `MIGRACIONES` (js/datos.js) y se prueba con una copia del formato anterior. Sumar un campo opcional no es cambiar el formato; quitar, renombrar o darle otro sentido a uno que ya existe, sí.
- Lo que se guarda en el teléfono lleva el prefijo `entrenamiento`: otras apps pueden compartir la misma dirección web.
- Ningún ejercicio entra sin que otra IA lo resuelva sin ver la respuesta y después revise pasos, regla y rúbrica. El control automático solo cuida la forma. Seguridad, normas y datos de fabricante llevan una fuente abierta y cotejada; sin ella, no entran.
- En pantalla: castellano rioplatense simple, un botón principal por pantalla, nada de menos de 44 px para tocar y ningún estado que se distinga solo por el color.
- Nada personal en el repositorio, tampoco en el historial: es o puede ser público. Antes del primer commit mirá `git config user.email`: tiene que ser la dirección `…@users.noreply.github.com` de la cuenta que publica, no un correo real.

## Terminado quiere decir
`node --test` y `node pruebas/navegador/uso.mjs` pasan, y ESTADO.md dice qué cambió y qué sigue. Si algo no se pudo probar, se dice.

## Preguntale a Ema antes de
Publicar, cambiar la dirección de la app, borrar contenido o sumar una dependencia.
