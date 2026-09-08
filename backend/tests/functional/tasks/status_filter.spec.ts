import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Acotar la lista por estado. Cubre los dos scenarios del requisito «Un estado
 * que no existe se rechaza, no se responde vacío» de `openspec/specs/tasks/spec.md`:
 * que un estado inventado termine en `422` sobre el campo, y que ese `422` no se
 * pueda confundir con el `200` de un estado válido que ahora mismo no tiene
 * ninguna tarea.
 *
 * Existe porque esa distinción se rompió sin que nada fallara: el validador
 * aceptaba cualquier `string`, así que `?status=archivado` consultaba la base de
 * datos por un estado inexistente y devolvía `200` con lista vacía —exactamente
 * el fallo silencioso que el requisito prohíbe—. Un test que no estaba es lo que
 * permitió que el comentario del controlador afirmara lo contrario durante todo
 * ese tiempo.
 *
 * El aislamiento es una transacción global, igual que en el resto de la suite
 * functional: pega contra el mismo fichero SQLite que el servidor de desarrollo.
 */
test.group('Tasks | acotar por estado', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function sesion(client: any) {
    const email = 'ada@example.com'
    await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })

    const response = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return response.body().data.token as string
  }

  /**
   * El cuerpo de una respuesta de error.
   *
   * El registro Tuyau tipa cada respuesta por su caso correcto —la lista
   * devuelve `{ data }`—, así que el cuerpo de un `422` no encaja en ese tipo y
   * hay que estrecharlo. Se hace en un solo sitio en vez de a golpe de `any`
   * repartido por los tests.
   */
  function cuerpoDeError(respuesta: any) {
    return respuesta.body() as { errors?: Array<{ field?: string; message: string }> }
  }

  /** Las filas de la lista, ya estrechadas a array por el mismo motivo. */
  function filas(respuesta: any) {
    const data = respuesta.body().data

    if (!Array.isArray(data)) {
      throw new Error('la lista no ha devuelto un array de tareas')
    }

    return data
  }

  test('un estado inventado se rechaza con 422 señalando el campo', async ({ client, assert }) => {
    const token = await sesion(client)

    const response = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .qs({ status: 'archivado' })

    response.assertStatus(422)

    const errores = cuerpoDeError(response).errors ?? []

    assert.isNotEmpty(errores, 'el 422 tiene que llegar en el formato de error de la API')
    assert.equal(errores[0].field, 'status')

    // Y sobre todo: no es una lista de tareas. Responder `{ data: [] }` aquí
    // sería indistinguible de «no hay ninguna», que es el caso del test de abajo.
    assert.notProperty(response.body(), 'data')
  })

  test('el 422 del estado inventado no se confunde con la lista vacía de uno válido', async ({
    client,
    assert,
  }) => {
    const token = await sesion(client)

    // `in_progress` es un estado válido: la respuesta es la lista, tenga o no
    // filas. No se afirma que esté vacía porque no se puede garantizar —el
    // aislamiento es un rollback, no un truncate, y la base compartida puede
    // traer tareas en ese estado—. Lo que el scenario exige comparar es la
    // forma de las dos respuestas, no cuántas tareas hay en una de ellas.
    const valido = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .qs({ status: 'in_progress' })

    const inventado = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .qs({ status: 'archivado' })

    // Las dos cosas que el requisito exige que sean distinguibles «sin
    // ambigüedad»: el código y la forma del cuerpo.
    valido.assertStatus(200)
    inventado.assertStatus(422)

    assert.isArray(filas(valido), 'el estado válido tiene que devolver la lista')
    assert.notProperty(valido.body(), 'errors')

    assert.property(inventado.body(), 'errors')
    assert.notProperty(inventado.body(), 'data')
  })

  test('un estado válido devuelve solo el suyo', async ({ client, assert }) => {
    const token = await sesion(client)

    const creada = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .json({ title: 'Revisar el informe' })

    creada.assertStatus(201)

    const response = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .qs({ status: 'pending' })

    response.assertStatus(200)

    // Se comprueba el predicado sobre todas las filas y no la presencia de una
    // concreta: el aislamiento es un rollback, no un truncate, así que puede
    // haber tareas previas en la base de datos. Lo que el scenario pide es que
    // no se cuele ninguna de otro estado.
    const intrusas = filas(response).filter((tarea) => tarea.status !== 'pending')

    assert.deepEqual(intrusas, [], 'la lista acotada ha devuelto tareas de otro estado')
  })
})
