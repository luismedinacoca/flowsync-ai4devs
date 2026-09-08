import type Task from '#models/task'
import { BaseTransformer } from '@adonisjs/core/transformers'
import TaskAssigneeTransformer from '#transformers/task_assignee_transformer'

/**
 * Una tarea tal y como la devuelven la lista y la creación.
 *
 * El responsable va por `TaskAssigneeTransformer` y no por `UserTransformer`:
 * el segundo incluye el email y las fechas de la cuenta, y el requisito «Lo que
 * cada tarea muestra de su responsable» prohíbe exponer junto a la tarea
 * cualquier dato de esa cuenta que no sea su nombre y sus iniciales.
 */
export default class TaskTransformer extends BaseTransformer<Task> {
  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'title', 'status', 'createdAt', 'updatedAt']),
      assignee: TaskAssigneeTransformer.transform(this.whenLoaded(this.resource.assignee)),
    }
  }
}
