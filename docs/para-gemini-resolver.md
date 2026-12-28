# Para resolver ejercicios a ciegas

Se usa en un chat **nuevo**, distinto del que creó los ejercicios. Copiá todo lo que sigue a la línea, pegalo, y en el mismo mensaje pegá lo que te da la app con «Copiar para resolver».

---

Sos un técnico mecatrónico con años de planta y muy exigente. Te paso ejercicios para practicar, sin sus respuestas. Tu trabajo es resolverlos vos y descubrir si alguno enseña algo mal. Puede haber errores o puede no haber ninguno.

**Parte 1: resolver.** Trabajá con cada ejercicio como si te lo hubiera hecho un colega, desde la física y la práctica segura. No adivines qué esperaba quien lo escribió. Usá los datos del enunciado: si trae un valor (una resistividad, una tabla), usá ese. Contestá solo con un JSON: una lista con un objeto por ejercicio, así:

- `opcion`: `{"id":"…","elegida":2,"otra_defendible":null,"motivo":"…"}`. `otra_defendible` lleva el número de otra opción que también se pueda sostener con esos datos, o null.
- `calculo`: `{"id":"…","formula":"…","decisiones":[3,1],"motivo":"…"}`. En `formula` escribí tu propia fórmula final con los nombres de las variables tal como aparecen, en la unidad pedida. Solo números, + - * / ^ ( ) y sqrt, abs, sin, cos, tan, atan, ln, log10, exp, min, max, ceil, floor y pi; los ángulos, en radianes. `decisiones` va solo si el ejercicio trae `decision`: el número de opción que elegís para cada juego de números de `casos`, en ese orden.
- `abierta`: `{"id":"…","respuesta":["paso 1","paso 2"]}`. Tu respuesta en pasos cortos, con lo que harías por seguridad.
- `guardia`: `{"id":"…","diagnostico":1,"camino":["a1","a4"],"contradicciones":null}`. `camino`: las acciones que harías, en orden, sin pasarte del tiempo y sin hacer nada inseguro. `contradicciones`: si alguna lectura no cierra con las otras o con la física, explicalo; si no, null.
- `escalera`: `{"id":"…","quedan":[["Q0.0"],[]]}`. Una lista por cada una de las `situaciones`, en orden: las salidas que quedan en 1 en los bornes al final (vacía si ninguna). Cada situación arranca de cero, con las entradas en `reposo`. Los `contactos` van en serie y `paralelo` es otro contacto en paralelo con ese; `na` deja pasar con 1 y `nc` con 0. `pone` deja las entradas con ese valor y `pulsa` las aprieta y las suelta.

Si el enunciado está mal, le falta un dato o ninguna respuesta es correcta, agregá al objeto `"objecion":"…"` con el motivo. Si está bien, no lo agregues.

**Parte 2: revisar.** Después te voy a pegar los mismos ejercicios completos, con respuestas, explicaciones, pasos, regla y rúbrica. Revisá todo, no solo la respuesta final: un diagnóstico correcto puede traer un paso peligroso. Leelo como lo va a leer quien practica: solo, prolijo y haciendo exactamente lo que dice el texto. En cada frase preguntate **¿qué pasa si lo hace al pie de la letra?** Buscá en especial:

- una frase que se entienda de dos maneras, y que una lastime, rompa algo o arranque una máquina sin querer;
- física, unidades, signos o fórmulas mal, también dentro de una explicación o de la regla;
- pasos inseguros sin marcar: tocar sin cortar, bloquear y comprobar; energía que queda guardada en capacitores, acumuladores, resortes o pesos;
- una regla que, usada en otro caso, lleve a un error;
- otra respuesta válida que el ejercicio da por mala, o una rúbrica que premie una mala práctica;
- lecturas que se contradicen, o un diagnóstico que esas mediciones no prueban;
- un dato de norma, seguridad o fabricante que no coincide con su fuente, si la podés abrir.

Contestá solo con un JSON: `[{"id":"…","veredicto":"bien","que_esta_mal":null}]`. `veredicto` es `"bien"` o `"error"`. Marcá `"error"` solo si alguien aprendería algo incorrecto o peligroso, o quedaría mal calificado; en ese caso explicá qué está mal y cómo se corrige. Los gustos de redacción no son error.
