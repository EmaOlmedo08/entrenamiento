# Dibujos en los ejercicios

Un ejercicio puede llevar `dibujos`: una lista de 1 a 3. Son datos, no imágenes ni código: la app los dibuja siempre con el mismo trazo (`js/figura.js`). El pack tiene que decir `"formato": 2` o más. El texto para Gemini no los pide: se suman acá, a mano o con una IA que trabaje en el repositorio.

Cada dibujo lleva `tipo`, `donde` y `alt` (lo mismo contado con palabras, para quien no lo ve). `pie` es opcional.

**Dónde va.** `"enunciado"` se ve antes de responder; `"explicacion"`, después. Si el dibujo delata la respuesta, va en la explicación. Un dibujo obliga a decidir cosas que el texto calla (si un contacto es NC, qué hay del otro lado de una entrada): no agregues un dato que cambie la respuesta.

| Tipo | Para qué | Datos |
|---|---|---|
| `escalera` | programa en contactos, visto en línea | `peldanos`: `nota`, `contactos` (`tipo` na o nc, `nombre`, `vale`), `bloque` (`nombre`, `texto`, `cumplido`), `bobina`. `valores: true` escribe 1 o 0 en las bobinas |
| `escala` | una medida en varias unidades | `reglas` (`unidad`, `de`, `a`), `marca` (`en` qué regla, `valor`, `pide` en cuál va el signo de pregunta, `da`), `leida`. Acepta nombres de variables |
| `conexion` | circuitos en serie | `circuitos`: `nota`, `desde`, `hasta`, `elementos` (`na`, `nc`, `corte` o `resistencia`), `carga` (`nombre`, `si`, `no`) |
| `sensor` | PNP y NPN lado a lado | `comun`: 0 o 24, adonde va el otro lado de la entrada |
| `neutro` | tensiones con el neutro corrido, a escala | `linea` y las tres `fases` |
| `montaje` | corte de un rodamiento con su eje y su caja | `medidas` (`aro`, `agujero`, `eje`, `caja`) para leerlas del plano, o `casos`: dos, con `nota`, qué aro `aprieta` y cuál se `empuja`. Si la fuerza pasa por las bolas lo calcula la app |
| `hidraulico` | cilindro de simple efecto con bomba de mano | `carga`, `llave` (`abierta`, `cerrada` o nada) y `vuelve`: marca por dónde vuelve el aceite |
| `bobinados` | motor en estrella y en triángulo | tensión de `linea` y de cada `bobinado` |

En la escalera, `vale` es el estado de la señal: un contacto `nc` con `vale: true` no deja pasar. En `conexion`, `cerrado` es cómo está el contacto en ese momento, y `paralelo` (`tipo`, `nombre`, `cerrado`) le pone otro contacto debajo: alcanza con que cierre uno.

El pack que viene con la app tiene un ejemplo de cada tipo.

Si un tipo no alcanza, se suma uno en `js/figura.js`: la función que lo dibuja, sus campos en `CAMPOS` y su control en `REVISA`.

**Antes de aprobarlo:** `node herramientas/control.mjs forma packs/mecatronica-01.json` y `node pruebas/navegador/dibujos.mjs salida/dibujos`, que saca una foto de cada uno y avisa si un texto se corta o se pisa. Sumar un dibujo cambia el ejercicio: vuelve a la revisión a ciegas de [crear-ejercicios.md](crear-ejercicios.md). Quien resuelve recibe solo las fotos que terminan en `enunciado`; las de `explicacion`, recién en la segunda parte.
