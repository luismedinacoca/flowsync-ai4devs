# FlowSync AI4Devs

Monorepo con dos apps independientes:

- **`backend/`** — API en AdonisJS 7 (Lucid + `better-sqlite3`, auth por access-token).
- **`frontend/`** — SPA en React 19 + Vite.

---

## 🚀 Arranque del proyecto

1. Clona el repositorio:

   ```bash
   git clone https://github.com/LIDR-academy/flowsync-ai4devs/
   ```

2. Cambia a la rama `s1/start`:

   ```bash
   git switch -c s1/start origin/s1/start
   ```

---

## 🛠️ Construir el harness con Claude

1. Abre una terminal y ejecuta `claude`.
2. Dentro de Claude, ejecuta `/init`.
3. Verifica que aparezcan los archivos `AGENTS.md` y `CLAUDE.md`.

---

## 📦 Crear las Skills

### 1. Skill `commit`

```bash
mkdir -p .claude/skills/commit
touch .claude/skills/commit/SKILL.md
```

Contenido de `SKILL.md`:

```markdown
---
name: commit
description: Genera un commit convencional a partir de los cambios staged. Usar al cerrar una tarea.
---

# Commit convencional

1. Ejecuta `git diff --staged` y resume el cambio.
2. Redacta un mensaje `tipo(scope): descripción` (feat/fix/refactor/docs/test/chore).
3. Commitea directamente con ese mensaje.
```

### 2. Skill `priority-ticket`

```bash
mkdir -p .claude/skills/priority-ticket
touch .claude/skills/priority-ticket/SKILL.md
```

Contenido de `SKILL.md`:

```markdown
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

---

## 🤖 Crear los Agents

### Agent `adversarial-reviewer`

```bash
mkdir -p .claude/agents
touch .claude/agents/adversarial-reviewer.md
```

Contenido de `adversarial-reviewer.md`:

```markdown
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

---

## 🪝 Crear un Hook

Configura un hook que corra el formateador del frontend cada vez que se edite un archivo.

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

---

## 🔗 Sincronizar `AGENTS.md` con `CLAUDE.md`

```bash
ln -s CLAUDE.md AGENTS.md
```

---

## ✅ Verificar la estructura

```bash
find .claude -maxdepth 4 -type f -print
```

Salida esperada:

```text
.claude/settings.json
.claude/settings.local.json
.claude/agents/adversarial-reviewer.md
.claude/hooks/format-frontend.sh
.claude/skills/commit/SKILL.md
.claude/skills/priority-ticket/SKILL.md
```

---

## 🧩 Proyecto sin harness

Prompt de ejemplo para Claude:

```text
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

---

## 📌 Resultado

- [Pull Request](https://github.com/luismedinacoca/flowsync-ai4devs/pull/1)
