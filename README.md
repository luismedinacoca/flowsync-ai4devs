# FlowSync

Proyecto de práctica del curso: gestión de tareas en equipo. API en AdonisJS 7 (`backend/`) + frontend en React 19 + Vite (`frontend/`).

## Empezar

```bash
git clone https://github.com/LIDR-academy/flowsync-ai4devs.git
cd flowsync-ai4devs
git checkout s2/start   # o la rama del módulo que estés cursando (te la indica el prework)
```

> Si el `clone` falla, avisa a tu TA.

## Arrancar la app

El repo trae un `Makefile` con los atajos de desarrollo (nace en el Módulo 1). Con dos comandos tienes todo en marcha:

```bash
make setup   # solo la primera vez: instala deps, crea los .env y migra
make start   # levanta backend (:3333) y frontend (:5173) a la vez
```

`make start` arranca los dos servidores juntos; `Ctrl-C` los para. `make help` lista todos los targets.

- Backend en `http://localhost:3333`.
- Frontend en `http://localhost:5173`. Apunta al backend por defecto; para cambiarlo, ajusta `VITE_API_URL` en `frontend/.env`.

> ¿Prefieres arrancar a mano, sin `make`? Los pasos por servidor (`npm install`, `.env`, migraciones, `npm run dev`) están en el Módulo 1 del asíncrono del curso.

Las instrucciones completas de prework (checklist + priming) están en el asíncrono del curso.


---


## Prompt 06:

> Ahora cambia de sombrero: sé un revisor de producto adversarial. Lee el PRD que acabas
de escribir y atácalo. ¿Qué requisitos son ambiguos o no testables? ¿Qué supuesto, si es
falso, tumba el MVP entero? ¿Dónde hay scope creep escondido? ¿Qué métrica de éxito no
se puede medir de verdad? Prioriza por riesgo

```
## Sombrero adversarial. Ataque priorizado por riesgo.

  Riesgo TUMBA-MVP (supuesto falso = producto muerto)

  1. "Sustituye al gestor de tareas" es supuesto no marcado y es el asesino.
  PRD asume equipo abandona su gestor pesado y teclea en FlowSync. Si falso → doble
  actualización → nadie escribe → lista vieja → M-1 falla. No hay [SUPUESTO] sobre esto, es
  LA hipótesis. Ningún RF ni métrica prueba migración real. M-2 (adopción escritura) mide el
  efecto, no la causa. Falta métrica: "¿el equipo dejó de usar el otro gestor?".

  2. Frescura sin refrescar (RF-20) escondida como "producto", es diseño técnico duro.
  "Reflejar cambios sin refrescar ni acción" = polling o realtime (WebSocket/SSE). PRD dice
  no incluye diseño técnico, pero RF-20 + RNF-1 (≤5s) obliga infra realtime que el stack
  actual no tiene montada. Riesgo alto: capability más cara del MVP disfrazada de una línea.
  Si se degrada a "refresca al abrir/cambiar de pestaña", muere propuesta de valor central.

  Requisitos ambiguos / no testables

  RF-10 "dos clics" — no testable sin definir clic-cero.
  ¿Dos clics desde dónde? Abrir dropdown (1) + elegir (2) = 2, pero si hay confirmación = 3.
  "Dos clics" repetido en RF-10, RNF-2, alcance, pero nunca define secuencia exacta. No
  falsable como está.

  RF-19 "no están terminadas" — depende de RF-9 sin cerrar.
  "Vencida = fecha pasada Y no terminada". Pero estados son [SUPUESTO]. Si "Hecha" cambia o
  hay estado intermedio, definición de vencida flota. RF-19 no testable hasta cerrar RF-9.

  RNF-5 zona horaria — ambigüedad reconocida pero NO resuelta.
  Dijiste tú mismo "el MVP no puede quedar ambiguo aquí" y lo dejaste ambiguo. Equipo en 3
  husos: tarea vence "27 ago" — ¿local de quién? Un dev la ve vencida, otro no. Rompe RNF-4
  (consistencia) directamente. Esto NO es diferible a diseño: es decisión de producto.
  Bloqueante.

  RNF-1 "plazo breve" + [SUPUESTO] ≤5s — número inventado sin criterio.
  5s vs 30s cambia arquitectura. Si es supuesto blando, no debería fijar RNF. O lo defiendes
  o lo quitas.

  RF-4 "restringir acceso a personas autenticadas" — choca con espacio único.
  Cualquier autenticado ve TODO (un solo espacio, sin equipos). Entonces cualquiera que se
  registre entra a la lista del equipo. ¿Registro abierto? No hay RF de
  invitación/allowlist. Agujero: en caso de estudio da igual, pero PRD no lo dice → ambiguo.

  Scope creep escondido

  husos: tarea vence "27 ago" — ¿local de quién? Un dev la ve vencida, otro no. Rompe RNF-4
  (consistencia) directamente. Esto NO es diferible a diseño: es decisión de producto.
  Bloqueante.

  RNF-1 "plazo breve" + [SUPUESTO] ≤5s — número inventado sin criterio.
  5s vs 30s cambia arquitectura. Si es supuesto blando, no debería fijar RNF. O lo defiendes
  o lo quitas.

  RF-4 "restringir acceso a personas autenticadas" — choca con espacio único.
  Cualquier autenticado ve TODO (un solo espacio, sin equipos). Entonces cualquiera que se
  registre entra a la lista del equipo. ¿Registro abierto? No hay RF de
  invitación/allowlist. Agujero: en caso de estudio da igual, pero PRD no lo dice → ambiguo.

  Scope creep escondido

  RF-20 "edición, reasignación, borrado" en realtime.
  Alcance IN dice "ver cambios de ESTADO sin refrescar" (punto 7, propuesta valor). RF-20
  amplió a creación+edición+reasignación+borrado en tiempo real. Eso es más que lo
  consensuado. El alcance solo prometió frescura de estado. Creep.

  RF-16 (crear sin responsable) — contradice narrativa.
  Producto es "quién lleva qué". Tarea sin responsable = tarea huérfana en la lista = ruido
  que nadie ve como suyo. No estaba en alcance. ¿Backlog encubierto? Justo lo que OUT
  rechaza ("backlog priorizado"). Creep pequeño pero filosóficamente contrario.

  RF-15 "ver todas" — filtro implícito por nada.
  Menor, pero "todas" + por-estado empieza a oler a vistas. Vigilar que no crezca.

  Métricas no medibles de verdad

  M-1 (primaria) — no instrumentable por el producto.
  "Cancelan la ronda y nadie pide que vuelva" se mide observando la daily, no FlowSync.
  Depende de un solo equipo de 6 (caso estudio), una semana, autoinforme. n=1, sin grupo
  control. No es métrica, es anécdota. Válida como criterio cualitativo pero no como éxito
  medible.

  M-4 "caída autopercibida de pings" — sin línea base.
  "Respecto a línea base previa" pero nunca se capturó la línea base. Si no mides pings
  ANTES, no hay delta. Requisito faltante: medir baseline pre-piloto.

  M-3 "empiezo tarea → estado reflejado ≤1min" — no observable.
  "Empiezo una tarea" ocurre en la cabeza del dev, fuera del sistema. FlowSync solo ve
  cuándo tecleó, no cuándo empezó de verdad. Mide latencia de UI, no lo que dice medir.

  M-5 "cero episodios de duplicación" — no falsable barato.
  Detectar duplicación evitada requiere que alguien reporte lo que NO pasó. Ausencia de
  evidencia. Cero puede significar "funcionó" o "nadie miró".

  Top-3 a arreglar antes de construir

  1. RNF-5 husos horarios — decidir criterio de "vencida" ahora. Bloquea RF-19 y RNF-4.
  2. Marcar "sustituye al gestor" como [SUPUESTO] central + métrica de migración — es el
  riesgo que tumba todo, hoy no se mide.
  3. Cerrar RF-20 vs alcance — ¿realtime solo de estado, o de todo? Define coste real del
  MVP y evita creep.
```

## Prompt 06b:

> De tus hallazgos acepto uno y el resto van a puntos abiertos.
Acepto el que sea una CONTRADICCIÓN INTERNA del documento: donde el PRD se pide
a sí mismo algo que él mismo prohíbe, o promete algo que su propio alcance impide
cumplir. Eso es un fallo mío, no una opinión discutible, y se arregla en un párrafo. Aplícalo, yresuélvelo por el lado honesto: si algo no se puede medir o no se puede cumplir, se declara
así, sin maquillarlo ni inventarle una mitigación de adorno.
Los que sean decisiones de producto —qué se ve, en qué orden, con qué lente, cuánto de
algo— no se deciden en treinta segundos delante de una clase. Pásalos a la sección de
puntos abiertos, cada uno con tu argumento resumido y con lo que haría falta para decidirlo.
Los que tú mismo marcas como subsanables durante la construcción, a puntos abiertos
también.
Dos cosas NO se tocan, aunque las hayas cuestionado bien: la fecha de vencimiento y el
filtrado por estado se quedan DENTRO del alcance y bajo la épica E2. Si algún hallazgo
tuyo los ataca, va a puntos abiertos, nunca al NO-alcance.
Actualiza docs/prd/flowsync-mvp.md con eso y nada más. No reescribas secciones que
ningún hallazgo toque.

```
Uno aceptado = contradicción interna. Es M-3: el PRD se pide medir "tiempo entre empiezo 
  una tarea y su estado reflejado", pero el propio alcance (OUT: sin indicadores de
  actividad; el estado lo teclea la persona) le impide observar cuándo alguien empieza algo
  de verdad. El sistema solo ve cuándo tecleó. Métrica que el propio alcance hace imposible.
  Se declara honesto, sin proxy de adorno.

  Resto → puntos abiertos. Leo sección 9 y cola exactas.

  Read 1 file (ctrl+o to expand)

⏺ Update(docs/prd/flowsync-mvp.md)
  ⎿  Added 1 line, removed 1 line
      164  **Métricas de apoyo**
      165  
      166  - **M-2 — Adopción de escritura.** `[SUPUESTO]` ≥ 80 % de los miembros act
           ivos crean o actualizan al menos una tarea por día laborable. (Si solo esc
           riben unos pocos, la lista no representa al equipo y la frescura no existe
           .)
      167 -- **M-3 — Frescura efectiva.** `[SUPUESTO]` Mediana del tiempo entre "empi
          -ezo una tarea" y "su estado está reflejado" ≤ 1 min. Mide que la fricción 
          -de escritura no mata la actualización (riesgo #1).                        
      167 +- **M-3 — Frescura efectiva. `[NO MEDIBLE POR EL PRODUCTO]`** Esta métrica
          + pretendía medir la mediana del tiempo entre "empiezo una tarea" y "su est
          +ado está reflejado". No se puede medir con este alcance: el momento en que
          + alguien empieza una tarea de verdad ocurre fuera del sistema, y el propio
          + MVP renuncia por diseño a rastrear actividad o presencia (ver NO-alcance)
          +. El sistema solo conoce cuándo se tecleó el cambio, no cuándo empezó el t
          +rabajo, así que cualquier cifra sería latencia de UI disfrazada de frescur
          +a. Se declara sin sustituto: el riesgo #1 se vigila con M-2 (adopción de e
          +scritura), no con esta.                                                   
      168  - **M-4 — Reducción de interrupciones.** `[SUPUESTO]` Caída autopercibida
           de los pings "¿en qué estás / cómo va X?" respecto a la línea base previa,
            recogida en una encuesta corta al equipo.
      169  - **M-5 — Duplicación evitada.** Cero episodios reportados de dos personas
            empezando el mismo trabajo sin saberlo durante el periodo de prueba.
      170  

⏺ Update(docs/prd/flowsync-mvp.md)
  ⎿  Added 23 lines, removed 1 line
      168  - **M-4 — Reducción de interrupciones.** `[SUPUESTO]` Caída autopercibida 
           de los pings "¿en qué estás / cómo va X?" respecto a la línea base previa,
            recogida en una encuesta corta al equipo.
      169  - **M-5 — Duplicación evitada.** Cero episodios reportados de dos personas
            empezando el mismo trabajo sin saberlo durante el periodo de prueba.
      170  
      171 -**Riesgo #1 vinculado a las métricas:** si la información se queda vieja, 
          -el producto pierde el sentido. M-2 y M-3 son las señales tempranas de que 
          -ese riesgo se está materializando antes de llegar a M-1.                  
      171 +**Riesgo #1 vinculado a las métricas:** si la información se queda vieja, 
          +el producto pierde el sentido. M-2 es la señal temprana de que ese riesgo 
          +se está materializando antes de llegar a M-1.                             
      172 +                                                                          
      173 +---                                                                       
      174 +                                                                          
      175 +## 10. Puntos abiertos                                                    
      176 +                                                                          
      177 +Hallazgos de la revisión que no son un fallo cerrable de un plumazo: o son
          + decisiones de producto (qué se ve, en qué orden, con qué lente, cuánto de
          + algo) que no se deciden en treinta segundos, o son cosas subsanables dura
          +nte la construcción. Ninguno mueve la **fecha de vencimiento** ni el **fil
          +trado por estado** fuera del alcance: ambos siguen dentro de E2; lo que aq
          +uí se discute es cómo se concretan.                                       
      178 +                                                                          
      179 +**Decisiones de producto**                                                
      180 +                                                                          
      181 +- **PA-1 — ¿FlowSync sustituye de verdad al gestor de tareas actual?** La 
          +propuesta de valor asume que el equipo abandona su gestor pesado y teclea 
          +aquí; si conviven, hay doble actualización y la lista se queda vieja. Es l
          +a hipótesis central y hoy no está marcada como supuesto ni la mide ninguna
          + métrica. _Para decidir:_ marcarla como supuesto explícito y definir cómo 
          +se comprueba la migración en el piloto (¿el equipo dejó de usar el otro ge
          +stor durante la semana de prueba, sí o no?).                              
      182 +- **PA-2 — ¿La frescura sin refrescar cubre solo el estado o toda mutación
          +?** El alcance y la propuesta de valor prometen "ver los cambios de estado
          + sin refrescar"; RF-20 lo amplió a creación, edición, reasignación y borra
          +do. Es "cuánto realtime" = decisión de coste y alcance, no un detalle. _Pa
          +ra decidir:_ elegir el conjunto mínimo de cambios que deben propagarse sol
          +os y por qué; el resto puede requerir refresco explícito sin romper la pro
          +puesta.                                                                   
      183 +- **PA-3 — Estados de la tarea (RF-9).** Se propuso Pendiente / En curso /
          + Hecha como supuesto. El conjunto define qué significa "libre", "vencida" 
          +(RF-19) y el estado inicial (RF-8). _Para decidir:_ validar el set con el 
          +equipo piloto; cerrarlo antes de construir porque RF-19 depende de qué est
          +ado cuenta como "terminada".                                              
      184 +- **PA-4 — Semántica de la fecha de vencimiento entre husos.** La fecha de
          + vencimiento **se queda dentro de E2**; lo abierto es qué significa "venci
          +da" cuando el equipo está en 3 husos: ¿fecha local de cada quien, del crea
          +dor, o instante absoluto? Sin cerrarlo, un dev ve una tarea vencida y otro
          + no, lo que choca con RNF-4 (consistencia). _Para decidir:_ elegir criteri
          +o (fecha sin hora en zona común vs. instante absoluto) y reflejarlo en cóm
          +o se muestra la marca de vencido.                                         
      185 +- **PA-5 — Objetivo de latencia de frescura (RNF-1).** El ≤ 5 s es un núme
          +ro puesto sin criterio; separa arquitecturas distintas. _Para decidir:_ fi
          +jar un umbral que el equipo perciba como "en vivo" y defenderlo, o declara
          +r que basta con "al reabrir/enfocar la lista".                            
      186 +- **PA-6 — ¿Registro abierto o cerrado al espacio único?** Con un solo esp
          +acio compartido, cualquiera que se registre entra a la lista del equipo (R
          +F-4 vs. "un solo espacio"). No hay RF de invitación ni allowlist. _Para de
          +cidir:_ definir cómo entra alguien al espacio (invitación, dominio de corr
          +eo, alta manual) o declarar explícitamente que en el caso de estudio el re
          +gistro es abierto y asumido.                                              
      186 +- **PA-6 — ¿Registro abierto o cerrado al espacio único?** Con un solo esp
          +acio compartido, cualquiera que se registre entra a la lista del equipo (R
          +F-4 vs. "un solo espacio"). No hay RF de invitación ni allowlist. _Para de
          +cidir:_ definir cómo entra alguien al espacio (invitación, dominio de corr
          +eo, alta manual) o declarar explícitamente que en el caso de estudio el re
          +gistro es abierto y asumido.                                              
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
          +acio compartido, cualquiera que se registre entra a la lista del equipo (R
          +F-4 vs. "un solo espacio"). No hay RF de invitación ni allowlist. _Para de
          +cidir:_ definir cómo entra alguien al espacio (invitación, dominio de corr
          +eo, alta manual) o declarar explícitamente que en el caso de estudio el re
          +gistro es abierto y asumido.                                              
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
          +eo, alta manual) o declarar explícitamente que en el caso de estudio el re
          +gistro es abierto y asumido.                                              
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
          +gistro es abierto y asumido.                                              
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
          +exige responsable al crear, o se acota qué hace una tarea sin dueño en la 
          +exige responsable al crear, o se acota qué hace una tarea sin dueño en la 
          +lista y en el filtro.                                                     
      188 +- **PA-8 — Filtro "ver todas" (RF-15).** El filtrado por estado **se queda
          +lista y en el filtro.                                                     
      188 +- **PA-8 — Filtro "ver todas" (RF-15).** El filtrado por estado **se queda
          + dentro de E2**; lo abierto es si "ver todas" y filtrar por estado es el ú
          + dentro de E2**; lo abierto es si "ver todas" y filtrar por estado es el ú
          +nico corte o si empieza a pedir agrupaciones/orden (que el NO-alcance rech
          +aza). _Para decidir:_ confirmar que el único consumo del MVP es filtrar po
          +r estado y no dejar que crezca.                                           
          +aza). _Para decidir:_ confirmar que el único consumo del MVP es filtrar po
          +r estado y no dejar que crezca.                                           
      189 +                                                                          
      190 +**Subsanable durante la construcción**                                    
          +" se repite pero no se define desde dónde ni si incluye confirmación, así 
          +que no es testable como está. _Para decidir:_ especificar la secuencia exa
          +que no es testable como está. _Para decidir:_ especificar la secuencia exa
          +cta de cambio de estado al diseñar la interacción y hacerla el criterio de
          + aceptación.                                                              
      193 +- **PA-10 — Métricas de éxito débiles (M-1, M-4, M-5).** M-1 se observa fu
          +era del producto y es n=1 sin control; M-4 pide una caída "respecto a líne
          +a base previa" que nunca se captura; M-5 mide una ausencia (duplicación qu
          +e no pasó), no falsable barato. _Para decidir:_ capturar la línea base de 
          +pings antes del piloto, asumir M-1 como criterio cualitativo declarado (no
          + métrica instrumentada), y definir cómo se reporta un episodio de duplicac
          +ión evitada.                                                              

⏺ Hecho. Cambios:

  Aceptado (contradicción interna, arreglado en sección 9): M-3 marcada [NO MEDIBLE POR EL 
  PRODUCTO]. Declarada honesta, sin proxy. Línea de cierre del riesgo #1 ya no la cita —
  solo M-2.

  Nueva sección 10 — Puntos abiertos: PA-1…PA-10, cada uno con argumento resumido + qué hace
  falta para decidir.
  - Decisiones producto: PA-1 (sustituir gestor), PA-2 (realtime estado vs todo), PA-3
          +acio compartido, cualquiera que se registre entra a la lista del equipo (R
          +F-4 vs. "un solo espacio"). No hay RF de invitación ni allowlist. _Para de
          +cidir:_ definir cómo entra alguien al espacio (invitación, dominio de corr
          +eo, alta manual) o declarar explícitamente que en el caso de estudio el re
          +gistro es abierto y asumido.                                              
      187 +- **PA-7 — Tareas sin responsable (RF-16).** Se permite crear una tarea si
          +n responsable, pero el producto es "quién lleva qué"; una tarea huérfana e
          +s ruido y roza el backlog que el NO-alcance rechaza. _Para decidir:_ o se 
          +exige responsable al crear, o se acota qué hace una tarea sin dueño en la 
          +lista y en el filtro.                                                     
      188 +- **PA-8 — Filtro "ver todas" (RF-15).** El filtrado por estado **se queda
          + dentro de E2**; lo abierto es si "ver todas" y filtrar por estado es el ú
          +nico corte o si empieza a pedir agrupaciones/orden (que el NO-alcance rech
          +aza). _Para decidir:_ confirmar que el único consumo del MVP es filtrar po
          +r estado y no dejar que crezca.                                           
      189 +                                                                          
      190 +**Subsanable durante la construcción**                                    
      191 +                                                                          
      192 +- **PA-9 — "Dos clics" sin secuencia definida (RF-10, RNF-2).** "Dos clics
          +" se repite pero no se define desde dónde ni si incluye confirmación, así 
          +que no es testable como está. _Para decidir:_ especificar la secuencia exa
          +cta de cambio de estado al diseñar la interacción y hacerla el criterio de
          + aceptación.                                                              
      193 +- **PA-10 — Métricas de éxito débiles (M-1, M-4, M-5).** M-1 se observa fu
          +era del producto y es n=1 sin control; M-4 pide una caída "respecto a líne
          +a base previa" que nunca se captura; M-5 mide una ausencia (duplicación qu
          +e no pasó), no falsable barato. _Para decidir:_ capturar la línea base de 
          +pings antes del piloto, asumir M-1 como criterio cualitativo declarado (no
          + métrica instrumentada), y definir cómo se reporta un episodio de duplicac
          +ión evitada.                                                              

⏺ Hecho. Cambios:

  Aceptado (contradicción interna, arreglado en sección 9): M-3 marcada [NO MEDIBLE POR EL
  PRODUCTO]. Declarada honesta, sin proxy. Línea de cierre del riesgo #1 ya no la cita —
  solo M-2.

  Nueva sección 10 — Puntos abiertos: PA-1…PA-10, cada uno con argumento resumido + qué hace
  falta para decidir.
  - Decisiones producto: PA-1 (sustituir gestor), PA-2 (realtime estado vs todo), PA-3
  (estados), PA-4 (husos), PA-5 (latencia), PA-6 (registro abierto), PA-7 (sin responsable),
  PA-8 (filtro).
  - Subsanables: PA-9 (dos clics), PA-10 (métricas débiles).

  Protegidos: fecha vencimiento y filtrado por estado siguen DENTRO de E2. PA-4 y PA-8 los
  atacan pero van a puntos abiertos discutiendo cómo se concretan, nunca al NO-alcance.
  Marcado explícito en ambos.

  Secciones 1–8 sin tocar.
```

## Prompt 08:

> Lee @docs/prd/flowsync-mvp.md. Descompón la épica E2 "Gestión de tareas" en historias de usuario. Cada historia en formato "Como <rol>, quiero <acción> para <beneficio>".
Aplica INVEST: pequeñas, testables. NO escribas criterios todavía, solo el listado.
Valida cada historia contra el alcance del PRD: si alguna se sale del MVP, márcala
explícitamente como "fuera de alcance MVP" en vez de colarla.

```
Rol único en MVP: miembro del equipo (roles planos). Historias derivadas de E2 (RF-6…RF-16):

  E2 — Gestión de tareas · Historias

  H-E2-1 — Crear tarea mínima (RF-6, RF-8)
  Como miembro del equipo, quiero crear una tarea escribiendo solo un título, para registrar lo que llevo sin rellenar
  formularios.

  H-E2-2 — Completar datos al crear (RF-7)
  Como miembro del equipo, quiero fijar opcionalmente responsable, estado y vencimiento al crear una tarea, para dar contexto
  cuando lo tengo sin que sea obligatorio.

  H-E2-3 — Cambiar estado desde la lista (RF-10)
  Como miembro del equipo, quiero cambiar el estado de una tarea desde la lista abierta en dos clics, para actualizar mi avance
  sin abrir un formulario.

  H-E2-4 — Editar tarea (RF-11)
  Como miembro del equipo, quiero editar el título, responsable y vencimiento de una tarea, para corregirla cuando cambia la
  realidad.

  H-E2-5 — Reasignar responsable (RF-12)
  Como miembro del equipo, quiero cambiar el responsable de una tarea a otra persona, para reflejar quién la lleva ahora — sin
  avisarle ni echársela a una bandeja.

  H-E2-6 — Borrar tarea (RF-13)
  Como miembro del equipo, quiero borrar una tarea, para quitar de la lista lo que ya no aplica.

  H-E2-7 — Filtrar por estado (RF-15)
  Como miembro del equipo, quiero filtrar la lista por estado (o verla entera), para centrarme en lo pendiente.

  ---
  Notas de validación contra alcance

  Todas las de arriba: DENTRO del MVP. Cada una mapea a un RF de E2 y al bucle punta a punta del alcance.

  Deliberadamente NO son historias separadas (evitan inflar el backlog, INVEST-Small mal aplicado sería trocear de más):
  - RF-14 (todos editan todo, sin permisos) → no es historia, es regla transversal: se cumple porque NINGUNA historia añade check
  de permiso. Trocearla sería inventar el permiso que el alcance prohíbe.
  - RF-9 (set de estados) → habilitador de H-E2-3, no historia de usuario; además abierto en PA-3.

  Historia bajo bandera — decisión abierta, NO la cuelo:

  H-E2-8 — Crear tarea sin responsable (RF-16) — CONDICIONAL, ver PA-7.
  Como miembro del equipo, quiero crear una tarea sin responsable, para anotar algo antes de saber quién lo coge.
  → RF-16 la respalda, pero PA-7 la cuestiona: tarea huérfana roza el backlog que el NO-alcance rechaza. No fuera de alcance
  todavía, pero bloqueada hasta cerrar PA-7. Si PA-7 decide "responsable obligatorio", esta historia muere y H-E2-2 pierde el
  "opcional" en responsable.

  Fuera de alcance MVP (tentaciones cercanas a E2, explícito para no colarlas):
  - Ordenar / agrupar / buscar tareas — OUT (consumo avanzado). El único corte es filtrar por estado.
  - Prioridades, etiquetas, kanban — OUT.
  - Subtareas / dependencias — OUT (jerarquía, bloqueos).
  - Bandeja "tareas que me han echado" / notificar al reasignar — OUT (tensión resuelta; sería push).
  - Historial de cambios de una tarea — OUT (nadie lo pidió; es andamiaje).
```


## Prompt 09:

> De las historias que acabas de listar, coge la de la fecha de vencimiento y las tareas
vencidas. Si te salieron separadas (poner o quitar la fecha por un lado, ver si se ha pasado
de plazo por otro), consolídalas en UNA sola historia antes de seguir: para nosotros es una
única historia y se llama FS-118.
Escribe sus criterios de aceptación en formato Given/When/Then, redactados en español
(DADO / CUANDO / ENTONCES).
Reglas MUY importantes:
> - Un criterio de historia es una REGLA DE NEGOCIO observable: qué es verdad para el
usuario. NO uses endpoints, status codes ni nombres de campo internos (nada de "PATCH
/tasks/:id", "422", "isOverdue"). Ese detalle técnico es de la fase de implementación, no de
aquí.
> - Incluye el camino feliz Y los edge cases / errores que se me puedan olvidar.
> - Marca los criterios que propongas tú para mi revisión.

```
Estaban repartidas (vencimiento en H-E2-2/H-E2-4, marca de vencida en E3/RF-19). Consolidadas en una.

  ---
  FS-118 — Fecha de vencimiento y tareas vencidas

  Como miembro del equipo, quiero poner, cambiar o quitar la fecha de vencimiento de una tarea y ver marcada la que se ha pasado
  de plazo, para reaccionar a lo atrasado sin recordar fechas de memoria.

  ▎ Cubre RF-7 (vencimiento opcional), RF-11 (editar vencimiento), RF-19 (marca de vencida), RF-18 (mostrar la fecha).
  ▎ Dependencia abierta: los criterios sobre qué día cuenta como vencido entre husos dependen de PA-4. Los marco abajo.

  Criterios de aceptación

  Poner y ver la fecha (camino feliz)

  CA-1
  DADO que estoy creando o editando una tarea
  CUANDO le asigno una fecha de vencimiento
  ENTONCES la tarea queda con esa fecha y se muestra en la lista compartida.

  CA-2
  DADO una tarea con fecha de vencimiento
  CUANDO cualquier miembro del equipo mira la lista
  ENTONCES ve la fecha de vencimiento de esa tarea.

  Sin fecha

  CA-3
  DADO que creo una tarea sin indicar fecha de vencimiento
  CUANDO se guarda
  ENTONCES la tarea existe sin fecha y no aparece nunca marcada como vencida.

  CA-4 🔵 propuesto
  DADO una tarea sin fecha de vencimiento
  CUANDO la miro en la lista
  ENTONCES el hueco de la fecha se muestra vacío (no una fecha por defecto ni "sin fecha" como si fuera un plazo).

  Cambiar y quitar la fecha

  CA-5
  DADO una tarea con fecha de vencimiento
  CUANDO cambio la fecha a otra distinta
  ENTONCES la tarea pasa a tener la nueva fecha y su condición de vencida se recalcula con esa nueva fecha.

  CA-6
  DADO una tarea con fecha de vencimiento
  CUANDO le quito la fecha
  ENTONCES la tarea queda sin fecha y deja de estar marcada como vencida.

  Marca de vencida (camino feliz)

  CA-7
  DADO una tarea con fecha de vencimiento ya pasada y que no está terminada
  CUANDO cualquier miembro mira la lista
  ENTONCES la tarea aparece con una marca visible que la distingue de las no vencidas.

  CA-8
  DADO una tarea cuya fecha de vencimiento es hoy o futura
  CUANDO la miro en la lista
  ENTONCES no aparece marcada como vencida.

  Edge: interacción con el estado

  CA-9
  DADO una tarea vencida y sin terminar
  CUANDO alguien la pasa a estado terminado
  ENTONCES deja de aparecer marcada como vencida.

  CA-10 🔵 propuesto
  DADO una tarea con fecha pasada que ya está terminada
  CUANDO la miro en la lista
  ENTONCES nunca aparece como vencida, aunque su fecha quedara atrás.

  CA-11 🔵 propuesto — reabrir
  DADO una tarea terminada con fecha ya pasada
  CUANDO alguien la reabre a un estado no terminado
  ENTONCES vuelve a aparecer marcada como vencida.

  Edge: el límite del día / husos — DEPENDE DE PA-4

  CA-12 🔵 propuesto — bloqueado por PA-4
  DADO una tarea que vence hoy
  CUANDO llega el momento en que el día se considera pasado
  ENTONCES pasa a estar marcada como vencida según el criterio de día que cierre PA-4 (fecha en zona común vs. instante absoluto).
  Sin ese criterio, "hoy" es ambiguo entre husos.

  CA-13 🔵 propuesto — bloqueado por PA-4
  DADO una tarea vencida y dos miembros en husos horarios distintos
  CUANDO ambos miran la lista a la vez
  ENTONCES los dos la ven en el mismo estado de vencida (o no vencida) — nunca uno sí y otro no.
  (Deriva de RNF-4 consistencia; hoy no se puede garantizar hasta cerrar PA-4.)

  Edge: fecha en el pasado al crear

  CA-14 🔵 propuesto
  DADO que creo o edito una tarea
  CUANDO le pongo una fecha de vencimiento anterior a hoy
  ENTONCES el sistema la acepta y la tarea aparece inmediatamente como vencida (no se bloquea la fecha pasada).

  Frescura de la marca

  CA-15 🔵 propuesto
  DADO que otra persona cambia o quita la fecha de una tarea
  CUANDO alguien la pasa a estado terminado
  ENTONCES deja de aparecer marcada como vencida.

  CA-10 🔵 propuesto
  DADO una tarea con fecha pasada que ya está terminada
  CUANDO la miro en la lista
  ENTONCES nunca aparece como vencida, aunque su fecha quedara atrás.

  CA-11 🔵 propuesto — reabrir
  DADO una tarea terminada con fecha ya pasada
  CUANDO alguien la reabre a un estado no terminado
  ENTONCES vuelve a aparecer marcada como vencida.

  Edge: el límite del día / husos — DEPENDE DE PA-4

  CA-12 🔵 propuesto — bloqueado por PA-4
  DADO una tarea que vence hoy
  CUANDO llega el momento en que el día se considera pasado
  ENTONCES pasa a estar marcada como vencida según el criterio de día que cierre PA-4 (fecha en zona común vs. instante absoluto).
  Sin ese criterio, "hoy" es ambiguo entre husos.

  CA-13 🔵 propuesto — bloqueado por PA-4
  DADO una tarea vencida y dos miembros en husos horarios distintos
  CUANDO ambos miran la lista a la vez
  ENTONCES los dos la ven en el mismo estado de vencida (o no vencida) — nunca uno sí y otro no.
  (Deriva de RNF-4 consistencia; hoy no se puede garantizar hasta cerrar PA-4.)

  Edge: fecha en el pasado al crear

  CA-14 🔵 propuesto
  DADO que creo o edito una tarea
  CUANDO le pongo una fecha de vencimiento anterior a hoy
  ENTONCES el sistema la acepta y la tarea aparece inmediatamente como vencida (no se bloquea la fecha pasada).

  Frescura de la marca

  CA-15 🔵 propuesto
  DADO que otra persona cambia o quita la fecha de una tarea
  CUANDO mi lista está abierta
  ENTONCES la fecha y la marca de vencida se actualizan sin que yo refresque.
  (Alineado con RF-20 / PA-2: si PA-2 restringe qué se propaga solo, revisar este criterio.)

  ---
  Míos para tu revisión (🔵): CA-4, CA-10, CA-11, CA-12, CA-13, CA-14, CA-15.

  Dos que necesitan tu decisión antes de darlos por buenos:
  - CA-12 / CA-13 — no cerrables sin PA-4 (semántica de día entre husos). Redactados como placeholder honesto, no inventé el
  criterio.
  - CA-15 — asume propagación en vivo de la fecha; si PA-2 recorta el realtime a solo-estado, este cae.
```


## Prompt 10:

> Ahora la historia de filtrar las tareas por estado para centrarse en lo pendiente. Si no
apareció al descomponer E2 porque ese requisito quedó bajo otra épica, tómala igualmente:
para nosotros es una historia de E2 y se llama FS-142.
Mismos criterios: reglas de negocio observables en Given/When/Then, en español (DADO /
CUANDO / ENTONCES), sin endpoints ni status codes. Incluye el caso de que se pida un
estado que no existe (el sistema debe avisar del error, no devolver una lista vacía en
silencio).

```
FS-142 sí apareció (era H-E2-7). Aquí con criterios.

  ---
  FS-142 — Filtrar tareas por estado

  Como miembro del equipo, quiero filtrar la lista por estado, para centrarme en lo pendiente sin perderme entre lo ya cerrado.

  ▎ Cubre RF-15. Set de estados abierto en PA-3; alcance del filtro (solo por estado, nada de orden/agrupación) protegido por 
  ▎ PA-8.

  Criterios de aceptación

  Filtrar (camino feliz)

  CA-1
  DADO la lista compartida con tareas en varios estados
  CUANDO filtro por un estado concreto
  ENTONCES la lista muestra solo las tareas en ese estado y oculta el resto.

  CA-2
  DADO que he filtrado por un estado
  CUANDO miro la lista
  ENTONCES queda visible qué estado estoy filtrando (sé que estoy viendo una vista recortada, no todas las tareas).

  Ver todas

  CA-3
  DADO que tengo un filtro por estado aplicado
  CUANDO elijo ver todas
  ENTONCES la lista muestra todas las tareas sin importar su estado.

  CA-4 🔵 propuesto
  DADO que abro la lista por primera vez sin tocar el filtro
  CUANDO se muestra
  ENTONCES veo todas las tareas (el estado por defecto es sin filtrar).

  Filtro sin resultados (distinto de error)

  CA-5
  DADO que ningún tarea está en el estado que elijo
  CUANDO filtro por ese estado
  ENTONCES la lista se muestra vacía con un mensaje de que no hay tareas en ese estado — no un error.

  Estado inexistente (error, no lista vacía en silencio)

  CA-6
  DADO que se pide filtrar por un estado que no existe en el conjunto de estados válidos
  CUANDO se aplica ese filtro
  ENTONCES el sistema avisa del error explícitamente y NO devuelve una lista vacía como si el estado fuera válido pero sin tareas.

  CA-7 🔵 propuesto
  DADO el aviso de estado inexistente
  CUANDO lo recibo
  ENTONCES la vista sigue siendo utilizable (puedo volver a "ver todas" o elegir un estado válido), no queda rota ni en blanco.

  Distinción explícita entre CA-5 y CA-6 🔵 propuesto

  CA-8
  DADO dos casos — un estado válido sin tareas y un estado que no existe —
  CUANDO filtro por cada uno
  ENTONCES el primero da lista vacía informada y el segundo da error; nunca se confunden.

  Frescura bajo filtro

  CA-9 🔵 propuesto
  DADO que tengo la lista filtrada por un estado
  CUANDO otra persona cambia una tarea de forma que entra o sale de ese estado
  ENTONCES mi lista filtrada refleja el cambio sin que yo refresque.
  (Alineado con RF-20 / PA-2: si PA-2 recorta el realtime, revisar este criterio.)

  Combinación con vencidas 🔵 propuesto

  CA-10
  DADO tareas vencidas repartidas en varios estados
  CUANDO filtro por un estado
  ENTONCES las tareas que salen siguen mostrando su marca de vencida (el filtro por estado no oculta ni altera la marca de
  FS-118).

  ---
  Míos para tu revisión (🔵): CA-4, CA-7, CA-8, CA-9, CA-10.

  Nota: CA-6 (estado inexistente = aviso, no vacío silencioso) es el que pediste explícito. Lo reforcé con CA-8 para que nadie en
  implementación colapse los dos casos en "lista vacía" por comodidad.
```

## Prompt 11:

> Guarda en docs/backlog/E2-gestion-tareas/ SOLO las dos historias que acabamos de
enriquecer con criterios de aceptación, un archivo markdown por historia. Las demás
historias del listado no se guardan todavía. La de fechas de vencimiento va en
us-fechas-vencimiento.md. Cada archivo: el título de la historia, su identificador, su
formulación "Como <rol>, quiero <acción> para <beneficio>" y sus criterios de aceptación
en Given/When/Then, en español (DADO / CUANDO / ENTONCES), tal como los hemos
aprobado y con mis ediciones incluidas. Sin endpoints, status codes ni nombres de campo
internos.Los identificadores los fijo yo, no los inventes: la historia de fechas de vencimiento es
FS-118 y la de filtrar por estado es FS-142.


```
⏺ Write(docs/backlog/E2-gestion-tareas/us-fechas-vencimiento.md)
  ⎿  Wrote 103 lines to docs/backlog/E2-gestion-tareas/us-fechas-vencimiento.md
       2 # FS-118 — Fecha de vencimiento y tareas vencidas
       3 **Identificador:** FS-118
       5 **Épica:** E2 — Gestión de tareas
       6 ## Historia
       8 **Como** miembro del equipo, **quiero** poner, cambiar o quitar la fecha de
     vencimiento de una tarea y ver marcada
          la que se ha pasado de plazo, **para** reaccionar a lo atrasado sin recordar fechas
       9 emoria.
      10 > Dependencia abierta: los criterios sobre qué día cuenta como vencido entre husos
         ntica de la fecha de vencimiento entre husos). Marcados abajo.
     … +101 lines (ctrl+o to expand)

⏺ Write(docs/backlog/E2-gestion-tareas/us-filtrar-por-estado.md)
  ⎿  Wrote 72 lines to docs/backlog/E2-gestion-tareas/us-filtrar-por-estado.md
       2 # FS-142 — Filtrar tareas por estado
       3 **Identificador:** FS-142
       4 **Épica:** E2 — Gestión de tareas
       5
       6 ## Historia
       8 **Como** miembro del equipo, **quiero** filtrar la lista por estado, **para**
     centrarme en lo pendiente sin perder
         me entre lo ya cerrado.
       9
      10 ## Criterios de aceptación
     … +68 lines (ctrl+o to expand)

⏺ Guardadas dos:

  - docs/backlog/E2-gestion-tareas/us-fechas-vencimiento.md — FS-118, CA-1…CA-15
  - docs/backlog/E2-gestion-tareas/us-filtrar-por-estado.md — FS-142, CA-1…CA-10

  Cada una: título, identificador (tus IDs, no inventados), formulación "Como/quiero/para",
  criterios DADO/CUANDO/ENTONCES. Marcas 🔵 de propuesta quitadas (ya aprobados). Sin endpoints,
  status codes ni campos internos. CA-12/CA-13 conservan nota "bloqueado por PA-4". Resto de
  historias no guardadas.
```


## Prompt 11:

> Coge @docs/backlog/E2-gestion-tareas/us-fechas-vencimiento.md.
Descompón esta historia en TICKETS: cada ticket = una unidad de trabajo que una persona
termina en una sesión (media jornada máx).
Para cada ticket: ID derivado de la historia (la historia es FS-118, así que sus tickets son
FS-118.1, FS-118.2, FS-118.3…), título, tipo (uno de estos: Endpoint/API, Migración/DB,
Modelo/Dominio, Frontend, Bug o Test), Definition of Done según su tipo, y dependencias
(qué ticket lo bloquea).
El ticket HEREDA los criterios de la historia; su Definition of Done es una checklist de "cómo
lo entregamos" (tests, manejo de error, convenciones), NO criterios nuevos ni estimación en
horas.
El ticket NOMBRA la capa que toca (migración, modelo, endpoint, UI), pero NO diseña:
nada de tipos de columna, si admiten nulos, índices, nombres de ruta ni status codes. Esa
decisión es de la implementación.


```
⏺ FS-118 — Descomposición en tickets

  Historia: us-fechas-vencimiento.md. Todos heredan sus criterios CA-1…CA-15.

  ---
  FS-118.1 — Persistir la fecha de vencimiento en la tarea
  
  Tipo: Migración/DB
  Depende de: —
  DoD:
  - La capa de datos guarda una fecha de vencimiento asociada a la tarea, opcional (una tarea puede
  no tenerla).
  - El esquema se regenera por el flujo de migración del proyecto, no a mano.
  - Migración aplica y revierte limpia sobre una base existente sin perder tareas.
  - No decide aquí tipo de columna, nulabilidad ni índices: eso es implementación.

  ---
  FS-118.2 — Regla de dominio "tarea vencida"

  Tipo: Modelo/Dominio
  Depende de: FS-118.1
  DoD:
  - El modelo expone si una tarea está vencida a partir de su fecha y su estado (vencida = fecha
  pasada Y no terminada), cubriendo CA-7…CA-11.
  - Quitar la fecha o terminar la tarea deja de marcarla vencida; reabrir vuelve a marcarla.
  - Bloqueo abierto: el criterio de "día pasado" entre husos (CA-12/CA-13) queda pendiente de PA-4;
  el ticket implementa la regla con el criterio que PA-4 fije, no inventa uno.
  - Lógica cubierta por tests unitarios de dominio. 

  ---
  FS-118.3 — Aceptar y modificar la fecha al crear/editar

  Tipo: Endpoint/API
  Depende de: FS-118.1, FS-118.2
  DoD:
  - Crear y editar una tarea admiten fijar, cambiar y quitar la fecha de vencimiento (CA-1, CA-5,
  CA-6, CA-14).
  - Crear sin fecha funciona y no marca vencida (CA-3).
  - Fecha en el pasado se acepta (CA-14).
  - Fecha inválida o mal formada se rechaza con error explícito, no se guarda basura.
  - La respuesta pasa por el transformer/serializer del proyecto (convención existente).
  - Tests funcionales del camino feliz y del rechazo.
  - No decide aquí nombre de ruta ni status codes.

  ---
  FS-118.4 — Poner / cambiar / quitar la fecha en la interfaz

  Tipo: Frontend
  Depende de: FS-118.3
  DoD:
  - Al crear y editar una tarea, la persona puede asignar, cambiar y quitar la fecha (CA-1, CA-5,
  CA-6).
  - Sin fecha, el campo queda vacío, no muestra fecha por defecto ni texto engañoso (CA-4).
  - Errores de fecha del backend se muestran en castellano por campo (convención de lib/api.ts).
  - Llamada nueva añadida en lib/api.ts, no en el componente.
  - Pasa lint (oxlint) y typecheck (build).

  ---
  FS-118.5 — Mostrar fecha y marca de vencida en la lista

  Tipo: Frontend
  Depende de: FS-118.2, FS-118.4
  DoD:
  - La lista muestra la fecha de cada tarea (vacío si no tiene) (CA-2, CA-4).
  - La tarea vencida lleva una marca visible que la distingue; la no vencida no (CA-7, CA-8).
  - La marca respeta el estado: terminada nunca aparece vencida (CA-9, CA-10).
  - Componentes shadcn/ui traídos con el CLI, no editados a mano.
  - Pasa lint y typecheck.

  ---
  FS-118.6 — Refrescar fecha y marca sin recargar

  Tipo: Frontend
  Depende de: FS-118.5
  DoD:
  Depende de: FS-118.2, FS-118.4
  DoD:
  - La lista muestra la fecha de cada tarea (vacío si no tiene) (CA-2, CA-4).
  - La tarea vencida lleva una marca visible que la distingue; la no vencida no (CA-7, CA-8).
  - La marca respeta el estado: terminada nunca aparece vencida (CA-9, CA-10).
  - Componentes shadcn/ui traídos con el CLI, no editados a mano.
  - Pasa lint y typecheck.

  ---
  FS-118.6 — Refrescar fecha y marca sin recargar

  Tipo: Frontend
  Depende de: FS-118.5
  DoD:
  - Cuando otra persona cambia o quita la fecha, la lista abierta actualiza fecha y marca sin que el
  usuario refresque (CA-15).
  - Bloqueo abierto: el alcance del realtime (solo estado vs. toda mutación) depende de PA-2; si
  PA-2 recorta, este ticket se ajusta o se marca fuera de FS-118.
  - Sin notificación ni aviso: la actualización de la lista es la única señal (coherente con RF-21).

  ---
  FS-118.7 — Cobertura de test de la historia

  Tipo: Test
  Depende de: FS-118.2, FS-118.3
  DoD:
  - Tests de dominio para vencida/no vencida incluyendo transiciones de estado (CA-7…CA-11).
  - Tests funcionales para poner/cambiar/quitar fecha y fecha pasada (CA-1, CA-5, CA-6, CA-14).
  - Los que escriben en BD aíslan estado con los hooks de testUtils.db() (evitar fuga entre runs).
  - CA-12/CA-13 (husos) quedan como test pendiente/marcado skip hasta cerrar PA-4.

  ---
  Orden sugerido: 118.1 → 118.2 → 118.3 → (118.4 → 118.5 → 118.6) frontend en cadena; 118.7 en
  paralelo tras 118.2/118.3.

  Dos bloqueos abiertos heredados: PA-4 tapa CA-12/CA-13 (afecta 118.2, 118.7). PA-2 tapa el alcance
  de 118.6.
```


## Prompt 12:

> Ahora coge la historia FS-142 "Filtrar tareas por estado", de
@docs/backlog/E2-gestion-tareas/.
Descompón esta historia en TICKETS con la misma convención que la anterior: ID derivado
de la historia (la historia es FS-142, así que sus tickets son FS-142.1, FS-142.2…), título,
tipo (uno de estos: Endpoint/API, Migración/DB, Modelo/Dominio, Frontend, Bug o Test),
Definition of Done según su tipo, y dependencias (qué ticket lo bloquea).
El ticket HEREDA los criterios de la historia; su Definition of Done es una checklist de "cómo
lo entregamos" (tests, manejo de error, convenciones), NO criterios nuevos ni estimación en
horas.
El ticket NOMBRA la capa que toca (migración, modelo, endpoint, UI), pero NO diseña:
nada de tipos de columna, si admiten nulos, índices, nombres de ruta ni status codes. Esa
decisión es de la implementación.


```
⏺ FS-142 — Descomposición en tickets

  Historia: us-filtrar-por-estado.md. Todos heredan CA-1…CA-10. Sin ticket de Migración/DB: el
  estado de la tarea ya existe del núcleo de E2; aquí solo se filtra sobre él.

  ▎ Bloqueo abierto heredado: el conjunto de estados válidos depende de PA-3. La validación (142.1) 
  ▎ usa ese conjunto cuando se cierre, no lo inventa.

  ---
  FS-142.1 — Definir qué estado de filtro es válido

  Tipo: Modelo/Dominio
  Depende de: — (PA-3 para el conjunto final)
  DoD:
  - El dominio distingue tres casos de un filtro: estado válido con tareas, estado válido sin
  tareas, estado inexistente (CA-5, CA-6, CA-8).
  - "Ver todas" es un caso válido explícito, no la ausencia de filtro tratada como error (CA-3,
  CA-4).
  - La distinción vacío-válido vs. inexistente queda cubierta por tests unitarios.
  - No decide aquí cómo se codifica el estado ni su representación: eso es implementación.

  ---
  FS-142.2 — Filtrar la lista por estado

  Tipo: Endpoint/API
  Depende de: FS-142.1
  DoD:
  - La consulta de tareas admite filtrar por un estado y devolver solo esas (CA-1).
  - "Ver todas" devuelve todas sin filtrar (CA-3).
  - Estado válido sin tareas devuelve lista vacía informada, no error (CA-5).
  - Estado inexistente devuelve error explícito, nunca lista vacía en silencio (CA-6, CA-8).
  - Respuesta pasa por el transformer/serializer del proyecto (convención existente).
  - Tests funcionales de los tres casos (con tareas, vacío válido, inexistente).
  - No decide aquí nombre de ruta, parámetro ni status codes.

  ---
  FS-142.3 — Control de filtro en la interfaz

  Tipo: Frontend
  Depende de: FS-142.2
  DoD:
  - La persona puede filtrar por un estado y volver a "ver todas" (CA-1, CA-3).
  - Queda visible qué estado se está filtrando: se ve que es una vista recortada, no todas (CA-2).
  - Por defecto, al abrir sin tocar nada, se ven todas (CA-4).
  - Llamada nueva añadida en lib/api.ts, no en el componente.
  - Componentes shadcn/ui traídos con el CLI, no editados a mano.
  - Pasa lint (oxlint) y typecheck (build).

  ---
  FS-142.4 — Estados vacío y de error en la vista

  Tipo: Frontend
  Depende de: FS-142.3
  DoD:
  - Filtro válido sin resultados muestra vacío con mensaje "no hay tareas en ese estado" (CA-5).
  - Estado inexistente muestra el aviso de error en castellano y la vista sigue usable: se puede
  volver a "ver todas" o elegir válido, no queda en blanco ni rota (CA-6, CA-7).
  - Vacío-válido y error se ven distintos, nunca se confunden (CA-8).
  - Error traducido vía ApiError de lib/api.ts, no manejado a mano en el componente.
  - Pasa lint y typecheck.

  ---
  FS-142.5 — Marca de vencida bajo filtro

  Tipo: Frontend
  Depende de: FS-142.3
  DoD:
  - Las tareas que salen del filtro conservan su marca de vencida (CA-10).
  - El filtro por estado no oculta ni altera la marca de FS-118.
  - Dependencia cruzada: requiere la marca de vencida entregada (FS-118.5). Si FS-118.5 no está,
  este ticket queda bloqueado.

  ---
  FS-142.6 — Refrescar la lista filtrada sin recargar

  Tipo: Frontend
  Depende de: FS-142.3
  DoD:
  - Con filtro aplicado, cuando otra persona cambia una tarea de forma que entra o sale del estado
  filtrado, la lista se actualiza sin refrescar (CA-9).
  - Bloqueo abierto: el alcance del realtime depende de PA-2; si PA-2 recorta a solo-estado,
  revisar/ajustar este ticket.

  ---
  FS-142.7 — Cobertura de test de la historia

  Tipo: Test
  Depende de: FS-142.1, FS-142.2
  DoD:
  - Tests de dominio para la distinción válido-con-tareas / válido-vacío / inexistente (CA-5, CA-6,
  CA-8).
  - Tests funcionales de filtrado, "ver todas" y error por estado inexistente (CA-1, CA-3, CA-6).
  - Los que escriben en BD aíslan estado con los hooks de testUtils.db().

  ---
  Orden sugerido: 142.1 → 142.2 → 142.3 → (142.4, 142.5, 142.6) frontend en paralelo tras 142.3;
  142.7 tras 142.1/142.2.

  Bloqueos abiertos: PA-3 tapa el conjunto de estados (afecta 142.1, 142.7). PA-2 tapa 142.6. Cruce
  con FS-118.5 para 142.5.
```



## Prompt 13:

> Muéstrame las dependencias entre los tickets de FS-118 como un grafo simple (qué
bloquea a qué) y el orden de implementación recomendado.

```
⏺ FS-118 — Grafo de dependencias

  FS-118.1 (Migración/DB)
     │
     ▼
  FS-118.2 (Modelo/Dominio) ──────────────┐
     │                                    │
     ▼                                    ▼
  FS-118.3 (Endpoint/API)            FS-118.7 (Test)
     │        ▲                           ▲
     │        └───────────────────────────┘
     ▼
  FS-118.4 (Frontend: poner/cambiar/quitar)
     │
     ▼   (118.5 necesita 118.2 + 118.4)
  FS-118.5 (Frontend: lista + marca vencida)
     │
     ▼
  FS-118.6 (Frontend: refrescar sin recargar)

  Aristas "X bloquea a Y":
  - 118.1 → 118.2
  - 118.1 → 118.3
  - 118.2 → 118.3
  - 118.2 → 118.5
  - 118.2 → 118.7
  - 118.3 → 118.4
  - 118.3 → 118.7
  - 118.4 → 118.5
  - 118.5 → 118.6

  Orden recomendado

  1. FS-118.1 — Migración/DB. Raíz, nadie avanza sin persistencia.
  2. FS-118.2 — Dominio. Desbloquea endpoint, marca y tests.
  3. FS-118.3 — Endpoint. Cierra el backend.
  4. FS-118.7 — Test. Puede arrancar en paralelo aquí (ya tiene 118.2 y 118.3).
  5. FS-118.4 — Frontend edición de fecha.
  6. FS-118.5 — Frontend lista + marca.
  7. FS-118.6 — Frontend realtime. Último; además tapado por PA-2.

  Ruta crítica: 118.1 → 118.2 → 118.3 → 118.4 → 118.5 → 118.6.
  Paralelizable: 118.7 tras 118.3 (junto con 118.4).

  Bloqueos externos: PA-4 afecta 118.2 y 118.7 (husos, CA-12/CA-13) — no frena el resto, se
  implementa la regla y se deja el criterio de día abierto. PA-2 afecta 118.6.
```

```
⏺ Mismo grafo, formato Mermaid.

  graph TD
      T1["FS-118.1 · Migración/DB"]
      T2["FS-118.2 · Modelo/Dominio"]

⏺ Mismo grafo, formato Mermaid.

  graph TD
      T1["FS-118.1 · Migración/DB"]
      T2["FS-118.2 · Modelo/Dominio"]
⏺ Mismo grafo, formato Mermaid.

  graph TD
      T1["FS-118.1 · Migración/DB"]
      T2["FS-118.2 · Modelo/Dominio"]

  graph TD
      T1["FS-118.1 · Migración/DB"]
      T2["FS-118.2 · Modelo/Dominio"]
      T3["FS-118.3 · Endpoint/API"]
      T2["FS-118.2 · Modelo/Dominio"]
      T3["FS-118.3 · Endpoint/API"]
      T4["FS-118.4 · Frontend: poner/cambiar/quitar"]
      T3["FS-118.3 · Endpoint/API"]
      T4["FS-118.4 · Frontend: poner/cambiar/quitar"]
      T5["FS-118.5 · Frontend: lista + marca vencida"]
      T6["FS-118.6 · Frontend: refrescar sin recargar"]
      T7["FS-118.7 · Test"]
      T7["FS-118.7 · Test"]


      T1 --> T2
      T1 --> T3
      T2 --> T3
      T2 --> T5
      T3 --> T4
      T3 --> T7
      T4 --> T5
      T5 --> T6

  Orden recomendado (cadena lineal, ruta crítica marcada):

  graph LR
      T1["1 · FS-118.1"] --> T2["2 · FS-118.2"] --> T3["3 · FS-118.3"] --> T4["5 · FS-118.4"] -->
  T5["6 · FS-118.5"] --> T6["7 · FS-118.6"]
      T3 -.paralelo.-> T7["4 · FS-118.7"]

      classDef critica fill:#ffe0e0,stroke:#c00,stroke-width:2px;
      class T1,T2,T3,T4,T5,T6 critica;

  Ruta crítica: 118.1 → 118.2 → 118.3 → 118.4 → 118.5 → 118.6. 118.7 en paralelo tras 118.3.

  Bloqueos externos: PA-4 → 118.2, 118.7 (husos). PA-2 → 118.6.
```


### 1. Grafo de Dependencias (Top-Down)
```mermaid
graph TD
    T1["FS-118.1 · Migración/DB"]
    T2["FS-118.2 · Modelo/Dominio"]
    T3["FS-118.3 · Endpoint/API"]
    T4["FS-118.4 · Frontend: poner/cambiar/quitar"]
    T5["FS-118.5 · Frontend: lista + marca vencida"]
    T6["FS-118.6 · Frontend: refrescar sin recargar"]
    T7["FS-118.7 · Test"]

    T1 --> T2
    T1 --> T3
    T2 --> T3
    T2 --> T5
    T3 --> T4
    T3 --> T7
    T4 --> T5
    T5 --> T6
```

### 2. Orden Recomendado y Ruta Crítica (Left-Right)

```mermaid
graph LR
    T1["1 · FS-118.1"] --> T2["2 · FS-118.2"]
    T2 --> T3["3 · FS-118.3"]
    T3 --> T4["5 · FS-118.4"]
    T4 --> T5["6 · FS-118.5"]
    T5 --> T6["7 · FS-118.6"]
    
    T3 -. "paralelo" .-> T7["4 · FS-118.7"]

    classDef critica fill:#ffe0e0,stroke:#c00,stroke-width:2px;
    class T1,T2,T3,T4,T5,T6 critica;
```


* Ruta crítica: 118.1 → 118.2 → 118.3 → 118.4 → 118.5 → 118.6
* Paralelo: 118.7 (en paralelo tras 118.3)
* Bloqueos externos:
    * PA-4 → 118.2, 118.7 (husos)
    * PA-2 → 118.6




## Prompt 14:

> Estima cada ticket en t-shirt sizing (S/M/L) y da una nota de riesgo. No inentes horas exactas; explica en qué se basa cada talla.


```
⏺ FS-118 — Tallas y riesgo

  ┌────────┬────────────────────────┬───────┬────────┐
  │ Ticket │          Tipo          │ Talla │ Riesgo │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.1  │ Migración/DB           │ S     │ Bajo   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.2  │ Modelo/Dominio         │ M     │ Alto   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.3  │ Endpoint/API           │ S     │ Bajo   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.4  │ Frontend edición       │ M     │ Medio  │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.5  │ Frontend lista + marca │ S     │ Bajo   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.6  │ Frontend realtime      │ L     │ Alto   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.7  │ Test                   │ M     │ Medio  │
  └────────┴────────────────────────┴───────┴────────┘

  Base de cada talla

  118.1 — S. Un campo opcional en la tarea. El flujo de migración ya existe y regenera el esquema
  solo. Una migración, cero lógica. Riesgo bajo: solo revertibilidad limpia.

  118.2 — M. No es un campo, es una regla con estados: vencida = fecha pasada Y no terminada, más
  recálculo al cambiar fecha/estado y al reabrir (CA-9/10/11). Varias transiciones que probar.
  Riesgo alto no por tamaño sino por PA-4: el criterio de "día pasado" entre husos está sin cerrar;
  si PA-4 llega tarde o cambia, se retoca la regla. Es el corazón de la historia.

  118.3 — S. Aceptar/cambiar/quitar la fecha al crear/editar sobre endpoints que ya existen.
  Convención de validación y serializer ya montada. Sube un pelo por el caso de quitar fecha y
  rechazo de fecha inválida, pero sigue acotado.

  118.4 — M. Toca dos flujos (crear y editar), selector de fecha, estado "sin fecha" limpio (CA-4) y
  errores por campo en castellano. Frontend con varios estados de UI. Riesgo medio: UX del
  date-picker y el vacío honesto suelen dar más vueltas de lo previsto.

  118.5 — S. Pintar la fecha y una marca condicional. La condición vive en 118.2, aquí solo se
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.4  │ Frontend edición       │ M     │ Medio  │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.5  │ Frontend lista + marca │ S     │ Bajo   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.6  │ Frontend realtime      │ L     │ Alto   │
  ├────────┼────────────────────────┼───────┼────────┤
  │ 118.7  │ Test                   │ M     │ Medio  │
  └────────┴────────────────────────┴───────┴────────┘

  Base de cada talla

  118.1 — S. Un campo opcional en la tarea. El flujo de migración ya existe y regenera el esquema
  solo. Una migración, cero lógica. Riesgo bajo: solo revertibilidad limpia.

  118.2 — M. No es un campo, es una regla con estados: vencida = fecha pasada Y no terminada, más
  recálculo al cambiar fecha/estado y al reabrir (CA-9/10/11). Varias transiciones que probar.
  Riesgo alto no por tamaño sino por PA-4: el criterio de "día pasado" entre husos está sin cerrar;
  si PA-4 llega tarde o cambia, se retoca la regla. Es el corazón de la historia.

  118.3 — S. Aceptar/cambiar/quitar la fecha al crear/editar sobre endpoints que ya existen.
  Convención de validación y serializer ya montada. Sube un pelo por el caso de quitar fecha y
  rechazo de fecha inválida, pero sigue acotado.

  118.4 — M. Toca dos flujos (crear y editar), selector de fecha, estado "sin fecha" limpio (CA-4) y
  errores por campo en castellano. Frontend con varios estados de UI. Riesgo medio: UX del
  date-picker y el vacío honesto suelen dar más vueltas de lo previsto.

  118.5 — S. Pintar la fecha y una marca condicional. La condición vive en 118.2, aquí solo se
  consume. Trabajo visual acotado.

  118.6 — L. Propagar cambios sin refrescar no existe hoy en el stack: no hay realtime montado
  (polling o SSE/WebSocket = infra nueva). Es la pieza más cara y doblemente arriesgada: técnica
  (montar el canal) + alcance (PA-2 aún no decide si el realtime cubre toda mutación o solo estado).
  Puede que ni sea de esta historia según PA-2.

  118.7 — M. Cubre dominio (transiciones de estado) + funcional (poner/cambiar/quitar, fecha pasada)
  + aislamiento de BD con testUtils.db(). Riesgo medio: CA-12/CA-13 (husos) quedan en skip hasta
  PA-4, así que la cobertura nace incompleta a propósito.

  Lectura rápida

  - Los dos que mandan: 118.2 (riesgo de decisión, PA-4) y 118.6 (riesgo técnico + PA-2). Ahí está
  el peligro, no en el tamaño bruto.
  - Baratos y seguros: 118.1, 118.3, 118.5.
  - Recomendación: cerrar PA-4 antes de tocar 118.2, y decidir PA-2 antes de comprometer 118.6 — o
  sacar 118.6 de FS-118 y tratar el realtime como su propia pieza en E3.
```


## Prompt 15:

> Coloca en una matriz impacto vs complejidad las historias de E2 "Gestión de tareas"
(incluidas las que quedaron fuera del MVP) y también el sync en tiempo real de E3
"Actividad del equipo", y propón un orden de backlog. Marca los "quick wins" (alto impacto,
baja complejidad).


```
⏺ Matriz Impacto × Complejidad — E2 + sync E3

  Impacto = cuánto mueve el bucle "veo qué hay → escribo la mía → otro lo ve sin preguntar".
  Complejidad = esfuerzo de construcción sobre el stack actual.

  ALTO   │ H-E2-3 Cambiar estado ⭐   │ E3 Sync tiempo real 🎲
  IMPACTO│ H-E2-1 Crear mínima   ⭐   │ FS-118 Fechas/vencidas
         │ H-E2-7 Filtrar (142)  ⭐   │
         │                           │
         ├───────────────────────────┼───────────────────────────
         │ H-E2-4 Editar             │ (vacío)
   MEDIO │ H-E2-5 Reasignar          │
         │ H-E2-6 Borrar             │
         │ H-E2-2 Completar al crear │
         ├───────────────────────────┼───────────────────────────
         │ H-E2-8 Crear sin resp.⚠️   │ Ordenar/buscar/agrupar 🚫
   BAJO  │                           │ Historial de cambios   🚫
   (o −) │ (nada útil aquí)          │ Prioridades/etiquetas/kanban 🚫
         │                           │ Subtareas/dependencias 🚫
         │                           │ Bandeja reasignar+avisar 🚫
         └───────────────────────────┴───────────────────────────
              BAJA COMPLEJIDAD            ALTA COMPLEJIDAD

  ⭐ quick win · 🎲 apuesta grande · ⚠️  bloqueado por decisión · 🚫 fuera de MVP

  Quick wins (alto impacto, baja complejidad)

  - H-E2-1 Crear tarea mínima — la puerta de entrada, solo título.
  - H-E2-3 Cambiar estado desde la lista — el write más frecuente, corazón de la frescura.
  - H-E2-7 Filtrar por estado (FS-142) — poco código, desbloquea "centrarse en lo pendiente".

  Casos aparte

  - E3 Sync tiempo real 🎲 — impacto máximo (es la propuesta de valor), pero complejidad alta: no
  hay realtime en el stack + PA-2 sin cerrar. Alto valor / alto coste = apuesta, no quick win.
  - FS-118 Fechas/vencidas — impacto alto-medio, complejidad media, arrastra PA-4. Va después del
  núcleo escribible.
  - H-E2-8 Crear sin responsable ⚠️  — barato pero impacto dudoso y bloqueado por PA-7; no entra
  hasta decidir.

  Orden de backlog propuesto

  Tanda 1 — núcleo escribible (quick wins):
  1. H-E2-1 Crear mínima
  2. H-E2-3 Cambiar estado
  3. H-E2-6 Borrar
  4. H-E2-4 Editar
  5. H-E2-5 Reasignar

  Tanda 2 — consumo y contexto:
  6. H-E2-7 Filtrar (FS-142)
  7. H-E2-2 Completar datos al crear
  8. FS-118 Fechas/vencidas (cerrar PA-4 antes de la regla de dominio)

  Tanda 3 — la apuesta que valida el producto:
  9. E3 Sync tiempo real (decidir PA-2 antes; sin esto el MVP "informa" pero no cumple "sin 
  preguntar")

  Bloqueadas / fuera: H-E2-8 (espera PA-7). Ordenar/buscar, prioridades, kanban, subtareas,
  dependencias, bandeja de reasignación, historial → OUT del MVP.

  Tensión de secuencia honesta: las tandas 1–2 son fáciles y dan producto usable pero no validan la
  hipótesis central (frescura sin preguntar). Esa la valida la tanda 3, que es la más cara. Si solo
  se hicieran los quick wins, tendrías un gestor de tareas plano más, no FlowSync.
```


## Prompt 16:

> Escribe en docs/backlog/ el backlog que acabamos de construir: los tickets de cada historia
(ID derivado FS-118.1…, título, tipo, Definition of Done y dependencias), el grafo de
dependencias y el orden de implementación, y la matriz impacto/complejidad de las historias
de E2 con el orden de backlog priorizado. Respeta lo que hemos decidido en vivo; no
añadas horas ni criterios nuevos.


```
⏺ Escribo 3 archivos: tickets FS-118, tickets FS-142, y un overview con grafo + orden + matriz.

⏺ Write(docs/backlog/E2-gestion-tareas/tickets-fs-118.md)
  ⎿  Wrote 122 lines to docs/backlog/E2-gestion-tareas/tickets-fs-118.md
       2 # FS-118 — Tickets
       3 Historia: [`us-fechas-vencimiento.md`](./us-fechas-vencimiento.md). Todos los tickets heredan los criterios CA-1…CA-15 de la historia. La Defin
         ition of Done es "cómo lo entregamos", no criterios nuevos.
       4 
       5 ---
       6 
       7 ### FS-118.1 — Persistir la fecha de vencimiento en la tarea
       8 **Tipo:** Migración/DB
       9 **Depende de:** —
      10 **DoD:**
     … +115 lines (ctrl+o to expand)

⏺ Write(docs/backlog/E2-gestion-tareas/tickets-fs-142.md)
  ⎿  Wrote 107 lines to docs/backlog/E2-gestion-tareas/tickets-fs-142.md
       2 # FS-142 — Tickets
       3 Historia: [`us-filtrar-por-estado.md`](./us-filtrar-por-estado.md). Todos los tickets heredan los criterios CA-1…CA-10 de la historia. Sin tick
         et de Migración/DB: el estado de la tarea ya existe del núcleo de E2; aquí solo se filtra sobre él.
       4 
       5 > **Bloqueo abierto heredado:** el conjunto de estados válidos depende de PA-3. La validación (142.1) usa ese conjunto cuando se cierre, no lo 
       6 inventa.
       7 ---
       8
       9 ### FS-142.1 — Definir qué estado de filtro es válido
      10 **Tipo:** Modelo/Dominio
     … +101 lines (ctrl+o to expand)

⏺ Write(docs/backlog/README.md)
  ⎿  Wrote 84 lines to docs/backlog/README.md
       1 # Backlog — FlowSync MVP
       2 
       3 Deriva del PRD ([`../prd/flowsync-mvp.md`](../prd/flowsync-mvp.md)) y de sus puntos abiertos (PA-1…PA-10).
       4 
       5 ## Contenido
       6 
       7 - [`E2-gestion-tareas/us-fechas-vencimiento.md`](./E2-gestion-tareas/us-fechas-vencimiento.md) — historia FS-118 con criterios.
       8 - [`E2-gestion-tareas/us-filtrar-por-estado.md`](./E2-gestion-tareas/us-filtrar-por-estado.md) — historia FS-142 con criterios.
       9 - [`E2-gestion-tareas/tickets-fs-118.md`](./E2-gestion-tareas/tickets-fs-118.md) — tickets, grafo y orden de FS-118.
      10 - [`E2-gestion-tareas/tickets-fs-142.md`](./E2-gestion-tareas/tickets-fs-142.md) — tickets, grafo y orden de FS-142.
     … +77 lines (ctrl+o to expand)

⏺ Backlog escrito. 3 archivos:

  - docs/backlog/README.md — overview: tabla de historias E2, matriz impacto/complejidad, quick wins, orden priorizado en 3 tandas, tensión de secuencia.
  - docs/backlog/E2-gestion-tareas/tickets-fs-118.md — 7 tickets, grafo Mermaid, orden, tabla de tallas/riesgo.
  - docs/backlog/E2-gestion-tareas/tickets-fs-142.md — 7 tickets, grafo Mermaid, orden.

  Todo respeta lo decidido en vivo. Sin horas, sin criterios nuevos — los tickets heredan CA-* de sus historias. Bloqueos abiertos (PA-2/PA-3/PA-4/PA-7)
  marcados donde tocan. Tallas t-shirt de FS-118 incluidas (las de FS-142 no las pediste, no las inventé).
```


## Prompt 17:

>Materializa el backlog en el tablero FLOW de Jira usando el MCP de Atlassian. Hazlo
SECUENCIAL, en este orden, sin lanzar creaciones en paralelo:
1. Crea la HISTORIA FS-118 como issue de tipo "Historia". Título: «FS-118 — Fechas de
vencimiento y tareas vencidas». Descripción: sus criterios de aceptación en
Given/When/Then, en español (DADO / CUANDO / ENTONCES), tal como los aprobamos
(reglas de negocio, sin endpoints ni status codes). Etiquetas: "E2" y "FS-118".
2. Lee la clave que Jira devuelve para esa historia (tiene la forma FLOW-nnn) y úsala en el
paso 3.
3. Crea cada ticket de esa historia (FS-118.1, FS-118.2, FS-118.3…) como issue de tipo
"Subtarea", pasando el parámetro parent con la clave FLOW-nnn de la historia. En cada
subtarea: título con su ID derivado («FS-118.1 — …»), descripción con su tipo y su
Definition of Done, etiquetas "E2" y su ID.
4. Repite los pasos 1-3 con la HISTORIA FS-142 «Filtrar tareas por estado» y los tickets
que le hayan salido (FS-142.1, FS-142.2…, los que sean). Si esa historia no tiene ningún
ticket, créala igualmente como "Historia" y no le cuelgues subtareas.
5. Crea por último la HISTORIA que encabeza el orden priorizado, como issue de tipo
"Historia" y SIN subtareas. Título: «E2-1 — Crear tarea con solo el título». Descripción: que
es la primera del orden de backlog por ser prerrequisito de todo lo demás; que junto con
E2-2, E2-3 y E2-4 forma la base de la capability de tareas (requisitos RF-5 a RF-9 del PRD:
crear con solo el título, título obligatorio, responsable por defecto, los tres estados fijos y
cambiar el estado desde la lista); y que TODAVÍA no tiene criterios de aceptación escritos,
porque hoy solo enriquecimos las dos historias de arriba. Etiquetas: "E2" y "E2-1".
Restricciones que debes respetar:
- Los tipos de issue de este proyecto están EN ESPAÑOL: usa literalmente "Historia" y
"Subtarea". "Story" o "Sub-task" no resuelven.
- Una subtarea NO se puede crear sin parent: la historia va siempre primero y su clave se
encadena a cada subtarea.
- No inventes claves de Jira: la clave real la asigna Jira (FLOW-nnn). FS-118 y FS-118.1 son
nuestra convención y viven en el título y las etiquetas, nunca como clave.


```
⏺ Need historia criteria. Read both US files.

  Read 2 files (ctrl+o to expand)

⏺ Now load Atlassian tools + verify project/issue types.

⏺ Get cloudId.

  Called atlassian (ctrl+o to expand)

⏺ Verify FLOW project issue types.

  Called atlassian (ctrl+o to expand)

⏺ Problema: tipos de issue del proyecto FLOW están en inglés, no español. Metadata real:

  - Story, Subtask, Epic, Bug, Task (id 10008 = Story, 10006 = Subtask, subtask=true)
  - No existe Historia ni Subtarea.

  Tu restricción dice usar literalmente "Historia"/"Subtarea" y que "Story"/"Sub-task" no resuelven. Pero en este site pasa lo contrario: createJiraIssue con "Historia" fallará — el único tipo de
  nivel historia es Story, y el único subtask es Subtask.

  Antes de crear nada.

⏺ User answered Claude's questions:
  ⎿  · El proyecto FLOW solo tiene tipos en inglés (Story, Subtask). No hay Historia/Subtarea. ¿Cómo procedo? → Usar Story y Subtask

⏺ Confirmado. Story=10008, Subtask=10006. Secuencial. Creo historia FS-118.

⏺ Calling atlassian… (ctrl+o to expand)

─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 Tool use

   atlassian - Create issue(cloudId: "9944b6d7-b361-4e66-b217-c567bc45fa60", projectKey: "FLOW", issueTypeName: "Story", summary: "FS-118 — Fechas de vencimiento y tareas vencidas",
   additional_fields: {"labels":["E2","FS-118"]}, description: "## Historia\n\nComo miembro del equipo, quiero poner, cambiar o quitar la fecha de vencimiento de una tarea y ver marcada la que
   se ha pasado de plazo, para reaccionar a lo atrasado sin recordar fechas de memoria.\n\n>Dependencia abierta: los criterios sobre qué día cuenta como vencido entre husos horarios dependen de
   PA-4. Marcados abajo.\n\n## Criterios de aceptación\n\n### Poner y ver la fecha (camino feliz)\n\n**CA-1**\nDADO que estoy creando o editando una tarea\nCUANDO le asigno una fecha de

⏺ Problema: tipos de issue del proyecto FLOW están en inglés, no español. Metadata real:

  - Story, Subtask, Epic, Bug, Task (id 10008 = Story, 10006 = Subtask, subtask=true)
  - No existe Historia ni Subtarea.

  Tu restricción dice usar literalmente "Historia"/"Subtarea" y que "Story"/"Sub-task" no resuelven. Pero en este site pasa lo contrario: createJiraIssue con "Historia" fallará — el único tipo de
  nivel historia es Story, y el único subtask es Subtask.

  Antes de crear nada.

⏺ User answered Claude's questions:
  ⎿  · El proyecto FLOW solo tiene tipos en inglés (Story, Subtask). No hay Historia/Subtarea. ¿Cómo procedo? → Usar Story y Subtask

⏺ Confirmado. Story=10008, Subtask=10006. Secuencial. Creo historia FS-118.

  Called atlassian (ctrl+o to expand)

⏺ Historia FS-118 = FLOW-1. Ahora 7 subtareas, secuencial, parent FLOW-1.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.1 = FLOW-2. Sigo con FS-118.2.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.2 = FLOW-3. FS-118.3.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.3 = FLOW-4. FS-118.4.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.4 = FLOW-5. FS-118.5.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.2 = FLOW-3. FS-118.3.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.3 = FLOW-4. FS-118.4.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.4 = FLOW-5. FS-118.5.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.5 = FLOW-6. FS-118.6.

  Called atlassian (ctrl+o to expand)

⏺ FS-118.6 = FLOW-7. FS-118.7 (última de 118).

  Called atlassian (ctrl+o to expand)

⏺ FS-118 completa (7 subtareas). Ahora historia FS-142.

  Called atlassian (ctrl+o to expand)

⏺ Historia FS-142 = FLOW-9. 7 subtareas, parent FLOW-9. FS-142.1.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.1 = FLOW-10. FS-142.2.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.2 = FLOW-11. FS-142.3.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.3 = FLOW-12. FS-142.4.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.4 = FLOW-13. FS-142.5.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.5 = FLOW-14. FS-142.6.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.6 = FLOW-15. FS-142.7 (última de 142).

  Called atlassian (ctrl+o to expand)

⏺ FS-142 completa (7 subtareas). Última: historia E2-1, sin subtareas.

  Called atlassian (ctrl+o to expand)

⏺ Backlog materializado en FLOW. Todo secuencial. 17 issues.

⏺ FS-142.4 = FLOW-13. FS-142.5.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.5 = FLOW-14. FS-142.6.

  Called atlassian (ctrl+o to expand)

⏺ FS-142.6 = FLOW-15. FS-142.7 (última de 142).

  Called atlassian (ctrl+o to expand)

⏺ FS-142 completa (7 subtareas). Última: historia E2-1, sin subtareas.

  Called atlassian (ctrl+o to expand)

⏺ Backlog materializado en FLOW. Todo secuencial. 17 issues.

  Nota: tipos del proyecto están en inglés — usé Story/Subtask (aprobado por ti). No existen
  "Historia"/"Subtarea".

  FS-118 — Fechas de vencimiento (FLOW-1, Story)
  - FS-118.1 → FLOW-2 · FS-118.2 → FLOW-3 · FS-118.3 → FLOW-4 · FS-118.4 → FLOW-5 · FS-118.5
  → FLOW-6 · FS-118.6 → FLOW-7 · FS-118.7 → FLOW-8

  FS-142 — Filtrar por estado (FLOW-9, Story)
  - FS-142.1 → FLOW-10 · FS-142.2 → FLOW-11 · FS-142.3 → FLOW-12 · FS-142.4 → FLOW-13 ·
  FS-142.5 → FLOW-14 · FS-142.6 → FLOW-15 · FS-142.7 → FLOW-16

  E2-1 — Crear tarea con solo el título (FLOW-17, Story, sin subtareas)

  Cada subtarea colgada de su historia vía parent. Etiquetas E2 + su ID en todas. Historias
  con criterios DADO/CUANDO/ENTONCES; subtareas con tipo + DoD; E2-1 sin criterios, encabeza
  el orden priorizado (RF-5…RF-9).
```