---
name: priority-ticket
description: Trae el ticket de mayor prioridad asignado al usuario logeado en Jira (vía MCP) y arranca el trabajo sobre él. Usar al empezar una tarea nueva.
---
# Priority ticket
1. Consulta Jira vía MCP: busca los tickets asignados al usuario actual **en estado "Por hacer"**, ordénalos por prioridad y toma el de mayor prioridad. No consideres tickets ya en "En curso" o "En revisión".
2. Resume sus criterios de aceptación.
3. Entra en plan mode y propone cómo implementarlo (sigue AGENTS.md/CLAUDE.md si existen).
4. Cuando el usuario apruebe el plan: mueve el ticket a "En curso".
5. Al terminar (con el PR creado según CLAUDE.md): mueve el ticket a "En revisión" y comenta el enlace al PR.