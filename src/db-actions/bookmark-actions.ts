import { auth } from '#/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import z from 'zod'
import { db } from '#/db/index.ts'
import { bookmarks } from '#/db/schema'
import { and, eq } from 'drizzle-orm'

const addBookmarkSchema = z.object({
  lessonId: z.string().uuid(),
})

export const addBookMark = createServerFn({ method: 'POST' })
  .validator(addBookmarkSchema)
  .handler(async ({ data }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')
    const existing = await db.query.bookmarks.findFirst({
      where: and(
        eq(bookmarks.userId, session.user.id),
        eq(bookmarks.lessonId, data.lessonId),
      ),
    })
    if (!existing) {
      await db
        .insert(bookmarks)
        .values({
          userId: session.user.id,
          lessonId: data.lessonId,
        })
        .returning()
    }
    return { success: true }
  })
export const removeBookMark = createServerFn({ method: 'POST' })
  .validator(addBookmarkSchema)
  .handler(async ({ data }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')
    await db
      .delete(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, session.user.id),
          eq(bookmarks.lessonId, data.lessonId),
        ),
      )

    return { success: true }
  })
