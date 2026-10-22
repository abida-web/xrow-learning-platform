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
import { and, count, desc, eq, ne } from 'drizzle-orm'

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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )

    const [learningTotals] = await db
      .select({
        totalLessons: count(lessons.id),
        completedLessons: count(lessonProgress.id),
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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )

    const totalProgress =
      learningTotals.totalLessons > 0
        ? Math.round(
            (learningTotals.completedLessons / learningTotals.totalLessons) *
              100,
          )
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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )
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
      completedLessons: learningTotals.completedLessons,
      totalLessons: learningTotals.totalLessons,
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
