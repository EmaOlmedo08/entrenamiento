# Temas para los próximos ejercicios

**Es una lista, no ejercicios.** Conviene escribirlos después de dos semanas de uso, mirando el resumen (Progreso → «Armar un resumen»): muestra qué áreas cuestan más. Acá ya está resuelto lo que más traba al escribir: de dónde sale cada dato. Para convertir un tema en ejercicio, seguí [crear-ejercicios.md](crear-ejercicios.md).

Las fuentes se abrieron el 25/12/2026, son gratuitas y no piden registro. Salvo que diga «entera», se leyó la parte que sostiene el dato. «Error típico» es una propuesta, no sale de la fuente. **Al escribir cada ejercicio se vuelve a abrir la fuente**: las que dependen de un modelo valen solo para ese modelo.

## Instrumentación

| # | Tema | Tipo | Error típico | Dato que sostiene la respuesta | Fuente |
|---|---|---|---|---|---|
| 1 | Pt100 a 2, 3 y 4 hilos | Falla | Empalmar a 2 hilos y culpar al sensor | A 2 hilos la resistencia del cable entra entera como error; a 3 se compensa en parte; a 4 se elimina | [WIKA IN 00.17](https://www.wika.com/media/Technical-information/English/ds_in0017_en_co.pdf), 11/2020, pág. 3 (entera) |
| 2 | Carga máxima de un lazo 4-20 mA | Cálculo | Sumar receptores sin mirar la tensión de la fuente | Rosemount 2051: R máx = 43,5 × (V fuente − 10,5); cuentan cables y barreras | [Emerson 00809-0100-4107](https://www.emerson.com/is/content/emerson/en/measurement-instrumentation/technical/products/pressure/documents/dl-rmt-00809-0100-4107.pdf), 11/2024, págs. 79-80 |
| 3 | Transmisor de 2 o de 4 hilos | Opción | Alimentar el lazo dos veces | Al de 2 hilos lo alimenta el lazo; el de 4 tiene alimentación aparte | [Siemens ET 200SP F-AI](https://cache.industry.siemens.com/dl/files/121/109758121/att_953511/v1/et200sp_f_ai_4xi_04_20mA_2_4_wire_hf_manual_en-US_en-US.pdf), 08/2018, págs. 41 y 50. Es un módulo de seguridad: los bornes no valen para otros |
| 4 | Pantalla de señal a uno o dos extremos | Abierta | «Siempre uno» o «siempre los dos» | Un extremo actúa contra el acople capacitivo; dos, contra el inductivo, pero pueden cerrar un lazo de tierra | [Beckhoff](https://infosys.beckhoff.com/content/1033/ioanalogmanual/2346576779.html) y [ABB](https://help.plc.abb.com/cable_shields.html), sin fecha. **Floja:** ninguna es norma |
| 5 | Nivel por presión diferencial | Cálculo | Poner 4 mA = 0 sin sumar la columna del capilar | 4 mA = nivel mínimo × densidad del proceso + altura × densidad del relleno | [Emerson 00809-0100-4002](https://emerson.com/documents/automation/manual-rosemount-differential-pressure-dp-level-transmitters-diaphragm-seal-systems-en-76026.pdf), 03/2026, págs. 82-84 |
| 6 | Calibración e histéresis | Cálculo | Verificar solo subiendo la presión | La histéresis es la diferencia entre subir y bajar en el mismo punto, corregida por cero | [PTB, DKD-R 6-1](https://oar.ptb.de/files/download/550.20210422.pdf), 03/2014 rev. 3, pág. 30 |
| 7 | Celda de carga a 4 y 6 hilos | Falla | Cortar o alargar el cable de una de 4 hilos | La sensibilidad cambia con el largo y la temperatura del cable; para prolongar, 6 hilos | [HBM](https://www.hbm.com/fileadmin/mediapool/files/webinars/pdf/2019/Webinar_Connecting_Force_Transducers_to_Instruments_Correctly.pdf), 2019, láminas 13-16. No usar los números de la 14: repite el mismo valor para 5 y 50 m |
| 8 | Sensor inductivo y material | Cálculo | Usar el alcance del acero con aluminio | Alcance = nominal × factor; típicos: aluminio 0,4 y cobre 0,3. Dar el factor en el enunciado | [Pepperl+Fuchs, pág. 30](https://files.pepperl-fuchs.com/online-catalogs/245613/files/assets/common/downloads/page0032.pdf) (entera) e [ifm](https://www.ifm.com/gb/en/shared/technologies/kplus/one-sensing-range-for-all-metals). No usar inoxidable: una da 0,85 y la otra 0,7 |

## PLC, variadores y electricidad de máquina

| # | Tema | Tipo | Error típico | Dato que sostiene la respuesta | Fuente |
|---|---|---|---|---|---|
| 9 | Parada de emergencia y rearme | Opción | Creer que al destrabar la seta la máquina puede seguir sola | Destrabar no arranca: solo permite arrancar, y eso pide una acción voluntaria | [España, RD 1644/2008](https://www.boe.es/buscar/pdf/2008/BOE-A-2008-16387-consolidado.pdf), anexo I, 1.2.3 y 1.2.4.3. No es norma argentina: usarlo como criterio, no como obligación |
| 10 | Relé de seguridad de dos canales | Falla | Puentear un canal | Dos canales, apertura positiva y los contactos NC de los contactores en la realimentación | [Omron G9SB](https://files.omron.eu/downloads/latest/manual/en/g9sb_instruction_instruction_manual_en.pdf) |
| 11 | Descarga del bus de un variador | Opción | Tocar apenas se apaga el display | ACS355: esperar 5 minutos y además medir. El tiempo depende del modelo | [ABB ACS355](https://library.e.abb.com/public/74b79f522b99077dc125771c002d645b/ACS355_IP66_B_scr.pdf), 2010, pág. 22 |
| 12 | Carga inductiva en una salida | Opción | Poner el diodo en alterna, o un capacitor solo | El diodo sirve en continua y demora la desconexión; el capacitor solo puede soldar el contacto | [Omron, precauciones de relés](https://omronfs.omron.com/en_US/ecb/products/pdf/precautions_pcb.pdf), pág. 8. Vale para contactos de relé |
| 13 | Contactor AC-3 o AC-4 | Cálculo | Elegir por la corriente AC-3 un motor con marcha a impulsos | Los impulsos y la contramarcha acortan mucho la vida eléctrica; la fuente trae la cuenta para uso mixto | [Allen-Bradley, Bulletin 300](https://configurator.rockwellautomation.com/api/Doc/300%20Spec.pdf), págs. 17-18 (entera) |
| 14 | Rampa de frenado y resistencia | Falla | Acortar la rampa y borrar la falla de sobretensión | Al frenar, el motor devuelve energía y sube el bus: se alarga la rampa o se agrega resistencia | [Siemens, FAQ 22445905](https://cache.industry.siemens.com/dl/files/905/22445905/att_113245/v1/pdf_additional_text_dc_link_overvoltage_en_v1_3.pdf), 2008, págs. 4-7. Familia antigua; el principio no cambió |

## Mecánica

| # | Tema | Tipo | Error típico | Dato que sostiene la respuesta | Fuente |
|---|---|---|---|---|---|
| 15 | Qué aro del rodamiento va apretado | Opción | Elegir «el que entra bien» | Si la carga gira respecto del aro interior, ese lleva apriete; flojo, patina sobre el eje | [NSK](https://www.nsk.com/tools-resources/abc-bearings/fits-and-internal-clearance/), sin fecha. Cerca de un ejercicio que ya está (montar por el aro apretado): acá se decide cuál es |
| 16 | Cambiar de grasa | Falla | Completar con otra que «cumple la especificación» | Dos grasas buenas pueden ser incompatibles y ablandarse al mezclarse | [NSK TI/E/0002](https://www.nsk.com/content/dam/nsk/eu/en_gb/documents/P_TI-0002_EN.pdf) (entera) |
| 17 | Marcas en un rodamiento parado | Falla | Culpar al montaje | La vibración con el equipo quieto deja marcas al paso de las bolas; los equipos de reserva se giran cada tanto | [SKF, fallas en rodamientos](https://cdn.skfmediahub.skf.com/api/public/093168a92d25cc46/pdf_preview_medium/093168a92d25cc46_pdf_preview_medium.pdf), pág. 73 |
| 18 | Cadena estirada | Cálculo | Retensar siempre | Alargamiento % = (medido − pasos × paso) / (pasos × paso) × 100; se cambia al 2 % | [Renold](https://cdn.shopify.com/s/files/1/2322/2031/files/Renold_Chain.pdf), págs. 7-10. **Floja:** copia en un sitio de terceros. Dar el límite en el enunciado |
| 19 | Juego de correas en V | Opción | Cambiar solo la rota | Se cambia el juego completo: las nuevas toman la carga | [Gates, en castellano](https://www.gates.com/content/dam/documents-library/operating-manuals/preventive-maintenance-manual-es-es.pdf), 2019, págs. 27-28 |
| 20 | Hacia dónde mira el labio del retén | Opción | Montarlo en cualquier sentido | Para que no entre suciedad, labio hacia afuera; el sentido depende de qué hay que frenar | [SKF, CR Seals](https://cdn.skfmediahub.skf.com/api/public/0901d196807662c1/pdf_preview_medium/0901d196807662c1_pdf_preview_medium.pdf), págs. 38-41 |
| 21 | El torque no es la precarga | Cálculo | Usar el par de tabla seca en una rosca aceitada | Par = K × fuerza × diámetro, y K cambia con la lubricación; con torquímetro la precarga queda en ±25 % | [NASA RP-1228](https://ntrs.nasa.gov/citations/19900009424), 1990, págs. 15 y 17-19 |

## Neumática e hidráulica

| # | Tema | Tipo | Error típico | Dato que sostiene la respuesta | Fuente |
|---|---|---|---|---|---|
| 22 | Agua y aceite en el aire | Falla | Agregar lubricador «por las dudas» | Si se empieza a lubricar hay que seguir, porque se lava la grasa de fábrica | [SMC, serie SY](https://static.smc.eu/binaries/content/assets/smc_global/product-documentation/operation-manuals/en/om_syx000v_omm0002en-c.pdf), pág. 7 |
| 23 | Válvula de centro cerrado | Opción | Creer que deja el cilindro inmóvil y sin presión | El aire se comprime y fuga: no garantiza la posición, y queda presión atrapada | El mismo manual de SMC, pág. 4 |
| 24 | Cuánto gasta una fuga | Cálculo | Subir la presión para compensar | Las fugas crecen con la presión y con el cuadrado del diámetro; suelen llevarse 20 a 30 % | [Departamento de Energía de EE. UU.](https://www.energy.gov/sites/prod/files/2014/05/f16/compressed_air3.pdf), 2004 (entera). Usar el método, no los montos |
| 25 | Precarga de un acumulador | Opción | Medirla con presión de aceite, o cargar con aire | Lado aceite a cero antes; solo nitrógeno seco, nunca aire ni oxígeno | [Tobul](https://www.fst.com/-/media/files/maintenance_safety_guides/fst_acumlatr_oandm_071216v2.pdf) (entera) |
| 26 | Bomba hidráulica ruidosa | Falla | Cambiar la bomba sin mirar la aspiración | Nivel, entrada de aire (hay espuma), aceite frío o filtro de aspiración tapado | [Danfoss, serie 40](https://assets.danfoss.com/documents/latest/50023/AX152886481201en-000303.pdf), 2017, pág. 14. Con nivel bajo no pedir distinguir aire de cavitación: las fuentes no coinciden |
| 27 | Aceite nuevo no es aceite limpio | Opción | Volcar el tambor al tanque | El de tambor trae partículas, y agua en el fondo: se carga filtrando | [Danfoss, Tips on Hydraulics](https://assets.danfoss.com/documents/latest/56768/BC317769130475en-000101.pdf), 2019, págs. 22-23 |
| 28 | Energía guardada antes de intervenir | Abierta | Cortar el motor y meter la mano | Después de bloquear se alivia o retiene lo que quedó, y se comprueba | [OSHA 1910.147, (d)(5) y (6)](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147) e [INSST, NTP 1117](https://www.insst.es/documents/94886/566858/ntp_1117w.pdf/8ecd51a7-09bc-41b8-adb7-aec5349285bc), 2018 |

## Afuera, por ahora

- **Secciones mínimas por circuito y colores de fase y neutro:** lo vigente está en una reglamentación paga (AEA 90364-7-770/771) que no se pudo abrir.
- **Rearme según la SRT argentina:** no apareció un texto propio en una búsqueda corta. Por eso el tema 9 va como criterio y no como obligación.
- **Factor del acero inoxidable en sensores inductivos:** dos fabricantes dan valores distintos.
- **Cadena con límite del 3 %:** circula ese número, pero la guía que se leyó dice 2 %.

## Por dónde empezar

Los que más se parecen a lo que un técnico nuevo toca en sus primeros meses, y tienen la fuente más firme: 1, 2, 11, 12, 16, 19, 22, 25, 26 y 27. Si el resumen muestra un área floja, manda eso.
