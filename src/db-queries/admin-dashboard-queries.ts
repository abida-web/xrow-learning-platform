import { auth } from '#/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { db } from '#/db/index'
import { count, desc, eq } from 'drizzle-orm'
import {
  activities,
  courseModules,
  courses,
  enrollments,
  lessons,
  user,
} from '#/db/schema'

export const getAdminDashboardData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')
    if (session.user.role !== 'admin')
      throw new Error('You are not allowed to have access')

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
