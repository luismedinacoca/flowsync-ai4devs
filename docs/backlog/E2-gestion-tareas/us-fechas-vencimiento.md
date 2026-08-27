# FS-118 — Fecha de vencimiento y tareas vencidas

**Identificador:** FS-118
**Épica:** E2 — Gestión de tareas

## Historia

**Como** miembro del equipo, **quiero** poner, cambiar o quitar la fecha de vencimiento de una tarea y ver marcada la que se ha pasado de plazo, **para** reaccionar a lo atrasado sin recordar fechas de memoria.

> Dependencia abierta: los criterios sobre qué día cuenta como vencido entre husos horarios dependen de PA-4 (semántica de la fecha de vencimiento entre husos). Marcados abajo.

## Criterios de aceptación

### Poner y ver la fecha (camino feliz)

**CA-1**
DADO que estoy creando o editando una tarea
CUANDO le asigno una fecha de vencimiento
ENTONCES la tarea queda con esa fecha y se muestra en la lista compartida.

**CA-2**
DADO una tarea con fecha de vencimiento
CUANDO cualquier miembro del equipo mira la lista
ENTONCES ve la fecha de vencimiento de esa tarea.

### Sin fecha

**CA-3**
DADO que creo una tarea sin indicar fecha de vencimiento
CUANDO se guarda
ENTONCES la tarea existe sin fecha y no aparece nunca marcada como vencida.

**CA-4**
DADO una tarea sin fecha de vencimiento
CUANDO la miro en la lista
ENTONCES el hueco de la fecha se muestra vacío (no una fecha por defecto ni "sin fecha" como si fuera un plazo).

### Cambiar y quitar la fecha

**CA-5**
DADO una tarea con fecha de vencimiento
CUANDO cambio la fecha a otra distinta
ENTONCES la tarea pasa a tener la nueva fecha y su condición de vencida se recalcula con esa nueva fecha.

**CA-6**
DADO una tarea con fecha de vencimiento
CUANDO le quito la fecha
ENTONCES la tarea queda sin fecha y deja de estar marcada como vencida.

### Marca de vencida (camino feliz)

**CA-7**
DADO una tarea con fecha de vencimiento ya pasada y que no está terminada
CUANDO cualquier miembro mira la lista
ENTONCES la tarea aparece con una marca visible que la distingue de las no vencidas.

**CA-8**
DADO una tarea cuya fecha de vencimiento es hoy o futura
CUANDO la miro en la lista
ENTONCES no aparece marcada como vencida.

### Interacción con el estado

**CA-9**
DADO una tarea vencida y sin terminar
CUANDO alguien la pasa a estado terminado
ENTONCES deja de aparecer marcada como vencida.

**CA-10**
DADO una tarea con fecha pasada que ya está terminada
CUANDO la miro en la lista
ENTONCES nunca aparece como vencida, aunque su fecha quedara atrás.

**CA-11**
DADO una tarea terminada con fecha ya pasada
CUANDO alguien la reabre a un estado no terminado
ENTONCES vuelve a aparecer marcada como vencida.

### El límite del día / husos horarios — depende de PA-4

**CA-12** _(bloqueado por PA-4)_
DADO una tarea que vence hoy
CUANDO llega el momento en que el día se considera pasado
ENTONCES pasa a estar marcada como vencida según el criterio de día que cierre PA-4 (fecha en zona común vs. instante absoluto). Sin ese criterio, "hoy" es ambiguo entre husos.

**CA-13** _(bloqueado por PA-4)_
DADO una tarea vencida y dos miembros en husos horarios distintos
CUANDO ambos miran la lista a la vez
ENTONCES los dos la ven en el mismo estado de vencida (o no vencida) — nunca uno sí y otro no.

### Fecha en el pasado al crear

**CA-14**
DADO que creo o edito una tarea
CUANDO le pongo una fecha de vencimiento anterior a hoy
ENTONCES el sistema la acepta y la tarea aparece inmediatamente como vencida (no se bloquea la fecha pasada).

### Frescura de la marca

**CA-15**
DADO que otra persona cambia o quita la fecha de una tarea
CUANDO mi lista está abierta
ENTONCES la fecha y la marca de vencida se actualizan sin que yo refresque.
