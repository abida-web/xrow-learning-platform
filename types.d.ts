import type { activityAttempts } from '#/db/schema'
import type { InferSelectModel } from 'drizzle-orm'

// ---- shared content types ----
export type VideoContent = { url: string; duration?: number }
export type ReadingContent = { body: string }

export type PracticeContent = {
  instructions: string
  questions: { question: string; answer: string; hint?: string }[]
}
export type PracticeQuetsions = {
  question: string
  answer: string
  hint?: string
}
export type QuizQuestions = {
  question: string
  options: string[]
  correctAnswer: string
  explanation?: string
}
export type QuizContent = {
  instructions?: string
  passingScore?: number
  questions: {
    question: string
    options: string[]
    correctAnswer: string
    explanation?: string
  }[]
}

export type CodingChallengeContent = {
  instructions: string
  language: string
  starterCode?: string
  solution?: string
  testCases: { input: string; expectedOutput: string }[]
}

export type AssignmentContent = {
  instructions: string
  submissionType: string
  maxScore?: number
}

export interface ContentCode {
  language: string
  value: string
}
export interface ContentSection {
  heading: string
  body: string
  code: ContentCode | null
}
export interface Content {
  introduction: string
  sections: ContentSection[]
  keyNotes: string[]
}

// ---- content union (what goes in activities.content) ----
export type ActivityContent =
  | VideoContent
  | Content
  | PracticeContent
  | QuizContent
  | CodingChallengeContent
  | AssignmentContent

// ---- base activity ----
interface BaseActivity {
  id: string
  title: string
  position: number
  lessonId: string
  isRequired: boolean | null
  createdAt: Date
  updatedAt: Date
}

interface BaseActivity {
  id: string
  title: string
  position: number
  lessonId: string
  isRequired: boolean | null
  createdAt: Date
  updatedAt: Date
}

export type Activity =
  | (BaseActivity & { type: 'video'; content: VideoContent | null })
  | (BaseActivity & { type: 'content'; content: Content | null })
  | (BaseActivity & { type: 'practice'; content: PracticeContent | null })
  | (BaseActivity & { type: 'quiz'; content: QuizContent | null })
  | (BaseActivity & {
      type: 'coding_challenge'
      content: CodingChallengeContent | null
    })
  | (BaseActivity & { type: 'assignment'; content: AssignmentContent | null })
export type Lesson = {
  id: string
  title: string
  createdAt: Date
  updatedAt: Date
  description: string | null
  position: number | null | undefined
  moduleId: string
}

export type LessonWithActivities = Lesson & {
  activities: Activity[]
}

export type ActivityAttempt = InferSelectModel<typeof activityAttempts>
// ---- course & module types ----

export type CourseStatus = 'draft' | 'published' | 'archived'

export type Course = {
  id: string
  title: string
  description: string | null
  status: CourseStatus
  createdAt: Date
  updatedAt: Date
  modules: CourseModule[]
}

export type CourseModule = {
  id: string
  title: string
  description: string | null
  position: number
  courseId: string
  createdAt: Date
  updatedAt: Date
  lessons?: Lesson[]
}
