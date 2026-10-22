import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { db } from '#/db/index'
import { courseModules } from '#/db/schema'
import { and, eq } from 'drizzle-orm'
import { requireAdmin } from '#/lib/require-admin'

const createModuleSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number().int().nonnegative(),
  courseId: z.string().uuid(),
})
const editeModuleSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number().int().nonnegative(),
  courseId: z.string().uuid(),
  moduleId: z.string().uuid(),
})
const deleteModuleeSchema = z.object({
  moduleId: z.string().uuid(),
})
export const createModule = createServerFn({ method: 'POST' })
  .validator(createModuleSchema)
  .handler(async ({ data }) => {
    await requireAdmin('create module')

    const [module] = await db
      .insert(courseModules)
      .values({
        courseId: data.courseId,
        title: data.title,
        description: data.description,
        position: data.position,
      })
      .returning()

    return module
  })

export const editeModule = createServerFn({ method: 'POST' })
  .validator(editeModuleSchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit module')

    const [module] = await db
      .update(courseModules)
      .set({
        title: data.title,
        description: data.description,
        position: data.position,
      })
      .where(
        and(
          eq(courseModules.courseId, data.courseId),
          eq(courseModules.id, data.moduleId),
        ),
      )
      .returning()

    return module
  })
export const deleteModule = createServerFn({ method: 'POST' })
  .validator(deleteModuleeSchema)
  .handler(async ({ data }) => {
    await requireAdmin('delete module')
    const { moduleId } = data
    const deletedModule = await db
      .delete(courseModules)
      .where(eq(courseModules.id, moduleId))
      .returning()

    return deletedModule
  })
