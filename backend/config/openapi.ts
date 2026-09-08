import { defineConfig } from '@foadonis/openapi'

export default defineConfig({
  ui: 'scalar',
  document: {
    info: {
      title: 'FlowSync API',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        /**
         * El nombre `bearer` no es libre: es el que emite `ApiBearerAuth()`
         * como requisito de seguridad de cada operación, y si no coincide con
         * una clave de aquí, el documento referencia un esquema inexistente.
         */
        bearer: {
          type: 'http',
          scheme: 'bearer',
          description:
            'Token de acceso opaco emitido por `POST /api/v1/auth/signup` o `POST /api/v1/auth/login`, enviado como `Authorization: Bearer <token>`.',
        },
      },
    },
  },
})
