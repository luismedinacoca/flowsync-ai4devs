# FlowSync — PRD del MVP

> Documento de producto. Deriva del alcance consensuado en [`alcance-mvp.md`](./alcance-mvp.md).
> No incluye diseño técnico (modelo de datos, arquitectura, endpoints): eso vive en el diseño técnico, no aquí.
> FlowSync es un caso de estudio (curso), no un producto con cliente real. Se dice en voz alta a propósito.

---

## 1. Problema y contexto

Los equipos remotos pequeños pierden tiempo y duplican trabajo porque nadie ve en qué anda el resto sin interrumpir a alguien.

- **Síntoma diario:** la ronda "¿en qué estás?" se come la mitad de una daily de 15 minutos, y a lo largo del día se repite como pings constantes por chat.
- **Episodio concreto:** dos personas tocaron el mismo módulo la misma semana porque una empezó sin que la otra lo supiera. Dos días perdidos.
- **Causa raíz:** no existe un sitio compartido y fresco donde ver "quién lleva qué" sin preguntar. La reunión y los pings son el síntoma, no la causa.

**Honestidad de alcance:** la daily no desaparece entera. Desaparece la ronda de "¿en qué estás?". La parte de bloqueos y dependencias sigue existiendo y este MVP no la resuelve.

**Contexto de uso:** equipos de 3 a 10 personas, repartidos en varios husos horarios, que hoy conviven con un gestor de tareas pesado y una daily por videollamada. El caso principal es "llego por la mañana o vuelvo de una reunión y veo qué se ha movido".

---

## 2. Usuarios y jobs-to-be-done

**Usuarios**

- Equipos remotos pequeños de **3 a 10 personas**, en varios husos horarios.
- **Roles planos:** todos ven y editan lo mismo. Sin jerarquía de permisos en el MVP.
- **Quién cobra el valor:** los pares entre sí, no un lead. No hay reporte hacia arriba. Duele a los dos devs que descubren tarde que iban a lo mismo, y al que interrumpe a otro para preguntar.
- **Primer usuario concreto (caso de estudio):** equipo de 6 personas de producto SaaS, en 3 husos horarios.

**Jobs-to-be-done**

- **JTBD-1** — Cuando llego a trabajar o vuelvo de una reunión, quiero ver de un vistazo qué se ha movido en el equipo, para ponerme al día sin preguntar a nadie.
- **JTBD-2** — Cuando voy a elegir mi siguiente tarea, quiero saber qué está libre y qué ya está tocando otra persona, para no duplicar trabajo.
- **JTBD-3** — Cuando empiezo, avanzo o termino algo, quiero registrar el estado en segundos, para que el resto lo vea sin que yo tenga que avisar.
- **JTBD-4** — Cuando quiero centrarme en lo pendiente, quiero acotar la lista por estado, para no perderme entre lo ya cerrado.
- **JTBD-5** — Cuando reviso la lista, quiero ver qué se ha pasado de plazo, para reaccionar sin tener que recordar fechas de memoria.

---

## 3. Propuesta de valor

Un espacio único compartido donde cada persona teclea en segundos la tarea que lleva, y todo el equipo ve de un vistazo qué se ha movido — sin refrescar, sin preguntar, sin reunión.

- **Sustituye al gestor de tareas, no convive con él.** FlowSync crea las tareas; no lee las de otro sitio. Convivir exigiría doble actualización, que es como muere esta categoría de producto.
- **"Tiempo real" = frescura de la tarea:** ver los cambios de estado sin refrescar ni preguntar. No es chat, ni videollamada, ni co-edición.
- **Es frescura, no presencia:** el estado es de la tarea, no de la persona. Nada de "quién está conectado ahora". Eso es vigilancia y se rechaza a propósito.
- **La señal es un resumen que espera, no un aviso que interrumpe:** sin notificaciones push.
- **Por qué se sostiene:** quien escribe cobra en el momento. Esa misma lista es su cola de trabajo: la mira para decidir qué coge y, de paso, deja de recibir interrupciones.
- **La decisión que cambia:** no empezar algo que otra persona ya está tocando, y elegir lo siguiente sabiendo qué está libre.
- **"Menos rollo que Jira":** crear una tarea y cambiarle el estado en segundos, sin flujos de configuración ni campos obligatorios más allá del título.

---

## 4. Alcance / Fuera de alcance

El objeto central es la **tarea**. Una sola. Nada de proyecto, equipo, épica o sprint. Una tarea lleva: **título, responsable, estado y fecha de vencimiento**.

**En alcance (IN)**

1. Acceso al espacio único (autenticación ya existente en el repo, se reutiliza tal cual).
2. Crear una tarea en segundos: título, responsable, estado, vencimiento. Solo el título es obligatorio.
3. Cambiar el estado de una tarea en dos clics sobre la lista ya abierta.
4. Editar y borrar tarea, incluido reasignar responsable (etiqueta plana; todos editan todo).
5. Lista compartida del equipo, con marca visible de lo vencido.
6. Filtrar la lista por estado.
7. Ver los cambios de estado sin refrescar ni preguntar (frescura de la tarea).

Esto forma el bucle completo, punta a punta: llego → veo qué se movió → filtro → elijo lo libre → creo/actualizo la mía → otro par lo ve sin que yo le avise. Vertical fina y usable. Se prefiere una capability terminada a tres a medias.

**Fuera de alcance (OUT)** — regla: si algo no ayuda a que el estado esté fresco y visible sin preguntar, queda fuera.

- Entidad "equipo", multi-equipo, multi-tenant. Un espacio único basta para ≤10 personas.
- Proyectos, épicas, subtareas, jerarquía de tareas.
- Permisos y roles.
- Sprints, estimaciones, story points, velocity, backlog priorizado, informes.
- Chat, videollamada, co-edición, comentarios.
- Bloqueos y dependencias.
- Integraciones (Git/PRs, CI, calendario) y derivación automática de estado.
- Notificaciones push / avisos.
- Presencia de personas, "quién está conectado", indicadores de actividad.
- Vistas kanban, tableros, agrupaciones, ordenaciones, búsqueda, etiquetas, prioridades.

**Tensión resuelta:** "responsable" es una etiqueta plana de "quién la lleva" (pull, no push). Sin bandeja de "tareas que me han echado" y sin aviso. Si aparece esa bandeja, hemos vuelto a Jira.

---

## 5. Épicas del MVP

- **E1 — Cuentas y acceso.** Entrar al espacio único compartido: registro, inicio y cierre de sesión, e identidad del usuario. (Reutiliza la autenticación existente.)
- **E2 — Gestión de tareas.** Crear, ver, editar, cambiar de estado, reasignar y borrar tareas, con vencimiento y filtro por estado.
- **E3 — Actividad del equipo.** La lista compartida que se mantiene fresca sin refrescar ni preguntar, con marca de lo vencido.

---

## 6. Requisitos funcionales (a nivel producto)

_El qué debe hacer el sistema. No incluye endpoints, tablas ni modelo de datos._

**E1 — Cuentas y acceso**

- **RF-1** — El sistema debe permitir a una persona registrarse con sus credenciales y crear su cuenta.
- **RF-2** — El sistema debe permitir a una persona registrada iniciar sesión y acceder al espacio compartido.
- **RF-3** — El sistema debe permitir cerrar sesión.
- **RF-4** — El sistema debe restringir el acceso a las tareas a las personas autenticadas.
- **RF-5** — El sistema debe identificar en cada tarea a la persona que la lleva por un nombre legible por el resto del equipo.

**E2 — Gestión de tareas**

- **RF-6** — El sistema debe permitir crear una tarea indicando únicamente un título obligatorio.
- **RF-7** — El sistema debe permitir, al crear o editar una tarea, fijar opcionalmente responsable, estado y fecha de vencimiento.
- **RF-8** — El sistema debe asignar a toda tarea nueva un estado inicial por defecto sin pedir intervención del usuario.
- **RF-9** — El sistema debe ofrecer un conjunto fijo y cerrado de estados posibles para una tarea. `[SUPUESTO]` Se propone: Pendiente, En curso, Hecha.
- **RF-10** — El sistema debe permitir cambiar el estado de una tarea desde la lista ya abierta, en un máximo de dos clics y sin abrir un formulario aparte.
- **RF-11** — El sistema debe permitir editar el título, el responsable y la fecha de vencimiento de cualquier tarea.
- **RF-12** — El sistema debe permitir reasignar el responsable de una tarea a cualquier miembro del equipo, sin generar aviso ni bandeja para el nuevo responsable.
- **RF-13** — El sistema debe permitir borrar cualquier tarea.
- **RF-14** — El sistema debe permitir a cualquier miembro del equipo editar, cambiar de estado, reasignar o borrar cualquier tarea, sin distinción de permisos.
- **RF-15** — El sistema debe permitir filtrar la lista por estado, incluyendo la opción de ver todas.
- **RF-16** — El sistema debe permitir crear una tarea sin responsable asignado.

**E3 — Actividad del equipo**

- **RF-17** — El sistema debe mostrar una única lista compartida con todas las tareas del equipo.
- **RF-18** — El sistema debe mostrar en cada tarea su título, responsable, estado y fecha de vencimiento.
- **RF-19** — El sistema debe marcar de forma visualmente distinta las tareas cuya fecha de vencimiento ya ha pasado y no están terminadas.
- **RF-20** — El sistema debe reflejar en la lista los cambios hechos por otras personas (creación, cambio de estado, edición, reasignación, borrado) sin que el usuario tenga que refrescar la página ni realizar ninguna acción.
- **RF-21** — El sistema no debe interrumpir al usuario con notificaciones push ni avisos al producirse un cambio; la actualización de la lista es la única señal.

---

## 7. Requisitos no funcionales

- **RNF-1 — Frescura.** Un cambio de estado hecho por una persona debe verse reflejado en la lista de los demás en un plazo breve sin intervención. `[SUPUESTO]` Objetivo: ≤ 5 s en condiciones normales de red.
- **RNF-2 — Fricción de escritura.** Crear una tarea o cambiarle el estado no debe exigir más campos obligatorios que el título ni pasos de configuración. Cambio de estado en ≤ 2 clics.
- **RNF-3 — Usabilidad.** Un usuario nuevo debe poder crear su primera tarea sin instrucciones ni onboarding.
- **RNF-4 — Consistencia.** Dos usuarios que miran la lista a la vez deben ver el mismo estado de cada tarea una vez propagado el cambio; no deben quedar estados divergentes de forma permanente.
- **RNF-5 — Zonas horarias.** Las fechas de vencimiento y la marca de "vencida" deben ser coherentes para miembros en husos distintos. `[SUPUESTO]` Se decide el criterio (fecha sin hora en zona local vs. instante absoluto) en diseño; el MVP no puede quedar ambiguo aquí.
- **RNF-6 — Escala.** El sistema debe funcionar con fluidez para un equipo de hasta 10 personas y el volumen de tareas que ese equipo genera. `[SUPUESTO]` No se optimiza para volúmenes mayores.
- **RNF-7 — Seguridad de acceso.** Solo personas autenticadas acceden a las tareas; una sesión cerrada no debe poder seguir operando.
- **RNF-8 — Disponibilidad.** Objetivo de caso de estudio, no de producción. No se comprometen SLAs.
- **RNF-9 — Idioma.** La interfaz y los mensajes de error se presentan en castellano.

---

## 8. Restricciones

- **Stack fijado.** Backend AdonisJS 7; frontend React 19. No se cambia el stack para este MVP.
- **Autenticación ya existe.** El repo ya provee registro, login, perfil y logout. E1 se apoya en lo existente; no se rehace ni se amplía con roles/permisos.
- **Un solo espacio compartido.** No hay multi-tenant ni entidad "equipo": todos los usuarios del despliegue comparten la misma lista.
- **Sin integraciones externas.** El estado lo teclea la persona; no se deriva de Git, CI ni calendario.
- **Sin notificaciones push.** La única señal es la actualización de la lista.
- **Caso de estudio.** Sin datos de cliente real ni requisitos de cumplimiento (GDPR, auditoría) más allá de lo razonable para un ejercicio de curso.

---

## 9. Métricas de éxito

**Métrica primaria (criterio de aceptación del MVP)**

- **M-1** — Tras una semana de uso real, el equipo cancela la ronda de "¿en qué estás?" de la daily y nadie pide que vuelva. Si la siguen haciendo igual, el MVP no funcionó.

**Métricas de apoyo**

- **M-2 — Adopción de escritura.** `[SUPUESTO]` ≥ 80 % de los miembros activos crean o actualizan al menos una tarea por día laborable. (Si solo escriben unos pocos, la lista no representa al equipo y la frescura no existe.)
- **M-3 — Frescura efectiva. `[NO MEDIBLE POR EL PRODUCTO]`** Esta métrica pretendía medir la mediana del tiempo entre "empiezo una tarea" y "su estado está reflejado". No se puede medir con este alcance: el momento en que alguien empieza una tarea de verdad ocurre fuera del sistema, y el propio MVP renuncia por diseño a rastrear actividad o presencia (ver NO-alcance). El sistema solo conoce cuándo se tecleó el cambio, no cuándo empezó el trabajo, así que cualquier cifra sería latencia de UI disfrazada de frescura. Se declara sin sustituto: el riesgo #1 se vigila con M-2 (adopción de escritura), no con esta.
- **M-4 — Reducción de interrupciones.** `[SUPUESTO]` Caída autopercibida de los pings "¿en qué estás / cómo va X?" respecto a la línea base previa, recogida en una encuesta corta al equipo.
- **M-5 — Duplicación evitada.** Cero episodios reportados de dos personas empezando el mismo trabajo sin saberlo durante el periodo de prueba.

**Riesgo #1 vinculado a las métricas:** si la información se queda vieja, el producto pierde el sentido. M-2 es la señal temprana de que ese riesgo se está materializando antes de llegar a M-1.

---

## 10. Puntos abiertos

Hallazgos de la revisión que no son un fallo cerrable de un plumazo: o son decisiones de producto (qué se ve, en qué orden, con qué lente, cuánto de algo) que no se deciden en treinta segundos, o son cosas subsanables durante la construcción. Ninguno mueve la **fecha de vencimiento** ni el **filtrado por estado** fuera del alcance: ambos siguen dentro de E2; lo que aquí se discute es cómo se concretan.

**Decisiones de producto**

- **PA-1 — ¿FlowSync sustituye de verdad al gestor de tareas actual?** La propuesta de valor asume que el equipo abandona su gestor pesado y teclea aquí; si conviven, hay doble actualización y la lista se queda vieja. Es la hipótesis central y hoy no está marcada como supuesto ni la mide ninguna métrica. _Para decidir:_ marcarla como supuesto explícito y definir cómo se comprueba la migración en el piloto (¿el equipo dejó de usar el otro gestor durante la semana de prueba, sí o no?).
- **PA-2 — ¿La frescura sin refrescar cubre solo el estado o toda mutación?** El alcance y la propuesta de valor prometen "ver los cambios de estado sin refrescar"; RF-20 lo amplió a creación, edición, reasignación y borrado. Es "cuánto realtime" = decisión de coste y alcance, no un detalle. _Para decidir:_ elegir el conjunto mínimo de cambios que deben propagarse solos y por qué; el resto puede requerir refresco explícito sin romper la propuesta.
- **PA-3 — Estados de la tarea (RF-9).** Se propuso Pendiente / En curso / Hecha como supuesto. El conjunto define qué significa "libre", "vencida" (RF-19) y el estado inicial (RF-8). _Para decidir:_ validar el set con el equipo piloto; cerrarlo antes de construir porque RF-19 depende de qué estado cuenta como "terminada".
- **PA-4 — Semántica de la fecha de vencimiento entre husos.** La fecha de vencimiento **se queda dentro de E2**; lo abierto es qué significa "vencida" cuando el equipo está en 3 husos: ¿fecha local de cada quien, del creador, o instante absoluto? Sin cerrarlo, un dev ve una tarea vencida y otro no, lo que choca con RNF-4 (consistencia). _Para decidir:_ elegir criterio (fecha sin hora en zona común vs. instante absoluto) y reflejarlo en cómo se muestra la marca de vencido.
- **PA-5 — Objetivo de latencia de frescura (RNF-1).** El ≤ 5 s es un número puesto sin criterio; separa arquitecturas distintas. _Para decidir:_ fijar un umbral que el equipo perciba como "en vivo" y defenderlo, o declarar que basta con "al reabrir/enfocar la lista".
- **PA-6 — ¿Registro abierto o cerrado al espacio único?** Con un solo espacio compartido, cualquiera que se registre entra a la lista del equipo (RF-4 vs. "un solo espacio"). No hay RF de invitación ni allowlist. _Para decidir:_ definir cómo entra alguien al espacio (invitación, dominio de correo, alta manual) o declarar explícitamente que en el caso de estudio el registro es abierto y asumido.
- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea sin responsable, pero el producto es "quién lleva qué"; una tarea huérfana es ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se exige responsable al crear, o se acota qué hace una tarea sin dueño en la lista y en el filtro.
- **PA-8 — Filtro "ver todas" (RF-15).** El filtrado por estado **se queda dentro de E2**; lo abierto es si "ver todas" y filtrar por estado es el único corte o si empieza a pedir agrupaciones/orden (que el NO-alcance rechaza). _Para decidir:_ confirmar que el único consumo del MVP es filtrar por estado y no dejar que crezca.

**Subsanable durante la construcción**

- **PA-9 — "Dos clics" sin secuencia definida (RF-10, RNF-2).** "Dos clics" se repite pero no se define desde dónde ni si incluye confirmación, así que no es testable como está. _Para decidir:_ especificar la secuencia exacta de cambio de estado al diseñar la interacción y hacerla el criterio de aceptación.
- **PA-10 — Métricas de éxito débiles (M-1, M-4, M-5).** M-1 se observa fuera del producto y es n=1 sin control; M-4 pide una caída "respecto a línea base previa" que nunca se captura; M-5 mide una ausencia (duplicación que no pasó), no falsable barato. _Para decidir:_ capturar la línea base de pings antes del piloto, asumir M-1 como criterio cualitativo declarado (no métrica instrumentada), y definir cómo se reporta un episodio de duplicación evitada.
