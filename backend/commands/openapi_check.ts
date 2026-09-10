import { readFile, writeFile } from 'node:fs/promises'
import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import {
  buildOpenApiDocument,
  describeDifferences,
  TEMPORARY_DOCUMENT_FILE,
  VERSIONED_DOCUMENT_PATH,
} from '#openapi/document'

/**
 * Comprueba que `docs/api/openapi.json` sigue siendo lo que el código genera.
 *
 * Regenera el documento en `tmp/`, lo compara con el versionado y termina con
 * código distinto de cero si no coinciden, explicando en qué campos difieren.
 *
 * **Solo compara.** No toca las rutas ni reescribe el fichero versionado: si
 * arreglara la diferencia por su cuenta, dejaría de haber señal, que es
 * justamente lo único que aporta. Para arreglarla está `openapi:generate`.
 */
export default class OpenapiCheck extends BaseCommand {
  static commandName = 'openapi:check'
  static description =
    'Comprueba que docs/api/openapi.json coincide con el documento que genera el código'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const regenerated = await buildOpenApiDocument(this.app)

    /**
     * La ubicación temporal es parte del contrato de esta orden: el documento
     * regenerado se escribe antes de compararlo, para que quede a mano cuando
     * la comprobación falla. `tmp/` está en `.gitignore`, así que no ensucia el
     * árbol de trabajo.
     */
    const temporary = this.app.tmpPath(TEMPORARY_DOCUMENT_FILE)
    await writeFile(temporary, regenerated, 'utf-8')

    const destination = this.app.makePath(...VERSIONED_DOCUMENT_PATH)
    const relativeDestination = this.app.relativePath(destination)
    let versioned: string

    try {
      versioned = await readFile(destination, 'utf-8')
    } catch {
      this.logger.error(`No existe ${relativeDestination}. Ejecuta "npm run openapi:generate".`)
      this.exitCode = 1
      return
    }

    if (versioned === regenerated) {
      this.logger.success(`${relativeDestination} coincide con el documento que genera el código.`)
      return
    }

    this.logger.error(`${relativeDestination} no coincide con el documento que genera el código.`)

    for (const difference of describeDifferences(versioned, regenerated)) {
      this.logger.log(`  ${difference}`)
    }

    this.logger.info(`Documento regenerado para comparar: ${this.app.relativePath(temporary)}`)
    this.logger.info('Ejecuta "npm run openapi:generate" y commitea el resultado.')
    this.exitCode = 1
  }
}
