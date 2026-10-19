import {
  courseModules,
  courses,
  enrollments,
  lessonProgress,
  lessons,
} from '#/db/schema'
import { auth } from '#/lib/auth'
import { db } from '@/db/index'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { and, count, desc, eq } from 'drizzle-orm'

export const getDashboardData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }

    const [enrolledCourses] = await db
      .select({ totalEnrollments: count(enrollments.id) })
      .from(enrollments)
      .where(eq(enrollments.userId, session.user.id))

    const [completedLessons] = await db
      .select({ total: count() })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, session.user.id),
          eq(lessonProgress.status, 'completed'),
        ),
      )

    const [totalLessons] = await db.select({ total: count() }).from(lessons)

    const totalProgress =
      totalLessons.total > 0
        ? Math.round((completedLessons.total / totalLessons.total) * 100)
        : 0

    const coursesProgress = await db
      .select({
        id: courses.id,
        name: courses.title,
        totalLessons: count(lessons.id),
        completedLessons: count(lessonProgress.lessonId),
      })
      .from(enrollments)
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .leftJoin(courseModules, eq(courseModules.courseId, courses.id))
      .leftJoin(lessons, eq(lessons.moduleId, courseModules.id))
      .leftJoin(
        lessonProgress,
        and(
          eq(lessonProgress.lessonId, lessons.id),
          eq(lessonProgress.userId, session.user.id),
          eq(lessonProgress.status, 'completed'),
        ),
      )
      .where(eq(enrollments.userId, session.user.id))
      .groupBy(courses.id)
      .limit(2)

    const recentCompletedLessons = await db.query.lessonProgress.findMany({
      where: and(
        eq(lessonProgress.userId, session.user.id),
        eq(lessonProgress.status, 'completed'),
      ),
      with: {
        lesson: true,
      },
      orderBy: desc(lessonProgress.submittedAt),
      limit: 5,
    })

    return {
      totalEnrollments: enrolledCourses.totalEnrollments,
      totalProgress,
      completedLessons: completedLessons.total,
      totalLessons: totalLessons.total,
      coursesProgress: coursesProgress.map((c) => ({
        ...c,
        progress:
          c.totalLessons > 0
            ? Math.round((c.completedLessons / c.totalLessons) * 100)
            : 0,
      })),
      recentCompletedLessons,
    }
  },
)
