# FS-142 — Filtrar tareas por estado

**Identificador:** FS-142
**Épica:** E2 — Gestión de tareas

## Historia

**Como** miembro del equipo, **quiero** filtrar la lista por estado, **para** centrarme en lo pendiente sin perderme entre lo ya cerrado.

## Criterios de aceptación

### Filtrar (camino feliz)

**CA-1**
DADO la lista compartida con tareas en varios estados
CUANDO filtro por un estado concreto
ENTONCES la lista muestra solo las tareas en ese estado y oculta el resto.

**CA-2**
DADO que he filtrado por un estado
CUANDO miro la lista
ENTONCES queda visible qué estado estoy filtrando (sé que estoy viendo una vista recortada, no todas las tareas).

### Ver todas

**CA-3**
DADO que tengo un filtro por estado aplicado
CUANDO elijo ver todas
ENTONCES la lista muestra todas las tareas sin importar su estado.

**CA-4**
DADO que abro la lista por primera vez sin tocar el filtro
CUANDO se muestra
ENTONCES veo todas las tareas (el estado por defecto es sin filtrar).

### Filtro sin resultados (distinto de error)

**CA-5**
DADO que ninguna tarea está en el estado que elijo
CUANDO filtro por ese estado
ENTONCES la lista se muestra vacía con un mensaje de que no hay tareas en ese estado — no un error.

### Estado inexistente (error, no lista vacía en silencio)

**CA-6**
DADO que se pide filtrar por un estado que no existe en el conjunto de estados válidos
CUANDO se aplica ese filtro
ENTONCES el sistema avisa del error explícitamente y NO devuelve una lista vacía como si el estado fuera válido pero sin tareas.

**CA-7**
DADO el aviso de estado inexistente
CUANDO lo recibo
ENTONCES la vista sigue siendo utilizable (puedo volver a "ver todas" o elegir un estado válido), no queda rota ni en blanco.

**CA-8**
DADO dos casos — un estado válido sin tareas y un estado que no existe —
CUANDO filtro por cada uno
ENTONCES el primero da lista vacía informada y el segundo da error; nunca se confunden.

### Frescura bajo filtro

**CA-9**
DADO que tengo la lista filtrada por un estado
CUANDO otra persona cambia una tarea de forma que entra o sale de ese estado
ENTONCES mi lista filtrada refleja el cambio sin que yo refresque.

### Combinación con vencidas

**CA-10**
DADO tareas vencidas repartidas en varios estados
CUANDO filtro por un estado
ENTONCES las tareas que salen siguen mostrando su marca de vencida (el filtro por estado no oculta ni altera la marca de FS-118).
