import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { user } from './auth-schema'
import type { ActivityContent } from '../../../types'

export const courseStatusEnum = pgEnum('course_status', [
  'draft',
  'published',
  'archived',
])

export const courses = pgTable('courses', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  status: courseStatusEnum('status').notNull().default('draft'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const courseModules = pgTable(
  'modules',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => ({
    courseIdx: index('modules_course_id_idx').on(t.courseId),
    coursePositionUnique: uniqueIndex('modules_course_position_uq').on(
      t.courseId,
      t.position,
    ),
  }),
)

export const lessons = pgTable(
  'lessons',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    moduleId: uuid('module_id')
      .notNull()
      .references(() => courseModules.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => ({
    moduleIdx: index('lessons_modules_id_idx').on(t.moduleId),
    modulePositionUnique: uniqueIndex('lessons_module_position_uq').on(
      t.moduleId,
      t.position,
    ),
  }),
)

export const activityTypeEnum = pgEnum('activity_type', [
  'video',
  'content',
  'practice',
  'quiz',
  'coding_challenge',
  'assignment',
])

export const activities = pgTable(
  'activities',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    type: activityTypeEnum('type').notNull(),
    title: text('title').notNull(),
    isRequired: boolean('is_required'),
    position: integer('position').notNull().default(0),
    content: jsonb('content').$type<ActivityContent | null>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => ({
    lessonIdx: index('activities_lesson_id_idx').on(t.lessonId),
    lessonPositionUnique: uniqueIndex('activities_lesson_position_uq').on(
      t.lessonId,
      t.position,
    ),
  }),
)

export const enrollmentStatusEnum = pgEnum('enrollment_status', [
  'active',
  'completed',
  'dropped',
])

export const enrollments = pgTable(
  'enrollments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    status: enrollmentStatusEnum('status').notNull().default('active'),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => ({
    enrollmentCourseStudentUnique: uniqueIndex(
      'enrollment_course_student_uq',
    ).on(t.courseId, t.userId),
    enrollmentUserIdx: index('enrollment_user_idx').on(t.userId),
  }),
)

export const attemptStatusEnum = pgEnum('attempt_status', [
  'in_progress',
  'submitted',
  'graded',
])

export type AttemptAnswer = {
  index: number
  question: string
  submitted: string
  correctAnswer: string
  isCorrect: boolean
}

export type CodingResult = {
  passed: boolean
  got: string
  want: string
  error: string | null
}

export type AttemptPayload = AttemptAnswer[] | CodingResult[]

export const activityAttempts = pgTable(
  'activity_attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),

    activityId: uuid('activity_id')
      .notNull()
      .references(() => activities.id, { onDelete: 'cascade' }),

    attemptNumber: integer('attempt_number').notNull(),

    answers: jsonb('answers').$type<AttemptPayload>(),
    score: integer('score'),
    maxScore: integer('max_score'),

    status: attemptStatusEnum('status').notNull().default('in_progress'),

    startedAt: timestamp('started_at').notNull().defaultNow(),
    submittedAt: timestamp('submitted_at'),
  },
  (t) => ({
    userIdx: index('attempts_user_id_idx').on(t.userId),
    activityIdx: index('attempts_activity_id_idx').on(t.activityId),
    userActivityUnique: uniqueIndex('attempts_user_activity_number_uq').on(
      t.userId,
      t.activityId,
      t.attemptNumber,
    ),
  }),
)
export const lessonProgressEnum = pgEnum('status', [
  'in_progress',
  'not_started',
  'completed',
])
export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),

    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    status: lessonProgressEnum('status').notNull().default('in_progress'),
    submittedAt: timestamp('submitted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => ({
    userLessonUnique: uniqueIndex('lesson_progress_user_lesson_uq').on(
      t.userId,
      t.lessonId,
    ),
  }),
)
export const bookmarks = pgTable(
  'bookmarks',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    userLessonUnique: uniqueIndex('lesson_bookmark_user_lesson_uq').on(
      t.userId,
      t.lessonId,
    ),
  }),
)
export const platformSettings = pgTable('platform_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  platformName: text('platform_name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
