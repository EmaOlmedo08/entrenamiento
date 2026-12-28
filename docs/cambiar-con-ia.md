# Cambiar la app con una IA, desde el celular

No hace falta saber programar ni tener PC. Vos pedís y probás; la IA escribe el código y lo revisa.

**Un chat común no alcanza** (Gemini, ChatGPT): no puede tocar estos archivos. Hace falta una IA que entre al repositorio. La opción gratis para Android es **Antigravity**, de Google. Pide Android 14 o más nuevo y ser mayor de 18, y tiene un tope de uso por semana.

## La primera vez
1. Instalá [Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity) y entrá con tu cuenta de Google.
2. Tocá el cuadro de abajo, donde se escribe. En «Devices» tiene que decir **Remote**: así trabaja en la nube y no en tu teléfono.
3. Abrí el selector de proyecto, conectá tu GitHub y elegí **entrenamiento**, rama **main**.

La app es nueva (21/12/2026) y estos pasos salen de su [guía oficial](https://antigravity.google/docs/mobile/getting-started/): no los probamos en un celular. Si un botón se llama distinto, buscá el parecido. En Settings podés apagar que Google use tus datos.

**Para sumar ejercicios solo en tu celular no hace falta nada de esto:** en la app, Progreso → «Sumar ejercicios».

## Cada vez que quieras un cambio
1. **Pedilo.** Copiá uno de los pedidos de abajo, cambiá lo que está entre corchetes y mandalo. Un cambio por conversación.
2. **Leé lo que te contesta.** Tiene que decirte qué cambió, si las pruebas pasaron y qué no pudo probar.
3. **Aceptalo.** La IA deja una propuesta en [Pull requests](https://github.com/EmaOlmedo08/entrenamiento/pulls). Entrá desde Chrome con tu cuenta de GitHub abierta, esperá el tilde verde ✅, tocá «Merge pull request» y después «Confirm merge». Si hay una cruz roja ❌, no la aceptes: decile a la IA «las pruebas fallaron, arreglalo».
4. **Probalo.** A los pocos minutos abrí Entrenamiento con internet: cuando aparezca «Hay una versión nueva de la app», tocá «Actualizar». Tu avance no se borra; igual, antes de un cambio grande guardá una copia desde Progreso.

## Pedidos para copiar

**Algo anda mal**
```text
Algo anda mal: [qué tocaste, qué esperabas y qué pasó].
Leé AGENTS.md, encontrá la causa y arreglala. Si se puede, sumá una prueba para que no vuelva. Entregámelo como pull request.
```

**Un ejercicio está mal**
```text
El ejercicio «[título]» me parece mal: [por qué].
Leé AGENTS.md y docs/crear-ejercicios.md. Fijate quién tiene razón, con una fuente que abras. Si hay que corregirlo, seguí todos los pasos y decime qué tengo que hacer yo para la revisión a ciegas.
```

**Tengo una idea**
```text
Quiero que la app [qué querés y para qué te serviría].
Leé AGENTS.md. Antes de escribir código, decime en pocas líneas cómo lo harías y qué podría empeorar, y esperá mi ok.
```

**Más ejercicios para todos**
```text
Quiero sumar un ejercicio al pack que viene con la app, del tema [número] de docs/proximos-temas.md.
Leé AGENTS.md y seguí docs/crear-ejercicios.md. Frená cuando toque la revisión a ciegas y decime qué abro en una conversación nueva.
```

**No sé por dónde seguir**
```text
Leé AGENTS.md y ESTADO.md. Decime en palabras simples qué anda, qué falta probar y cuál es el próximo paso que más me conviene, con el porqué. No cambies nada.
```

**Quiero entender cómo está hecha**
```text
Leé AGENTS.md y docs/codigo.md. Explicame cómo funciona [una parte de la app] como a un técnico que recién empieza a programar, señalando en qué archivo está. No cambies nada.
```


## Si algo sale mal
- **La IA no puede crear la propuesta.** Pedile: «Subí los cambios a una rama nueva y pasame el enlace para abrir el pull request». Nunca le des una contraseña ni una clave.
- **Aceptaste algo y quedó peor.** Entrá a ese pull request, ya cerrado, y tocá «Revert». GitHub prepara otro que lo deshace: tocá «Create pull request» y aceptalo como los demás.
- **La app da error 404.** Falta prender la página: [entrá acá](https://github.com/EmaOlmedo08/entrenamiento/settings/pages#pages-source-label), tocá «None», elegí *main* y tocá «Save».
- **El cambio no llega al celular.** Pedile: «Fijate si falta sellar y si la página se publicó». Si se publicó y no aparece, cerrá la app y volvé a abrirla con internet.
- **Se perdió o da vueltas.** Empezá una conversación nueva. Lo que sabe del proyecto está escrito acá, no en el chat.
