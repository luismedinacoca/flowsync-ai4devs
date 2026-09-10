# El revisor en integración continua

`.github/workflows/revisor.yml` lanza la [acción oficial de Claude Code para
GitHub Actions](https://github.com/anthropics/claude-code-action) sobre cada pull
request y publica los hallazgos como comentarios en el propio pull request:
comentarios en línea sobre la línea concreta del diff, y un comentario de nivel
superior para el resumen.

El fichero está commiteado, pero **no funciona todavía**. Faltan pasos que solo
puede dar una persona con permisos de administración en el repositorio.

## Pasos manuales pendientes

1. **Instalar la GitHub App de Claude** en el repositorio:
   <https://github.com/apps/claude>. Sin ella la acción no tiene identidad con la
   que comentar.
2. **Crear el secreto de la credencial** en Settings → Secrets and variables →
   Actions. Cuál, y con qué nombre exacto, en la sección siguiente: el nombre
   importa y los dos caminos no son intercambiables.
3. **Abrir un pull request de prueba** y mirar la pestaña Actions. Nada de esto
   está verificado en ejecución: el workflow no se ha llegado a ejecutar nunca,
   porque no hay credencial con la que ejecutarlo.

La calibración del revisor vive en `REVIEW.md`, en la raíz del repositorio: qué
cuenta como hallazgo grave aquí, el tope de sugerencias menores, dónde no debe
reportar y qué vale como evidencia. El prompt del workflow le manda leerlo antes
de mirar el diff. Si cambia de sitio, hay que cambiar el prompt.

## La credencial: dos caminos que no se cruzan

Cada camino usa **una entrada distinta de la acción** y **un nombre de secreto
distinto**. Cruzarlos —meter una clave `sk-ant-…` en el secreto del token de
suscripción, o al revés— no da un error de configuración: la acción arranca, y
falla en la primera llamada a la API con un error de autenticación que no dice
que el problema sea ese. Si el revisor muere en el primer turno sin haber leído
un solo fichero, sospecha de esto antes que de cualquier otra cosa.

### 1. Suscripción Pro o Max (el que usa el workflow hoy)

Genera el token en tu máquina, con la sesión de Claude Code ya iniciada:

```bash
claude setup-token
```

- Secreto: **`CLAUDE_CODE_OAUTH_TOKEN`**
- Entrada de la acción: **`claude_code_oauth_token`**

El consumo va contra los límites de tu suscripción, no contra una factura por
tokens. Es lo que ya está escrito en `revisor.yml`.

### 2. Clave de API de la consola

Se crea en la [Claude Console](https://platform.claude.com/) y empieza por
`sk-ant-`.

- Secreto: **`ANTHROPIC_API_KEY`**
- Entrada de la acción: **`anthropic_api_key`**

Para usar este camino no basta con cambiar el nombre del secreto: hay que cambiar
también la entrada en `revisor.yml`.

```yaml
# En lugar de:
claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
# Poner:
anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
```

Aquí el consumo sí se factura por tokens.

## En qué se va el dinero

El revisor corre con **`--model sonnet`** y **`--effort medium`**, y con el
trabajo acotado a **40 turnos** (`--max-turns 40`) y a **10 minutos**
(`timeout-minutes: 10`).

**Por qué Sonnet.** Es el modelo intermedio de la familia: bastante para leer un
diff, abrir los ficheros que toca y contrastarlos contra los scenarios, y
sensiblemente más barato por token que Opus. La revisión se ejecuta en *cada*
push a *cada* pull request, así que es el coste que más se multiplica de todo lo
que hay en este repositorio. `--effort medium` va en la misma dirección: limita
cuánto razona antes de responder.

**Lo que de verdad marca la factura** no es el precio por token, sino cuántos
turnos gasta. De ahí que `Read`, `Grep` y `Glob` estén en la lista de permitidas:
cada intento de usar una herramienta denegada consume un turno y no devuelve
nada. Y de ahí también la instrucción de no redirigir la salida a ficheros: leer
la salida directa de un comando es un turno; escribirla a un fichero y volver a
leerla son dos.

**Cómo cambiarlo.** En `claude_args`, dentro de `revisor.yml`:

```yaml
claude_args: |
  --model sonnet      # opus (más caro y más capaz) | haiku (más barato)
  --effort medium     # low | medium | high
  --max-turns 40      # baja esto si el coste se dispara
```

Los tres topes se pueden mover por separado. `--max-turns` es el que corta el
peor caso de coste; `timeout-minutes` corta el peor caso de reloj, que no es lo
mismo: un revisor atascado esperando puede agotar los 10 minutos sin gastar casi
nada, y uno muy activo puede gastar mucho en menos tiempo.

**Precios.** No hay cifras en este documento a propósito: cambian, y una cifra
escrita aquí envejece sin que nadie se entere. La página oficial es
<https://platform.claude.com/docs/en/about-claude/pricing>.

## Cambios propuestos desde un fork, en un repositorio público

Esto importa aquí: este clon es un fork de `LIDR-academy/flowsync-ai4devs`, y los
pull requests que se abren desde él contra el repositorio del curso son
exactamente ese caso.

En un pull request que viene de un fork, **GitHub no entrega los secretos del
repositorio base al workflow**. La expresión `${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}`
se resuelve a cadena vacía, y el revisor no puede autenticarse. Además, el
`GITHUB_TOKEN` de esos runs es de solo lectura, así que aunque hubiera credencial
no podría comentar. A esto se suma que la acción comprueba que quien dispara el
run tenga permiso de escritura en el repositorio, y quien abre un pull request
desde un fork normalmente no lo tiene: en ese caso la acción se detiene antes de
llamar a Claude.

El resultado práctico: el revisor solo funcionará en pull requests abiertos desde
ramas **del propio repositorio** donde vive el secreto. En los que vengan de un
fork, el trabajo aparecerá fallando o sin hacer nada, y eso es lo esperado, no un
error que arreglar.

Existe un patrón para cubrir también los forks —`pull_request_target`, que sí ve
los secretos del repositorio base—, pero ejecuta con permisos de escritura código
y contenido que propone alguien de fuera, y hay que montarlo con cuidado
(sin hacer checkout del head no confiable en la raíz del workspace). No está
puesto aquí a propósito. Si algún día hace falta, la
[guía de seguridad de la acción](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md)
explica cómo.
