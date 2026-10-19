import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '#/db/index'
import { activities, activityAttempts, courses, enrollments } from '#/db/schema'
import { auth } from '#/lib/auth'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { and, eq, sql } from 'drizzle-orm'
import slugify from 'slugify'
import { Rustbox, RustboxRateLimitError } from 'rustbox'
import type { AssignmentContent } from '../../types'
import { updateLessonProgress } from '#/server/progress'

const rustbox = new Rustbox(process.env.RUSTBOX_API_KEY!)

const createCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']),
})

const editCourseSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']),
})

const deleteCourseSchema = z.object({
  courseId: z.string().uuid(),
})

async function requireAdmin(action: string) {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) throw new Error('You need to have an account')
  if (session.user.role !== 'admin')
    throw new Error(`You are not allowed to ${action}`)

  return session
}

export const createCourse = createServerFn({ method: 'POST' })
  .validator(createCourseSchema)
  .handler(async ({ data }) => {
    await requireAdmin('create course')

    const [course] = await db
      .insert(courses)
      .values({
        title: data.title,
        slug: slugify(data.title, { lower: true }),
        description: data.description,
        status: data.status,
      })
      .returning()

    return course
  })

export const editCourse = createServerFn({ method: 'POST' })
  .validator(editCourseSchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit course')

    const { courseId } = data
    const [course] = await db
      .update(courses)
      .set({
        title: data.title,
        slug: slugify(data.title, { lower: true }),
        description: data.description,
        status: data.status,
      })
      .where(eq(courses.id, courseId))
      .returning()

    if (!course) throw new Error('Course not found')

    return course
  })

const updateCourseStatusSchema = z.object({
  courseId: z.string().uuid(),
  status: z.enum(['draft', 'published', 'archived']),
})

export const updateCourseStatus = createServerFn({ method: 'POST' })
  .validator(updateCourseStatusSchema)
  .handler(async ({ data }) => {
    await requireAdmin('update the status')

    const { courseId, status } = data
    const [course] = await db
      .update(courses)
      .set({ status })
      .where(eq(courses.id, courseId))
      .returning()

    if (!course) throw new Error('Course not found')

    return course
  })

export const deleteCourse = createServerFn({ method: 'POST' })
  .validator(deleteCourseSchema)
  .handler(async ({ data }) => {
    await requireAdmin('delete course')

    const { courseId } = data
    const deletedCourse = await db
      .delete(courses)
      .where(eq(courses.id, courseId))
      .returning()

    return deletedCourse
  })
const enrollmentSchema = z.object({
  courseId: z.string(),
})
export const enrollToCourse = createServerFn({ method: 'POST' })
  .validator(enrollmentSchema)
  .handler(async ({ data }) => {
    const { courseId } = data

    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) {
      throw new Error('You need to have an account')
    }

    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    })
    if (!course) {
      throw new Error('Course no longer exists')
    }
    if (course.status !== 'published') {
      throw new Error('Course is not published yet')
    }
    const existingEnrollment = await db.query.enrollments.findFirst({
      where: and(
        eq(enrollments.courseId, courseId),
        eq(enrollments.userId, session.user.id),
      ),
    })

    if (!existingEnrollment) {
      await db.insert(enrollments).values({
        userId: session.user.id,
        courseId,
        status: 'active',
      })
    }

    return { success: true }
  })
const submitPracticeSchema = z.object({
  practiceQueAns: z.record(z.coerce.number(), z.string().min(1)),
  activityId: z.string(),
  courseId: z.string(),
})
export const submitPractice = createServerFn({ method: 'POST' })
  .validator(submitPracticeSchema)
  .handler(async ({ data }) => {
    const { activityId, practiceQueAns, courseId } = data

    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You must be logged in to submit answers')

    const activity = await db.query.activities.findFirst({
      where: and(eq(activities.id, activityId)),
    })
    if (!activity || activity.type !== 'practice')
      throw new Error('Practice not found')

    const content = activity.content as {
      questions: { question: string; answer: string; hint?: string }[]
    } | null
    const questions = content?.questions ?? []
    if (!questions.length) throw new Error('This activity has no questions')

    const results = questions.map((q, i) => {
      const submitted = (practiceQueAns[i] ?? '').trim()
      const expected = q.answer.trim()
      return {
        index: i,
        question: q.question,
        submitted,
        correctAnswer: q.answer,
        isCorrect: submitted.toLowerCase() === expected.toLowerCase(),
      }
    })
    const score = results.filter((r) => r.isCorrect).length
    const maxScore = questions.length
    const attempt = await db.transaction(async (tx) => {
      const [enrollment] = await tx
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, session.user.id),
            eq(enrollments.courseId, courseId),
          ),
        )

      if (!enrollment) throw new Error('You are not enrolled to course')

      const attempts = await tx.$count(
        activityAttempts,
        and(
          eq(activityAttempts.userId, session.user.id),
          eq(activityAttempts.activityId, activityId),
        ),
      )

      if (attempts >= 3) {
        throw new Error('Maximum attempts reached (3)')
      }

      const [row] = await tx
        .insert(activityAttempts)
        .values({
          userId: session.user.id,
          activityId,
          attemptNumber: sql<number>`(
        SELECT COALESCE(MAX(${activityAttempts.attemptNumber}), 0) + 1
        FROM ${activityAttempts}
        WHERE ${activityAttempts.userId} = ${session.user.id}
          AND ${activityAttempts.activityId} = ${activityId}
      )`,
          answers: results,
          score,
          maxScore,
          status: 'submitted',
          submittedAt: new Date(),
        })
        .returning()

      return row
    })

    return {
      success: true,
      attemptId: attempt.id,
      attemptNumber: attempt.attemptNumber,
      score,
      maxScore,
      results,
    }
  })

export const submitQuizeSchema = z.object({
  quizAns: z.record(z.coerce.number(), z.string().min(1)),
  activityId: z.string(),
  courseId: z.string(),
})

export const submitQuizes = createServerFn({ method: 'POST' })
  .validator(submitQuizeSchema)
  .handler(async ({ data }) => {
    const { activityId, quizAns, courseId } = data

    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You must be logged in to submit answers')

    const activity = await db.query.activities.findFirst({
      where: and(eq(activities.id, activityId)),
    })
    if (!activity || activity.type !== 'quiz') throw new Error('Quiz not found')

    const content = activity.content as {
      questions: {
        question: string
        options: string[]
        correctAnswer: string
        explanation?: string
      }[]
    } | null
    const questions = content?.questions
    if (!questions?.length) throw new Error('This activity has no questions')

    const results = questions.map((q, i) => {
      const submitted = (quizAns[i] ?? '').trim()
      const expected = q.correctAnswer
      return {
        index: i,
        question: q.question,
        submitted,
        correctAnswer: q.correctAnswer,
        isCorrect: submitted.toLowerCase() === expected.toLowerCase(),
      }
    })

    const score = results.filter((r) => r.isCorrect).length
    const maxScore = questions.length

    const attempt = await db.transaction(async (tx) => {
      const [enrollment] = await tx
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, session.user.id),
            eq(enrollments.courseId, courseId),
          ),
        )

      if (!enrollment) throw new Error('You are not enrolled to course')

      const attempts = await tx.$count(
        activityAttempts,
        and(
          eq(activityAttempts.userId, session.user.id),
          eq(activityAttempts.activityId, activityId),
        ),
      )

      if (attempts >= 3) {
        throw new Error('Maximum attempts reached (3)')
      }

      const [row] = await tx
        .insert(activityAttempts)
        .values({
          userId: session.user.id,
          activityId,
          attemptNumber: sql<number>`(
            SELECT COALESCE(MAX(${activityAttempts.attemptNumber}), 0) + 1
            FROM ${activityAttempts}
            WHERE ${activityAttempts.userId} = ${session.user.id}
              AND ${activityAttempts.activityId} = ${activityId}
          )`,
          answers: results,
          score,
          maxScore,
          status: 'submitted',
          submittedAt: new Date(),
        })
        .returning()
      await updateLessonProgress(session.user.id, activity.lessonId)
      return row
    })

    return {
      success: true,
      attemptId: attempt.id,
      attemptNumber: attempt.attemptNumber,
      score,
      maxScore,
      results,
    }
  })
export const codingChallengeSchema = z.object({
  code: z.string(),
  activityId: z.string(),
  courseId: z.string(),
})

export const submitcodingChallenge = createServerFn({ method: 'POST' })
  .validator(codingChallengeSchema)
  .handler(async ({ data }) => {
    const { activityId, code, courseId } = data

    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You must be logged in to run test cases')

    const activity: any = await db.query.activities.findFirst({
      where: and(eq(activities.id, activityId)),
    })
    if (!activity || activity.type !== 'coding_challenge')
      throw new Error('Coding challenge not found')

    const testCases: { input: string; expectedOutput: string }[] =
      activity.content?.testCases ?? []
    if (!testCases.length) throw new Error('No test cases')

    const wrappedCode = `
${code}

const input = require('fs').readFileSync(0, 'utf8').trim()
const result = solution(input)
console.log(
  typeof result === 'object' && result !== null
    ? JSON.stringify(result)
    : String(result)
)
`

    const results = await Promise.all(
      testCases.map(async (tc) => {
        try {
          const res = await rustbox.run({
            language: activity.content.language,
            code: wrappedCode,
            stdin: tc.input,
          })

          const stdout = (res.output?.stdout ?? '').trim()
          const lastLine = stdout.split('\n').at(-1)?.trim() ?? ''
          const passed =
            res.result?.verdict === 'AC' &&
            lastLine === tc.expectedOutput.trim()

          return {
            passed,
            got: lastLine,
            want: tc.expectedOutput,
            error: passed ? null : (res.result?.verdict ?? 'UNKNOWN'),
          }
        } catch (e) {
          console.error('rustbox error:', e)
          if (e instanceof RustboxRateLimitError) {
            return {
              passed: false,
              got: '',
              want: tc.expectedOutput,
              error: 'Rate limited — try again shortly',
            }
          }
          return {
            passed: false,
            got: '',
            want: tc.expectedOutput,
            error: 'Execution failed',
          }
        }
      }),
    )

    const score = results.filter((r) => r.passed).length
    const maxScore = testCases.length

    const attempt = await db.transaction(async (tx) => {
      const [enrollment] = await tx
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, session.user.id),
            eq(enrollments.courseId, courseId),
          ),
        )
        .for('update')

      if (!enrollment) throw new Error('You are not enrolled to course')

      const attempts = await tx.$count(
        activityAttempts,
        and(
          eq(activityAttempts.userId, session.user.id),
          eq(activityAttempts.activityId, activityId),
        ),
      )

      if (attempts >= 3) throw new Error('Maximum attempts reached (3)')

      const [row] = await tx
        .insert(activityAttempts)
        .values({
          userId: session.user.id,
          activityId,
          attemptNumber: sql<number>`(
            SELECT COALESCE(MAX(${activityAttempts.attemptNumber}), 0) + 1
            FROM ${activityAttempts}
            WHERE ${activityAttempts.userId} = ${session.user.id}
              AND ${activityAttempts.activityId} = ${activityId}
          )`,
          answers: results,
          score,
          maxScore,
          status: 'submitted',
          submittedAt: new Date(),
        })
        .returning()
      await updateLessonProgress(session.user.id, activity.lessonId)
      return row
    })

    return {
      success: true,
      attemptId: attempt.id,
      attemptNumber: attempt.attemptNumber,
      score,
      maxScore,
      results,
    }
  })

export const submitAssignmentSchema = z.object({
  githubUrl: z.string().url(),
  activityId: z.string(),
  courseId: z.string(),
})

export const submitAssignment = createServerFn({ method: 'POST' })
  .validator(submitAssignmentSchema)
  .handler(async ({ data }) => {
    const { activityId, githubUrl, courseId } = data

    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You must be logged in to submit assignment')

    const activity = await db.query.activities.findFirst({
      where: and(eq(activities.id, activityId)),
    })
    if (!activity || activity.type !== 'assignment')
      throw new Error('Assignment not found')

    const content = activity.content as AssignmentContent

    const maxScore = content.maxScore ?? 100

    const attempt = await db.transaction(async (tx) => {
      const [enrollment] = await tx
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, session.user.id),
            eq(enrollments.courseId, courseId),
          ),
        )
        .for('update')

      if (!enrollment) throw new Error('You are not enrolled to course')

      const attempts = await tx.$count(
        activityAttempts,
        and(
          eq(activityAttempts.userId, session.user.id),
          eq(activityAttempts.activityId, activityId),
        ),
      )

      if (attempts >= 1) {
        throw new Error('You have already submitted this assignment')
      }

      const [row] = await tx
        .insert(activityAttempts)
        .values({
          userId: session.user.id,
          activityId,
          attemptNumber: sql<number>`(
            SELECT COALESCE(MAX(${activityAttempts.attemptNumber}), 0) + 1
            FROM ${activityAttempts}
            WHERE ${activityAttempts.userId} = ${session.user.id}
              AND ${activityAttempts.activityId} = ${activityId}
          )`,
          answers: [
            {
              index: 0,
              question: 'Submission URL',
              submitted: githubUrl,
              correctAnswer: '',
              isCorrect: false,
            },
          ],
          score: 0,
          maxScore,
          status: 'submitted',
          submittedAt: new Date(),
        })
        .returning()

      return row
    })
    await updateLessonProgress(session.user.id, activity.lessonId)
    return {
      success: true,
      attemptId: attempt.id,
      attemptNumber: attempt.attemptNumber,
      maxScore,
    }
  })
