import { createServerFn } from '@tanstack/react-start'
import { db } from '@/db/index'
import { getRequestHeaders } from '@tanstack/react-start/server'

import { auth } from '#/lib/auth'
import { and, eq, ilike, ne, or } from 'drizzle-orm'
import {
  activities,
  activityAttempts,
  bookmarks,
  courseModules,
  courses,
  enrollments,
  lessonProgress,
  lessons,
} from '#/db/schema'
import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { requireAdmin } from '#/lib/require-admin'
import type {
  Activity,
  ActivityContent,
  CodingChallengeContent,
  PracticeContent,
  QuizContent,
} from '../../types'

function redactLearnerContent(
  type: Activity['type'],
  content: ActivityContent | null,
): ActivityContent | null {
  if (!content) return content

  if (type === 'practice') {
    const practice = content as PracticeContent
    return {
      ...practice,
      questions: practice.questions.map((question) => ({
        ...question,
        answer: '',
      })),
    }
  }

  if (type === 'quiz') {
    const quiz = content as QuizContent
    return {
      ...quiz,
      questions: quiz.questions.map((question) => ({
        ...question,
        correctAnswer: '',
      })),
    }
  }

  if (type === 'coding_challenge') {
    const challenge = content as CodingChallengeContent
    return {
      ...challenge,
      solution: undefined,
      testCases: [],
    }
  }

  return content
}

const idSchema = z.string().uuid()
const courseByIdSchema = z.object({
  id: z.string().uuid(),
  courseId: z.string().uuid(),
})
const querySchema = z.object({
  query: z.string().optional(),
})

export const getCoursesList = createServerFn({ method: 'GET' })
  .validator(querySchema)
  .handler(async ({ data }) => {
    await requireAdmin('view courses')
    const q = data.query?.trim()
    const coursesList = await db.query.courses.findMany({
      where: q
        ? or(
            ilike(courses.title, `%${q}%`),
            ilike(courses.description, `%${q}%`),
          )
        : undefined,
      with: {
        modules: true,
      },
    })
    return coursesList
  })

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
                progress: isAdmin
                  ? true
                  : {
                      where: eq(lessonProgress.userId, session.user.id),
                    },
              },
            },
          },
        },
        enrollments: isAdmin
          ? true
          : {
              where: and(
                eq(enrollments.userId, session.user.id),
                ne(enrollments.status, 'dropped'),
              ),
            },
      },
    })

    return course
  })

export const getActivityById = createServerFn({ method: 'GET' })
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    await requireAdmin('view activities')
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

    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, id),
      with: {
        module: {
          columns: {
            courseId: true,
          },
          with: {
            course: {
              columns: {
                status: true,
              },
            },
          },
        },
        progress: {
          where: eq(lessonProgress.userId, session.user.id),
        },
        activities: {
          with: {
            attempts: {
              where: eq(activityAttempts.userId, session.user.id),
            },
          },
        },
      },
    })

    if (!lesson || lesson.module.courseId !== courseId) {
      throw new Error('Lesson not found in this course')
    }

    if (!isAdmin) {
      if (lesson.module.course.status !== 'published') {
        throw new Error('Course is not available')
      }

      const enrollment = await db.query.enrollments.findFirst({
        where: and(
          eq(enrollments.userId, session.user.id),
          eq(enrollments.courseId, lesson.module.courseId),
          ne(enrollments.status, 'dropped'),
        ),
      })
      if (!enrollment) {
        throw new Error('You are not enrolled in this course')
      }
    }

    const activitiesList = lesson.activities.map((activity) => ({
      ...activity,
      content: redactLearnerContent(activity.type, activity.content),
    }))

    return { ...lesson, activities: activitiesList as Activity[] }
  })

export const courseQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['course', id],
    queryFn: () => getCourseById({ data: { id, courseId: id } }),
  })

export const getModuleList = createServerFn({ method: 'GET' })
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    await requireAdmin('view modules')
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
    await requireAdmin('view lessons')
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
    await requireAdmin('view activities')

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
const publishedLessonsSchema = z.string().optional()
export const getPublishedCourses = createServerFn({ method: 'GET' })
  .validator(publishedLessonsSchema)
  .handler(async ({ data: query }) => {
    const q = query?.trim()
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
