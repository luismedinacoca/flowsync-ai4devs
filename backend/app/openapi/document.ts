import type { ApplicationService } from '@adonisjs/core/types'

/**
 * Lo que comparten `openapi:generate` y `openapi:check`.
 *
 * Las dos órdenes tienen que producir **exactamente los mismos bytes** a partir
 * del mismo código: la comprobación compara texto, así que cualquier diferencia
 * de formato entre una y otra sería un fallo inventado. Por eso construir y
 * serializar el documento vive aquí y no duplicado en cada comando.
 */

/**
 * Ruta del documento versionado, relativa a la raíz del repositorio.
 *
 * El backend es la raíz de la aplicación AdonisJS, pero `docs/` cuelga del
 * repositorio, un nivel por encima.
 */
export const VERSIONED_DOCUMENT_PATH = ['..', 'docs', 'api', 'openapi.json'] as const

/**
 * Fichero temporal donde `openapi:check` deja el documento regenerado.
 *
 * `tmp/` está ignorado por git, así que la comprobación no puede ensuciar el
 * árbol de trabajo ni de rebote.
 */
export const TEMPORARY_DOCUMENT_FILE = 'openapi.check.json'

/**
 * Construye el documento OpenAPI desde el router ya cargado y lo serializa.
 *
 * Es el mismo `buildDocument()` que sirve `/api.json` en caliente: el fichero
 * versionado no es una segunda fuente, es una foto de esa misma.
 *
 * El `router.commit()` no es opcional fuera del servidor HTTP. El documento se
 * construye recorriendo `router.toJSON()`, y esa lista está vacía hasta que se
 * compilan las rutas registradas; en una petición eso ya ha pasado al arrancar
 * el servidor, pero en una orden de consola no. Sin él el documento sale con
 * `paths` vacío y la comparación no probaría nada. `list:routes` hace lo mismo
 * por el mismo motivo.
 *
 * Se cierra con un salto de línea final para que el fichero sea un fichero de
 * texto en el sentido POSIX y los diffs de git no marquen la última línea.
 */
export async function buildOpenApiDocument(app: ApplicationService): Promise<string> {
  const router = await app.container.make('router')
  router.commit()

  const openapi = await app.container.make('openapi')
  const document = await openapi.buildDocument()

  return `${JSON.stringify(document, null, 2)}\n`
}

/**
 * Aplana un documento a pares `ruta -> valor`, con la ruta en notación de
 * puntos (`paths./api/v1/tasks.get.operationId`).
 *
 * Sirve para explicar una diferencia por dónde está, no por qué línea del
 * fichero cae: un `$ref` que se mueve desplaza medio documento y un diff de
 * líneas lo contaría como cien cambios en vez de uno.
 */
function flatten(value: unknown, path: string, into: Map<string, string>): void {
  if (value !== null && typeof value === 'object') {
    const entries = Array.isArray(value)
      ? value.map((item, index) => [String(index), item] as const)
      : Object.entries(value)

    /**
     * Un objeto o un array vacío no tiene hijos que recorrer, pero su ausencia
     * al otro lado sí es una diferencia que hay que poder nombrar.
     */
    if (entries.length === 0) {
      into.set(path, Array.isArray(value) ? '[]' : '{}')
      return
    }

    for (const [key, child] of entries) {
      flatten(child, path === '' ? key : `${path}.${key}`, into)
    }

    return
  }

  into.set(path, JSON.stringify(value) ?? 'undefined')
}

/**
 * Indica si un documento aplanado tiene algo en esa rama: el campo exacto o
 * cualquier descendiente suyo.
 */
function hasBranch(fields: Map<string, string>, prefix: string): boolean {
  if (fields.has(prefix)) return true

  for (const field of fields.keys()) {
    if (field.startsWith(`${prefix}.`)) return true
  }

  return false
}

/**
 * Describe en qué se diferencian el documento versionado y el regenerado.
 *
 * Devuelve una línea por diferencia, siempre en el mismo orden, y en los tres
 * casos que importan: lo que sobra en el fichero versionado, lo que le falta, y
 * lo que está en los dos con distinto valor.
 */
export function describeDifferences(versioned: string, regenerated: string): string[] {
  let versionedTree: unknown
  let regeneratedTree: unknown

  try {
    versionedTree = JSON.parse(versioned)
    regeneratedTree = JSON.parse(regenerated)
  } catch {
    /**
     * Si el versionado no es JSON válido, no hay comparación estructural
     * posible: eso ya es en sí mismo la diferencia que hay que reportar.
     */
    return [
      'El documento versionado no es JSON válido, así que no se puede comparar campo a campo.',
    ]
  }

  const versionedFields = new Map<string, string>()
  const regeneratedFields = new Map<string, string>()
  flatten(versionedTree, '', versionedFields)
  flatten(regeneratedTree, '', regeneratedFields)

  const differences: string[] = []
  const alreadyReported = new Set<string>()

  /**
   * Reporta una ausencia por la rama entera que falta, no por cada hoja.
   *
   * Borrar una operación del documento deja veinte campos huérfanos, y veinte
   * líneas diciendo lo mismo esconden la diferencia de verdad. Se sube por los
   * antepasados del campo hasta el más corto que tampoco existe al otro lado, y
   * se nombra ese una sola vez.
   */
  const reportMissing = (
    field: string,
    opposite: Map<string, string>,
    describe: (branch: string) => string
  ) => {
    const segments = field.split('.')
    let branch = field

    for (let depth = 1; depth <= segments.length; depth++) {
      const ancestor = segments.slice(0, depth).join('.')

      if (!hasBranch(opposite, ancestor)) {
        branch = ancestor
        break
      }
    }

    if (alreadyReported.has(branch)) return

    alreadyReported.add(branch)
    differences.push(describe(branch))
  }

  for (const [field, value] of regeneratedFields) {
    const versionedValue = versionedFields.get(field)

    if (versionedValue === undefined) {
      reportMissing(field, versionedFields, (branch) =>
        branch === field
          ? `${field}: falta en el versionado, el código lo genera como ${value}`
          : `${branch}: falta entero en el versionado, el código lo genera`
      )
    } else if (versionedValue !== value) {
      differences.push(`${field}: versionado ${versionedValue}, generado ${value}`)
    }
  }

  for (const [field, value] of versionedFields) {
    if (!regeneratedFields.has(field)) {
      reportMissing(field, regeneratedFields, (branch) =>
        branch === field
          ? `${field}: sobra en el versionado (${value}), el código ya no lo genera`
          : `${branch}: sobra entero en el versionado, el código ya no lo genera`
      )
    }
  }

  /**
   * Dos documentos pueden tener los mismos campos y los mismos valores y aun
   * así no coincidir byte a byte: orden de claves o indentación. La comparación
   * es de texto, así que ese caso también tiene que salir explicado.
   */
  if (differences.length === 0) {
    differences.push(
      'Mismos campos y mismos valores, pero el texto no coincide: cambia el orden de las claves o el formato.'
    )
  }

  return differences
}
