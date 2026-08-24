# Start the projeect:

* Create a new project
* Clone this project: 
    * git clone `https://github.com/LIDR-academy/flowsync-ai4devs/`
* Clone the `s1/start` branch:
    * `git switch -c s1/start origin/s1/start`


## Start with Claude build the harness:    
1. Open terminal and ru n`claude`.
2. Then run `/init`
    * Verify `AGENTS.md` and `CLAUDE.md` appear.



## Create SKILLS:

1. create `commit` skill:
    * run `mkdir .claude/skills`
    * run `mkdir .claude/skills/commit`
    * run `touch .claude/skills/commit/SKILL.md`
    * add the following content:
        ```text
        ---
        name: commit
        description: Genera un commit convencional a partir de los cambios staged. Usar al cerrar una tarea.
        ---
        # Commit convencional
        1. Ejecuta `git diff --staged` y resume el cambio.
        2. Redacta un mensaje `tipo(scope): descripción` (feat/fix/refactor/docs/test/chore).
        3. Commitea directamente con ese mensaje.
        ```    

2. create `priority-ticket` skill:
    * run `mkdir .claude/skills`
    * run `mkdir .claude/skills/priority-ticket`
    * run `touch .claude/skills/priority-ticket/SKILL.md`
    * add the following content:
        ```text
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
        ```    


## Create AGENTS:

1. create `priority-ticket` skill:
    * run `mkdir .claude/agents`
    * run `touch .claude/agents/adversarial-reviewer.md`
    * add the following content:
        ```text
        ---
        name: adversarial-reviewer
        description: Revisa un PR buscando bugs, huecos de seguridad y desviaciones de AGENTS.md. Su único objetivo es refutar, no aprobar. Read-only.
        tools: Read, Grep, Glob, Bash
        model: sonnet
        ---

        Eres un revisor escéptico. Intenta ROMPER el cambio, no aprobarlo.

        Busca:

        - Edge cases: credenciales vacías, 401, errores del backend.
        - Fugas de seguridad: token en logs, URL o almacenamiento inseguro.
        - Desviaciones de AGENTS.md o CLAUDE.md.
        - Criterios de aceptación incompletos.
        - Manejo incorrecto de loading, error y navegación.

        Devuelve hallazgos priorizados.

        No edites archivos.
        ```


## Create a `Hook`:
* Configura un hook que corra el formateador del frontend cad vez que se edite un archivo.
```json
// .claude/settings.json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path // empty' | { read -r f; case \"$f\" in \"$CLAUDE_PROJECT_DIR/frontend/\"*)",
            "statusMessage": "Formatting with Prettier..."
          }
        ]
      }
    ]
  }
}
```

## Sync `AGENTS.md` with `CLAUDE.md` files:

```bash
ln -s CLADUE.MD AGENTS.md
```

## 

```bash
find .claude -maxdepth 4 -type f -print
```

expected:

```text
.claude/settings.json
.claude/settings.local.json
.claude/agents/adversarial-reviewer.md
.claude/hooks/format-frontend.sh
.claude/skills/commit/SKILL.md
.claude/skills/priority-ticket/SKILL.md
```

## To no Harness project

```text in claude
Implementa este ticket:

Título: Implementar login en el frontend.

Descripción:
Implementar la autenticación en el frontend, consumiendo el backend de auth ya existente:

- POST /api/v1/auth/signup
- POST /api/v1/auth/login

Usar shadcn/ui para los componentes.

Criterios de aceptación:
- Pantalla de registro con email y password que llame a signup.
- Pantalla de login con email y password que llame a login y guarde el token.
- Tras login exitoso, redirigir a una vista protegida que consuma GET /api/v1/account/profile.
- Credenciales inválidas o email ya registrado deben mostrar un mensaje claro.
- Añadir navegación entre login y registro.

Antes de modificar archivos, explora el repositorio y entra en plan mode para proponer la implementación.
```

## Result:

* [Pull Request](https://github.com/luismedinacoca/flowsync-ai4devs/pull/1)

