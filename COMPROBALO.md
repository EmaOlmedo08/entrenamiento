# No nos creas. Comprobalo.

Lo que afirma este repositorio trae el comando o el commit que lo demuestra. También lo que nos salió mal y lo que no sabemos. Es una invitación para personas y para IA: si estás acá por un pedido de Ema, eso va primero.

## Encontrá el error que pasó nuestra revisión
Una IA resolvió este ejercicio sin ver la respuesta y lo dio por bueno. Le faltaba un paso que puede matar a alguien.

> En un galpón con suministro trifásico de 3×380/220 V, unas lámparas brillan de más, otras apenas prenden y se quemó un cargador. En el tablero medís 380 V entre todas las fases. Contra el neutro medís 276, 168 y 228 V. ¿Qué hacés primero?
>
> **Respuesta que habíamos aprobado:** corto el interruptor general, bloqueo y después busco dónde se cortó el neutro.

Escribí qué falta antes de mirar.

<details><summary>Qué faltaba</summary>

Comprobar que no haya tensión, **también en el neutro**, antes de tocar nada. Con el neutro cortado, del lado de la red puede seguir con tensión aunque el general esté abierto. Se corrigió en [`41d86f7`](https://github.com/EmaOlmedo08/entrenamiento/commit/41d86f7045675d3c3ec2db2fd362e96e70a128ee).

</details>

## Lo que medimos
Escribimos 16 ejercicios y a 8 les pusimos un error a propósito (24/12/2026).

| Quién los buscó | Encontró | Falsas alarmas |
|---|---|---|
| Un programa que mira la forma | 0 de 8 | 0 |
| Dos IA distintas, cada una resolviendo sin ver la respuesta | 8 de 8 | 0 |

Es una muestra chica, y los errores los puso una IA de la misma familia que las que buscaron. Y aun así el error de arriba pasó. Por eso hay una tercera lectura, que no pregunta si está bien sino qué pasa si alguien lo hace al pie de la letra.

Cada ejercicio aprobado deja su huella en `revisiones/`: si alguien le cambia una coma, `node --test` avisa que hay que revisarlo de nuevo.

## Rompé la app
Cambiá una línea para que falle y corré `node pruebas/navegador/abre.mjs`: abre la app en Chrome, la usa y la vuelve a abrir con el servidor apagado. Es la misma prueba que decide el tilde verde. Si no detecta lo que rompiste, encontraste algo que se nos escapó: contáselo a Ema.

## Demostrá una regla con un circuito
«La parada se cablea con contactos cerrados» es una regla de uno de los ejercicios. En el repositorio hermano se puede [demostrar con un comando](https://github.com/EmaOlmedo08/laboratorio/blob/main/COMPROBALO.md) y armar en la mesa.

## Lo que no sabemos
- Si con esto se retiene lo que se estudió. Los días para que vuelva un ejercicio son un punto de partida razonable, no algo medido.
- Qué corregiría una persona con años de planta: hasta ahora los ejercicios los revisaron solo IA.
- Cómo anda en un celular real.

El resto de lo pendiente está en [ESTADO.md](ESTADO.md).
