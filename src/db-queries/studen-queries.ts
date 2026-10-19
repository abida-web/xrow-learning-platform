import {
  activities,
  activityAttempts,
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
import { and, count, desc, eq, max, notExists, sql, sum } from 'drizzle-orm'

export const studentLearningData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }
    const [totalEnrollments] = await db
      .select({ total: count() })
      .from(enrollments)
      .where(eq(enrollments.userId, session.user.id))
    const [totalCompletedLessons] = await db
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
        ? Math.round((totalCompletedLessons.total / totalLessons.total) * 100)
        : 0

    const completedCourses = await db
      .select()
      .from(courses)
      .innerJoin(enrollments, eq(enrollments.courseId, courses.id))
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          sql`(SELECT COUNT(*) FROM ${lessons}
             INNER JOIN ${courseModules} ON ${courseModules.id} = ${lessons.moduleId}
             WHERE ${courseModules.courseId} = ${courses.id})
            =
            (SELECT COUNT(*) FROM ${lessonProgress}
             INNER JOIN ${lessons} ON ${lessons.id} = ${lessonProgress.lessonId}
             INNER JOIN ${courseModules} ON ${courseModules.id} = ${lessons.moduleId}
             WHERE ${courseModules.courseId} = ${courses.id}
               AND ${lessonProgress.userId} = ${session.user.id}
               AND ${lessonProgress.status} = 'completed')`,
        ),
      )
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

    return {
      totalEnrollments: totalEnrollments.total,
      totalProgress,
      completedCourses,
      coursesProgress: coursesProgress.map((c) => ({
        ...c,
        progress:
          c.totalLessons > 0
            ? Math.round((c.completedLessons / c.totalLessons) * 100)
            : 0,
      })),
    }
  },
)
export const studentProgressData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }

    const [totalEnrollments] = await db
      .select({ total: count().mapWith(Number) })
      .from(enrollments)
      .where(eq(enrollments.userId, session.user.id))

    const coursesProgress = await db
      .select({
        id: courses.id,
        name: courses.title,
        totalLessons: count(lessons.id).mapWith(Number),
        completedLessons: count(lessonProgress.lessonId).mapWith(Number),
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
      .groupBy(courses.id, courses.title)

    const [enrollmentsProgress] = await db
      .select({
        totalLessons: count(lessons.id).mapWith(Number),
        totalCompleted: count(lessonProgress.lessonId).mapWith(Number),
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .innerJoin(courseModules, eq(courseModules.courseId, courses.id))
      .innerJoin(lessons, eq(lessons.moduleId, courseModules.id))
      .leftJoin(
        lessonProgress,
        and(
          eq(lessonProgress.lessonId, lessons.id),
          eq(lessonProgress.userId, session.user.id),
          eq(lessonProgress.status, 'completed'),
        ),
      )
      .where(eq(enrollments.userId, session.user.id))

    const courseAvgProgress =
      enrollmentsProgress.totalLessons > 0
        ? Math.round(
            (enrollmentsProgress.totalCompleted /
              enrollmentsProgress.totalLessons) *
              100,
          )
        : 0

    const [totalSubmittedActvities] = await db
      .select({ total: count().mapWith(Number) })
      .from(activityAttempts)
      .where(
        and(
          eq(activityAttempts.userId, session.user.id),
          eq(activityAttempts.status, 'submitted'),
        ),
      )

    const [totalcompletedLessons] = await db
      .select({ total: count().mapWith(Number) })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, session.user.id),
          eq(lessonProgress.status, 'completed'),
        ),
      )

    // ✅ Max (best) score per activity
    const activitieAttemptsScore = await db
      .select({
        id: activities.id,
        name: activities.title,
        totalScore: max(activityAttempts.score).mapWith(Number),
        totalMaxScore: max(activityAttempts.maxScore).mapWith(Number),
      })
      .from(activityAttempts)
      .innerJoin(activities, eq(activityAttempts.activityId, activities.id))
      .where(eq(activityAttempts.userId, session.user.id))
      .groupBy(activities.id, activities.title)

    return {
      totalEnrollments: totalEnrollments.total,
      coursesProgress: coursesProgress.map((c) => ({
        ...c,
        progress:
          c.totalLessons > 0
            ? Math.round((c.completedLessons / c.totalLessons) * 100)
            : 0,
      })),
      courseAvgProgress,
      totalSubmittedActvities: totalSubmittedActvities.total,
      activitieAttemptsScore,
      totalcompletedLessons: totalcompletedLessons.total,
    }
  },
)
