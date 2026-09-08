import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Lo que cada tarea muestra de su responsable. Cubre los tres scenarios del
 * requisito «Lo que cada tarea muestra de su responsable» de
 * `openspec/specs/tasks/spec.md`: que el responsable se pueda identificar, que
 * la tarea no arrastre consigo el resto de la cuenta, y que una cuenta sin
 * nombre siga siendo representable.
 *
 * El aislamiento es una transacción global y no un truncate, por el mismo
 * motivo que en `tests/functional/auth/`: la suite functional pega contra el
 * mismo fichero SQLite que el servidor de desarrollo.
 */
test.group('Tasks | responsable', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function sesion(client: any, fullName: string | null, email: string) {
    await User.create({ fullName, email, password: 'secreto123' })

    const response = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return response.body().data.token as string
  }

  async function crearTarea(client: any, token: string, title = 'Revisar el informe') {
    const response = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .json({ title })

    response.assertStatus(201)

    return response.body().data
  }

  /**
   * La tarea `id` tal y como la devuelve la lista.
   *
   * Se busca por `id` y no se coge la primera fila: el aislamiento es una
   * transacción con rollback, no un truncate, así que las tareas que ya
   * existieran en la base de datos siguen siendo visibles dentro del test. Con
   * `orderBy('createdAt', 'desc')`, una tarea previa creada en el mismo
   * milisegundo dejaría a `[0]` apuntando a otra cosa, y el test pasaría o
   * fallaría según el estado con el que se arrancara.
   *
   * De paso resuelve el tipado: el registro declara el cuerpo de la lista como
   * «una tarea o varias», y así se estrecha en un solo sitio.
   */
  function deLaLista(respuesta: any, id: number) {
    const data = respuesta.body().data

    if (!Array.isArray(data)) {
      throw new Error('la lista no ha devuelto un array de tareas')
    }

    const fila = data.find((tarea) => tarea.id === id)

    if (!fila) {
      throw new Error(`la tarea ${id} no aparece en la lista`)
    }

    return fila
  }

  test('el responsable llega con su nombre y sus iniciales', async ({ client, assert }) => {
    const token = await sesion(client, 'Ada Lovelace', 'ada@example.com')
    const creada = await crearTarea(client, token)

    // El scenario habla de «una tarea», sin decir por dónde se obtiene: se
    // comprueban las tres respuestas que la devuelven, porque identificar al
    // responsable tiene que poder hacerse en cualquiera de ellas.
    const lista = await client.get('/api/v1/tasks').header('Authorization', `Bearer ${token}`)
    const suelta = await client
      .get(`/api/v1/tasks/${creada.id}`)
      .header('Authorization', `Bearer ${token}`)
      .qs({ today: '2026-09-07' })

    lista.assertStatus(200)
    suelta.assertStatus(200)

    for (const assignee of [
      creada.assignee,
      deLaLista(lista, creada.id).assignee,
      suelta.body().data.assignee,
    ]) {
      assert.equal(assignee.fullName, 'Ada Lovelace')
      assert.equal(assignee.initials, 'AL')
    }
  })

  test('la tarea no filtra datos de la cuenta de su responsable', async ({ client, assert }) => {
    const token = await sesion(client, 'Ada Lovelace', 'ada@example.com')
    const creada = await crearTarea(client, token)

    const lista = await client.get('/api/v1/tasks').header('Authorization', `Bearer ${token}`)
    const suelta = await client
      .get(`/api/v1/tasks/${creada.id}`)
      .header('Authorization', `Bearer ${token}`)
      .qs({ today: '2026-09-07' })

    lista.assertStatus(200)
    suelta.assertStatus(200)

    // «suelta o dentro de la lista»: el scenario cubre ambas explícitamente, así
    // que ambas se comprueban. Que una las recorte no dice nada de la otra.
    const casos: Array<[string, any]> = [
      ['la tarea recién creada', creada.assignee],
      ['la tarea dentro de la lista', deLaLista(lista, creada.id).assignee],
      ['la tarea suelta', suelta.body().data.assignee],
    ]

    // Se recogen todas las fugas antes de asertar, en vez de asertar dentro del
    // bucle: la primera aserción que falla corta el test, y entonces el informe
    // solo señalaría la primera respuesta afectada, dejando sin comprobar las
    // otras dos. Lo que interesa saber es exactamente cuáles filtran y cuáles no.
    const fugas = casos.filter(([, assignee]) => 'email' in assignee).map(([donde]) => donde)

    assert.deepEqual(fugas, [], `estas respuestas exponen el email del responsable: ${fugas}`)

    for (const [donde, assignee] of casos) {
      assert.notInclude(
        JSON.stringify(assignee),
        'ada@example.com',
        `${donde} expone el email del responsable`
      )

      // El requisito dice «nada más»: el nombre y las iniciales son lo justo
      // para identificarlo, y el id es lo justo para referirse a él.
      assert.deepEqual(
        Object.keys(assignee).sort(),
        ['fullName', 'id', 'initials'],
        `${donde} acompaña al responsable de datos que no le tocan`
      )
    }
  })

  test('un responsable sin nombre llega con el nombre nulo y las iniciales puestas', async ({
    client,
    assert,
  }) => {
    const token = await sesion(client, null, 'ada@example.com')
    const creada = await crearTarea(client, token)

    const lista = await client.get('/api/v1/tasks').header('Authorization', `Bearer ${token}`)
    const suelta = await client
      .get(`/api/v1/tasks/${creada.id}`)
      .header('Authorization', `Bearer ${token}`)
      .qs({ today: '2026-09-07' })

    lista.assertStatus(200)
    suelta.assertStatus(200)

    for (const assignee of [
      creada.assignee,
      deLaLista(lista, creada.id).assignee,
      suelta.body().data.assignee,
    ]) {
      assert.isNull(assignee.fullName)

      // Las iniciales siguen llegando: son lo que permite representar a la
      // cuenta sin recurrir a su email, que es justo lo que el requisito
      // prohíbe exponer.
      assert.equal(assignee.initials, 'AE')
    }
  })
})
