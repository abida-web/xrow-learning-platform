import { createServerFn } from '@tanstack/react-start'
import { db } from '@/db/index'
import { getRequestHeaders } from '@tanstack/react-start/server'

import { auth } from '#/lib/auth'
import { and, eq, ilike, or } from 'drizzle-orm'
import {
  activities,
  bookmarks,
  courseModules,
  courses,
  enrollments,
  lessonProgress,
  lessons,
} from '#/db/schema'
import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import type { Activity } from '../../types'

const idSchema = z.string().uuid()
const courseByIdSchema = z.object({
  id: z.string().uuid(),
  courseId: z.string().uuid(),
})

export const getCoursesList = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed')
    }
    const coursesList = await db.query.courses.findMany({
      with: {
        modules: true,
      },
    })
    return coursesList
  },
)

export const getCourseById = createServerFn({ method: 'GET' })
  .validator(courseByIdSchema)
  .handler(async ({ data: { id } }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }

    const isAdmin = session.user.role === 'admin'

    const course = await db.query.courses.findFirst({
      where: isAdmin
        ? eq(courses.id, id)
        : and(eq(courses.id, id), eq(courses.status, 'published')),
      with: {
        modules: {
          with: {
            lessons: {
              with: {
                progress: true,
                activities: {
                  with: {
                    attempts: true,
                  },
                },
              },
            },
          },
        },
        enrollments: isAdmin
          ? true
          : {
              where: (e, { eq }) => eq(e.userId, session.user.id),
            },
      },
    })

    return course
  })

export const getActivityById = createServerFn({ method: 'GET' })
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed')
    }
    const activity = await db.query.activities.findFirst({
      where: eq(activities.id, id),
    })
    return activity
  })

export const getLessonById = createServerFn({ method: 'GET' })
  .validator(courseByIdSchema)
  .handler(async ({ data: { id, courseId } }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }

    const isAdmin = session.user.role === 'admin'

    if (!isAdmin) {
      const enrollment = await db.query.enrollments.findFirst({
        where: and(
          eq(enrollments.userId, session.user.id),
          eq(enrollments.courseId, courseId),
        ),
      })
      if (!enrollment) {
        throw new Error('You are not enrolled in this course')
      }
    }

    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, id),
      with: {
        progress: true,
        activities: {
          with: {
            attempts: true,
          },
        },
      },
    })
    return { ...lesson, activities: lesson?.activities as Activity[] | any }
  })

export const courseQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['course', id],
    queryFn: () => getCourseById({ data: { id, courseId: id } }),
  })

export const getModuleList = createServerFn({ method: 'GET' })
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed')
    }
    const modulesList = await db.query.courseModules.findMany({
      where: eq(courseModules.courseId, id),
      with: {
        lessons: true,
      },
    })
    return modulesList
  })

export const getLessonsList = createServerFn({ method: 'GET' })
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    if (session.user.role !== 'admin') {
      throw new Error('You are not allowed')
    }
    const lessonsList = await db.query.lessons.findMany({
      where: eq(lessons.moduleId, id),
      with: {
        module: true,
      },
    })
    return lessonsList
  })

const lessonIdSchema = z.string().uuid()
export const getActivitiesList = createServerFn({ method: 'GET' })
  .validator(lessonIdSchema)
  .handler(async ({ data: lessonId }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')
    if (session.user.role !== 'admin')
      throw new Error('You are not allowed to view activities')

    const list = await db.query.activities.findMany({
      where: eq(activities.lessonId, lessonId),
      with: {
        lesson: {
          with: {
            module: true,
          },
        },
      },
    })
    return list
  })
const publishedLessonsSchema = z.string()
export const getPublishedCourses = createServerFn({ method: 'GET' })
  .validator(publishedLessonsSchema)
  .handler(async ({ data: query }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    const q = query.trim()
    const coursesList = await db
      .select()
      .from(courses)
      .where(
        q
          ? and(
              eq(courses.status, 'published'),
              or(
                ilike(courses.title, `%${q}%`),
                ilike(courses.description, `%${q}%`),
              ),
            )
          : eq(courses.status, 'published'),
      )
    return coursesList
  })
const lessonProgressIdSchema = z.object({ id: z.string().uuid() })
export const getLessonProgress = createServerFn({ method: 'GET' })
  .validator(lessonProgressIdSchema)
  .handler(async ({ data: { id: lessonId } }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')

    const progress = await db.query.lessonProgress.findFirst({
      where: and(
        eq(lessonProgress.lessonId, lessonId),
        eq(lessonProgress.userId, session.user.id),
      ),
    })

    return progress ?? null
  })

export const getStudentBookmarks = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')
    const bookmarksList = await db.query.bookmarks.findMany({
      where: eq(bookmarks.userId, session.user.id),
      with: {
        lesson: {
          with: {
            module: true,
          },
        },
      },
    })
    return bookmarksList
  },
)
