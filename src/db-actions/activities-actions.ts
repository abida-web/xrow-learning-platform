import { auth } from '#/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { z } from 'zod'
import { db } from '#/db/index'
import { activities, courseModules, lessons } from '#/db/schema'
import { and, eq } from 'drizzle-orm'

async function requireAdmin(action: string) {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) throw new Error('You need to have an account')
  if (session.user.role !== 'admin')
    throw new Error(`You are not allowed to ${action}`)

  return session
}
const createActivitySchema = z.object({
  title: z.string().min(1),
  type: z.enum([
    'video',
    'content',
    'practice',
    'quiz',
    'coding_challenge',
    'assignment',
  ]),
  lessonId: z.string().uuid(),
  content: z.string(),
  position: z.number().optional(),
  isRequired: z.boolean(),
})

const editActivitySchema = z.object({
  title: z.string().min(1),
  type: z.enum([
    'video',
    'content',
    'practice',
    'quiz',
    'coding_challenge',
    'assignment',
  ]),
  lessonId: z.string().uuid(),
  content: z.string(),
  position: z.number().optional(),
  isRequired: z.boolean(),
  activityId: z.string().uuid(),
})

const deleteActivitySchema = z.object({
  activityId: z.string().uuid(),
})

export const createActivity = createServerFn({ method: 'POST' })
  .validator(createActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('create activity')

    const [activity] = await db
      .insert(activities)
      .values({
        lessonId: data.lessonId,
        title: data.title,
        type: data.type,
        content: data.content ? JSON.parse(data.content) : null,
        position: data.position,
        isRequired: data.isRequired,
      })
      .returning()

    return activity
  })

export const editeActivity = createServerFn({ method: 'POST' })
  .validator(editActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit activity')

    const [activity] = await db
      .update(activities)
      .set({
        title: data.title,
        type: data.type,
        content: data.content ? JSON.parse(data.content) : null,
        position: data.position,
        isRequired: data.isRequired,
      })
      .where(
        and(
          eq(activities.id, data.activityId),
          eq(activities.lessonId, data.lessonId),
        ),
      )
      .returning()

    if (!activity) throw new Error('Activity not found')

    return activity
  })

export const deleteActivity = createServerFn({ method: 'POST' })
  .validator(deleteActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('delete activity')

    const [deleted] = await db
      .delete(activities)
      .where(eq(activities.id, data.activityId))
      .returning()

    if (!deleted) throw new Error('Acticivity not found')

    return deleted
  })
