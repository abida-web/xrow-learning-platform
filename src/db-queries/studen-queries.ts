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
import { and, count, eq, max, ne } from 'drizzle-orm'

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

    const completedCourses = coursesProgress.filter(
      (course) =>
        course.totalLessons > 0 &&
        course.completedLessons >= course.totalLessons,
    ).length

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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )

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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )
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
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          ne(enrollments.status, 'dropped'),
        ),
      )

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
      totalcompletedLessons: enrollmentsProgress.totalCompleted,
    }
  },
)
