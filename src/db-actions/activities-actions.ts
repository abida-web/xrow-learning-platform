import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '#/db/index'
import { activities } from '#/db/schema'
import { and, eq } from 'drizzle-orm'
import type { ActivityContent } from '../../types'
import { requireAdmin } from '#/lib/require-admin'

const createActivitySchema = z.object({
  title: z.string().min(1),
  type: z.enum([
    'video',
    'content',
    'practice',
    'quiz',
    'coding_challenge',
    'assignment',
  ]),
  lessonId: z.string().uuid(),
  content: z.string().max(1_000_000),
  position: z.number().int().nonnegative().optional(),
  isRequired: z.boolean(),
})

const editActivitySchema = z.object({
  title: z.string().min(1),
  type: z.enum([
    'video',
    'content',
    'practice',
    'quiz',
    'coding_challenge',
    'assignment',
  ]),
  lessonId: z.string().uuid(),
  content: z.string().max(1_000_000),
  position: z.number().int().nonnegative().optional(),
  isRequired: z.boolean(),
  activityId: z.string().uuid(),
})

const deleteActivitySchema = z.object({
  activityId: z.string().uuid(),
})

const activityContentSchemas = {
  video: z.object({
    url: z.string().url(),
    duration: z.number().optional(),
  }),
  content: z.object({
    introduction: z.string(),
    sections: z.array(
      z.object({
        heading: z.string(),
        body: z.string(),
        code: z.object({ language: z.string(), value: z.string() }).nullable(),
      }),
    ),
    keyNotes: z.array(z.string()),
  }),
  practice: z.object({
    instructions: z.string(),
    questions: z
      .array(
        z.object({
          question: z.string().min(1),
          answer: z.string().min(1),
          hint: z.string().optional(),
        }),
      )
      .min(1),
  }),
  quiz: z.object({
    instructions: z.string().optional(),
    passingScore: z.number().optional(),
    questions: z
      .array(
        z.object({
          question: z.string().min(1),
          options: z.array(z.string().min(1)).min(2),
          correctAnswer: z.string().min(1),
          explanation: z.string().optional(),
        }),
      )
      .min(1)
      .superRefine((questions, context) => {
        questions.forEach((question, index) => {
          if (!question.options.includes(question.correctAnswer)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Correct answer must be one of the question options',
              path: [index, 'correctAnswer'],
            })
          }
        })
      }),
  }),
  coding_challenge: z.object({
    instructions: z.string(),
    language: z.string().min(1),
    starterCode: z.string().optional(),
    testCases: z
      .array(
        z.object({
          input: z.string(),
          expectedOutput: z.string(),
        }),
      )
      .min(1),
  }),
  assignment: z.object({
    instructions: z.string(),
    submissionType: z.string().trim().min(1),
    maxScore: z.number().int().positive().optional(),
  }),
} satisfies Record<
  z.infer<typeof createActivitySchema>['type'],
  z.ZodType<ActivityContent>
>

function parseActivityContent(
  type: z.infer<typeof createActivitySchema>['type'],
  rawContent: string,
): ActivityContent {
  let content: unknown
  try {
    content = JSON.parse(rawContent)
  } catch {
    throw new Error('Activity content must be valid JSON')
  }

  const parsed = activityContentSchemas[type].safeParse(content)
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
    throw new Error(`Invalid ${type} activity content: ${detail}`)
  }

  return parsed.data
}

export const createActivity = createServerFn({ method: 'POST' })
  .validator(createActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('create activity')

    const [activity] = await db
      .insert(activities)
      .values({
        lessonId: data.lessonId,
        title: data.title,
        type: data.type,
        content: parseActivityContent(data.type, data.content),
        position: data.position,
        isRequired: data.isRequired,
      })
      .returning()

    return activity
  })

export const editeActivity = createServerFn({ method: 'POST' })
  .validator(editActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit activity')

    const [activity] = await db
      .update(activities)
      .set({
        title: data.title,
        type: data.type,
        content: parseActivityContent(data.type, data.content),
        position: data.position,
        isRequired: data.isRequired,
      })
      .where(
        and(
          eq(activities.id, data.activityId),
          eq(activities.lessonId, data.lessonId),
        ),
      )
      .returning()

    if (!activity) throw new Error('Activity not found')

    return activity
  })

export const deleteActivity = createServerFn({ method: 'POST' })
  .validator(deleteActivitySchema)
  .handler(async ({ data }) => {
    await requireAdmin('delete activity')

    const [deleted] = await db
      .delete(activities)
      .where(eq(activities.id, data.activityId))
      .returning()

    if (!deleted) throw new Error('Acticivity not found')

    return deleted
  })
