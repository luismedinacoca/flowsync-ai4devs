import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { buildOpenApiDocument, VERSIONED_DOCUMENT_PATH } from '#openapi/document'

/**
 * Escribe en `docs/api/openapi.json` el mismo documento que la API sirve en
 * caliente por `/api.json`.
 *
 * Hasta ahora el contrato solo existía mientras el servidor corría: no había
 * forma de leerlo en una revisión, ni de ver en un diff que un cambio de
 * controlador lo había movido. Esta orden lo baja a un fichero versionado.
 *
 * `startApp` es obligatorio: el documento se construye recorriendo el router,
 * y el router no existe hasta que los preloads han cargado `start/routes.ts`.
 */
export default class OpenapiGenerate extends BaseCommand {
  static commandName = 'openapi:generate'
  static description = 'Genera el documento OpenAPI y lo escribe en docs/api/openapi.json'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const document = await buildOpenApiDocument(this.app)
    const destination = this.app.makePath(...VERSIONED_DOCUMENT_PATH)

    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, document, 'utf-8')

    this.logger.success(`Documento OpenAPI escrito en ${this.app.relativePath(destination)}`)
  }
}
