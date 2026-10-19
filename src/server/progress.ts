import { and, eq, inArray } from 'drizzle-orm'
import { db } from '../db/index'
import { activities, activityAttempts, lessonProgress } from '#/db/schema'

export async function updateLessonProgress(userId: string, lessonId: string) {
  // get the required activities
  const requiredActivities = await db.query.activities.findMany({
    where: and(
      eq(activities.lessonId, lessonId),
      eq(activities.isRequired, true),
    ),
  })

  const requiredActivityIds = requiredActivities.map((a) => a.id)

  // get attempts only for the required activities of this lesson
  const attempts =
    requiredActivityIds.length === 0
      ? []
      : await db.query.activityAttempts.findMany({
          where: and(
            eq(activityAttempts.userId, userId),
            inArray(activityAttempts.activityId, requiredActivityIds),
          ),
        })

  // group attempts by activity
  const attemptsByActivity = new Map<string, typeof attempts>()
  for (const attempt of attempts) {
    const existing = attemptsByActivity.get(attempt.activityId) ?? []
    existing.push(attempt)
    attemptsByActivity.set(attempt.activityId, existing)
  }

  // count completed required activities
  const completedCount = requiredActivities.filter((activity) => {
    const list = attemptsByActivity.get(activity.id) ?? []
    const submitted = list.some((a) => a.status === 'submitted')
    if (!submitted) return false

    if (activity.type === 'quiz') {
      return list.some(
        (att) =>
          att.status === 'submitted' &&
          att.score !== null &&
          att.maxScore !== null &&
          att.score >= att.maxScore * 0.7,
      )
    }

    if (activity.type === 'coding_challenge') {
      return list.some(
        (att) =>
          att.status === 'submitted' &&
          att.score !== null &&
          att.maxScore !== null &&
          att.score >= att.maxScore,
      )
    }

    return submitted
  }).length

  const totalRequired = requiredActivities.length
  const status: 'not_started' | 'in_progress' | 'completed' =
    totalRequired === 0
      ? 'not_started'
      : completedCount === totalRequired
        ? 'completed'
        : completedCount > 0
          ? 'in_progress'
          : 'not_started'

  const existing = await db.query.lessonProgress.findFirst({
    where: and(
      eq(lessonProgress.userId, userId),
      eq(lessonProgress.lessonId, lessonId),
    ),
  })

  // preserve the original submittedAt if the lesson was already completed
  const submittedAt =
    status === 'completed' ? (existing?.submittedAt ?? new Date()) : null

  if (existing) {
    await db
      .update(lessonProgress)
      .set({ status, submittedAt })
      .where(eq(lessonProgress.id, existing.id))
  } else {
    await db.insert(lessonProgress).values({
      userId,
      lessonId,
      status,
      submittedAt,
    })
  }

  return {
    status,
    completedActivities: completedCount,
    totalRequiredActivities: totalRequired,
    percentage:
      totalRequired === 0
        ? 0
        : Math.round((completedCount / totalRequired) * 100),
  }
}
