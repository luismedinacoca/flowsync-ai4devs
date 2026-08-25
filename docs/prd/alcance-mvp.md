# FlowSync — Alcance del MVP

> Documento de alcance consensuado. Base para el PRD. **Aún no es el PRD.**
> Estado: acordado. No modificar sin renegociar el alcance.

FlowSync es un caso de estudio (curso), no un producto con cliente real. Se dice en voz alta a propósito.

---

## 1. Problema

Los equipos remotos pequeños pierden tiempo y duplican trabajo porque nadie ve en qué anda el resto sin interrumpir a alguien.

- **Síntoma diario:** la ronda "¿en qué estás?" se come la mitad de una daily de 15 minutos, y a lo largo del día se repite como pings constantes por Slack/chat.
- **Episodio concreto:** dos personas tocaron el mismo módulo la misma semana porque una empezó sin que la otra lo supiera. Dos días perdidos.
- **Causa raíz:** no existe un sitio compartido y fresco donde ver "quién lleva qué" sin preguntar. La reunión y los pings son el síntoma, no la causa.

**Honestidad de alcance:** la daily no desaparece entera. Desaparece la ronda de "¿en qué estás?". La parte de bloqueos sigue existiendo y este MVP no la resuelve.

---

## 2. Usuarios

- Equipos remotos pequeños de **3 a 10 personas**, repartidos en varios husos horarios.
- **Roles planos:** en el MVP todos ven y editan lo mismo. Sin jerarquía de permisos.
- **Quién cobra el valor:** los pares entre sí, no un lead. No hay reporte hacia arriba; a un manager le daría igual. Duele a los dos devs que descubren tarde que iban a lo mismo, y al que interrumpe a otro para preguntar.
- **Primer usuario concreto (caso de estudio):** equipo de 6 personas de producto SaaS, en 3 husos horarios, que hoy usa un gestor de tareas pesado y una daily de 15 minutos por videollamada.

---

## 3. Propuesta de valor

Un espacio único compartido donde cada persona teclea en segundos (dos clics) la tarea que lleva, y todo el equipo ve de un vistazo qué se ha movido — sin refrescar, sin preguntar, sin reunión.

- **Sustituye al gestor de tareas, no convive con él.** FlowSync crea las tareas; no lee las de otro sitio. Convivir exigiría doble actualización, que es como muere esta categoría de producto.
- **"Tiempo real" = frescura de la tarea:** ver los cambios de estado sin refrescar ni preguntar. No es chat, ni videollamada, ni co-edición.
- **Es frescura, no presencia:** el estado es de la TAREA, no de la persona. Nada de "quién está conectado ahora". Eso es vigilancia y se rechaza a propósito.
- **La señal es un resumen que espera, no un aviso que interrumpe:** el caso es "llego por la mañana o vuelvo de una reunión y veo qué se ha movido". Sin notificaciones push.
- **Por qué se sostiene:** quien escribe cobra en el momento. Esa misma lista es su cola de trabajo: la mira para decidir qué coge y, de paso, deja de recibir interrupciones preguntándole cómo va. Si el beneficio fuera solo para los demás, no lo escribiría.
- **La decisión que cambia:** no empezar algo que otra persona ya está tocando, y elegir lo siguiente sabiendo qué está libre. Si la única respuesta fuera "sentirse informado", el tiempo real no valdría lo que cuesta.
- **"Menos rollo que Jira" =** crear una tarea y cambiarle el estado en segundos, sin flujos de configuración ni campos obligatorios.

---

## 4. Alcance (IN)

El objeto central es la **tarea**. Una sola. Nada de proyecto, equipo, épica o sprint. Una tarea lleva: **título, responsable, estado y fecha de vencimiento** (la fecha, para ver de un vistazo qué se ha pasado de plazo).

1. **Acceso al espacio único** — autenticación. Ya existe en el repo (signup / login / profile / logout) y se reutiliza tal cual.
2. **Crear una tarea en segundos** — título, responsable, estado, vencimiento. Sin campos obligatorios más allá del título. Sin flujo de configuración.
3. **Cambiar el estado de una tarea** en dos clics sobre la lista ya abierta.
4. **Editar y borrar tarea** — incluido reasignar responsable (etiqueta plana; todos editan todo).
5. **Lista compartida del equipo**, con marca visible de lo vencido.
6. **Filtrar la lista por estado**, para centrarse en lo pendiente.
7. **Ver los cambios de estado sin refrescar ni preguntar** (frescura de la tarea).

Esto forma el bucle completo, punta a punta: llego → veo qué se movió → filtro → elijo lo que está libre → creo/actualizo la mía → otro par lo ve sin que yo le avise. Una vertical fina y usable, no el andamiaje amplio de un producto. Se prefiere una capability terminada a tres a medias.

**Nota de tensión (a cerrar en el PRD):** "responsable" permite poner a otra persona en una tarea. En el MVP se trata como una etiqueta plana de "quién la lleva", no como asignación de trabajo (pull, no push): sin bandeja de "tareas que me han echado" y sin aviso. Si aparece esa bandeja, hemos vuelto a Jira.

---

## 5. NO-alcance (OUT)

Cada exclusión lleva su justificación. Regla que separa IN de OUT: si algo no ayuda a que el estado esté **fresco y visible sin preguntar**, queda fuera. Todo lo OUT o sube la fricción de escribir (mata la frescura, que es el riesgo #1), o convierte FlowSync en el Jira del que huimos, o valida algo distinto de la hipótesis central.

**Estructura / organización**

- **Entidad "equipo", multi-equipo, personas en varios equipos.** Un espacio único basta para ≤10 personas. Multi-tenant es coste grande que no valida el riesgo #1. Se anota como supuesto, no se construye.
- **Proyectos, épicas, subtareas, jerarquía de tareas.** Una lista plana responde "quién está en qué". Anidar es la complejidad de Jira que se rechaza por diseño.
- **Permisos y roles.** Equipo plano de ≤10 que ya confía entre sí; los permisos resuelven un problema que este usuario no tiene.

**Ritual de gestión**

- **Sprints, estimaciones, story points, velocity, backlog priorizado, informes.** Un equipo que necesita esto no es el usuario. Cada campo obligatorio sube la fricción y mata la actualización.

**Colaboración pesada**

- **Chat, videollamada, co-edición del mismo documento, comentarios.** "Tiempo real" aquí es solo ver cambios de estado. Slack ya existe; no se compite con él.
- **Bloqueos y dependencias.** La parte de bloqueos de la daily sigue; este MVP no la resuelve. Meterla diluye el foco.

**Automatización / integraciones**

- **Derivar el estado de Git/PRs, CI o calendario.** Es otro producto: OAuth de terceros, webhooks, mapeos. El estado lo teclea la persona que hace la tarea. Integrar ahora son meses para no validar la hipótesis central.
- **Notificaciones push / avisos.** La señal es "resumen que espera", no "aviso que interrumpe". Push contradice la propuesta.

**Vigilancia**

- **Presencia de personas, "quién está conectado", indicadores de actividad.** Rechazado a propósito: es vigilancia. El estado es de la tarea, no de la persona.

**Consumo avanzado**

- **Vistas kanban, tableros, agrupaciones, ordenaciones, búsqueda, etiquetas, prioridades.** El único consumo pedido es filtrar por estado. Lo demás es andamiaje amplio; se prefiere una capability terminada.

---

## Riesgo #1 y criterio de éxito

- **Riesgo #1 (asumido, a validar):** si la información se queda vieja, el producto pierde el sentido. La mitigación es que actualizar cueste dos clics y cero decisiones (sin sprint, sin estimación, sin campos obligatorios) — no obligar ni recordar ni penalizar. El recorrido se diseña alrededor de esa fricción, no al revés.
- **Éxito para el usuario:** dejar de hacer la ronda de "¿en qué estás?" de la daily porque el estado del equipo se ve de un vistazo.
- **Criterio a una semana de uso real:** que el equipo cancele esa ronda y nadie pida que vuelva. Si la siguen haciendo igual, no funcionó.
