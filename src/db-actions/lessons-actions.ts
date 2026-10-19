import { auth } from '#/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { z } from 'zod'
import { db } from '#/db/index'
import { lessons } from '#/db/schema'
import { and, eq } from 'drizzle-orm'

const createLessonSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number().optional(),
  moduleId: z.string().uuid(),
})

const editLessonSchema = z.object({
  moduleId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number().optional(),
  lessonId: z.string().uuid(),
})

const deleteLessonSchema = z.object({
  lessonId: z.string().uuid(),
})

async function requireAdmin(action: string) {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) throw new Error('You need to have an account')
  if (session.user.role !== 'admin')
    throw new Error(`You are not allowed to ${action}`)

  return session
}

export const createLesson = createServerFn({ method: 'POST' })
  .validator(createLessonSchema)
  .handler(async ({ data }) => {
    await requireAdmin('create lesson')

    const [lesson] = await db
      .insert(lessons)
      .values({
        moduleId: data.moduleId,
        title: data.title,
        description: data.description,
        position: data.position ?? 0,
      })
      .returning()

    return lesson
  })

export const editeLesson = createServerFn({ method: 'POST' })
  .validator(editLessonSchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit lesson')

    const [lesson] = await db
      .update(lessons)
      .set({
        title: data.title,
        description: data.description,
        position: data.position ?? 0,
      })
      .where(
        and(eq(lessons.id, data.lessonId), eq(lessons.moduleId, data.moduleId)),
      )
      .returning()

    if (!lesson) throw new Error('Lesson not found')

    return lesson
  })

export const deleteLesson = createServerFn({ method: 'POST' })
  .validator(deleteLessonSchema)
  .handler(async ({ data }) => {
    await requireAdmin('delete lesson')

    const [deleted] = await db
      .delete(lessons)
      .where(eq(lessons.id, data.lessonId))
      .returning()

    if (!deleted) throw new Error('Lesson not found')

    return deleted
  })
