import { createServerFn } from '@tanstack/react-start'
import { db } from '#/db/index'
import { count, desc, eq, gt, ilike, or, sql } from 'drizzle-orm'
import {
  activities,
  courseModules,
  courses,
  enrollments,
  lessonProgress,
  lessons,
  session,
  user,
} from '#/db/schema'
import { requireAdmin } from '#/lib/require-admin'
import z from 'zod'

export const getAdminDashboardData = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAdmin('view the admin dashboard')

    const [
      [totalStudents],
      [totalEnrollments],
      [totalCourses],
      [totalArchivedCourses],
      [totalPublishedCourses],
      [totalModules],
      [totalLessons],
      [totalActivities],
      recentEnrollments,
      recentCourses,
    ] = await Promise.all([
      db.select({ total: count() }).from(user).where(eq(user.role, 'student')),
      db.select({ total: count() }).from(enrollments),
      db.select({ total: count() }).from(courses),
      db
        .select({ total: count() })
        .from(courses)
        .where(eq(courses.status, 'archived')),
      db
        .select({ total: count() })
        .from(courses)
        .where(eq(courses.status, 'published')),
      db.select({ total: count() }).from(courseModules),
      db.select({ total: count() }).from(lessons),
      db.select({ total: count() }).from(activities),
      db.query.enrollments.findMany({
        with: {
          user: true,
          course: true,
        },
        orderBy: desc(enrollments.createdAt),
        limit: 5,
      }),

      db.select().from(courses).orderBy(desc(courses.createdAt)).limit(5),
    ])

    return {
      totalStudents: totalStudents.total,
      totalEnrollments: totalEnrollments.total,
      totalCourses: totalCourses.total,
      totalArchivedCourses: totalArchivedCourses.total,
      totalPublishedCourses: totalPublishedCourses.total,
      totalModules: totalModules.total,
      totalLessons: totalLessons.total,
      totalActivities: totalActivities.total,
      recentEnrollments,
      recentCourses,
    }
  },
)
const querySchema = z.object({
  query: z.string().optional(),
})
export const getStudentsData = createServerFn({ method: 'GET' })
  .validator(querySchema)
  .handler(async ({ data }) => {
    await requireAdmin('view students')
    const [enrolledTotal] = await db
      .select({ total: count() })
      .from(enrollments)
    const [studentsTotal] = await db.select({ total: count() }).from(user)
    const q = data.query?.trim()
    const studentsList = await db.query.user.findMany({
      where: data.query
        ? or(ilike(user.name, `%${q}%`), ilike(user.email, `%${q}%`))
        : undefined,
      with: {
        enrollments: {
          with: {
            course: true,
          },
        },
      },
    })
    return {
      studentsList,
      enrolledTotal: enrolledTotal.total,
      studentsTotal: studentsTotal.total,
    }
  })
export const getAnalyticsData = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAdmin('view analytics')

    const [[enrolledTotal], [studentsTotal]] = await Promise.all([
      db.select({ total: count() }).from(enrollments),
      db.select({ total: count() }).from(user),
    ])

    const totalActiveSessions = await db
      .select({ total: count() })
      .from(session)
      .where(gt(session.expiresAt, new Date()))

    const enrollmentTrends = await db
      .select({
        date: sql<string>`DATE(${enrollments.createdAt})`,
        enrollments: count(),
      })
      .from(enrollments)
      .where(sql`${enrollments.createdAt} >= NOW() - INTERVAL '1 MONTH'`)
      .groupBy(sql`DATE(${enrollments.createdAt})`)
      .orderBy(sql`DATE(${enrollments.createdAt})`)
    const enrollmentByCourse = await db
      .select({
        courseId: courses.id,
        courseName: courses.title,
        totalEnrollments: count(enrollments.id),
      })
      .from(enrollments)
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .groupBy(courses.id, courses.title)
      .orderBy(desc(count(enrollments.id)))

    const recentLessonsProgress = await db.query.lessonProgress.findMany({
      where: eq(lessonProgress.status, 'completed'),
      with: {
        lesson: {
          with: {
            module: { with: { course: true } },
          },
        },
        user: true,
      },
      orderBy: desc(lessonProgress.createdAt),
      limit: 5,
    })

    const recentEnrollmentsProgress = await db.query.enrollments.findMany({
      with: { user: true, course: true },
      orderBy: desc(enrollments.createdAt),
      limit: 5,
    })

    const coursesPerformance = await db
      .select({
        courseId: courses.id,
        courseName: courses.title,
        enrolled: sql<number>`COUNT(${enrollments.id})`,
        completed: sql<number>`
        COUNT(DISTINCT CASE
        WHEN NOT EXISTS (
      SELECT 1
      FROM ${courseModules}
      JOIN ${lessons} ON ${lessons.moduleId} = ${courseModules.id}
      LEFT JOIN ${lessonProgress}
        ON ${lessonProgress.lessonId} = ${lessons.id}
       AND ${lessonProgress.userId} = ${enrollments.userId}
       AND ${lessonProgress.status} = 'completed'
      WHERE ${courseModules.courseId} = ${courses.id}
        AND ${lessonProgress.id} IS NULL
    )
    THEN ${enrollments.id}
  END)
`,
      })
      .from(courses)
      .leftJoin(enrollments, eq(enrollments.courseId, courses.id))
      .groupBy(courses.id, courses.title)

    return {
      enrolledTotal: enrolledTotal.total,
      studentsTotal: studentsTotal.total,
      totalActiveSessions: totalActiveSessions[0].total,
      enrollmentTrends,
      enrollmentByCourse,
      recentLessonsProgress,
      recentEnrollmentsProgress,
      coursesPerformance,
    }
  },
)
export const getAssignmentsList = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAdmin('view assignments')

    const assignmentActivities = await db.query.activities.findMany({
      where: eq(activities.type, 'assignment'),
      with: {
        attempts: {
          with: {
            user: true,
          },
        },
      },
    })
    const assignMentsList = assignmentActivities.flatMap(
      ({ attempts, ...activity }) =>
        attempts.map((attempt) => ({ ...attempt, activity })),
    )

    return {
      totalAssignments: assignMentsList.length,
      totalSubmittedAssignments: assignMentsList.filter(
        (attempt) => attempt.status === 'submitted',
      ).length,
      totalGradedAssignments: assignMentsList.filter(
        (attempt) => attempt.status === 'graded',
      ).length,
      assignMentsList,
    }
  },
)
