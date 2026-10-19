import { auth } from '#/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import z from 'zod'
import { db } from '#/db/index'
import { courseModules } from '#/db/schema'
import { and, eq } from 'drizzle-orm'
const createModuleSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number(),
  courseId: z.string(),
})
const editeModuleSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number(),
  courseId: z.string(),
  moduleId: z.string(),
})
const deleteModuleeSchema = z.object({
  moduleId: z.string().uuid(),
})
export const createModule = createServerFn({ method: 'POST' })
  .validator(createModuleSchema)
  .handler(async ({ data }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })

    if (!session) {
      throw new Error('You need to have account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed to create Module')
    }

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
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })

    if (!session) {
      throw new Error('You need to have account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed to edite Module')
    }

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
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })

    if (!session) {
      throw new Error('You need to have an account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed to delete the status')
    }
    const { moduleId } = data
    const deleteModule = await db
      .delete(courseModules)
      .where(eq(courseModules.id, moduleId))
      .returning()

    return deleteModule
  })
