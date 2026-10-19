import { relations } from 'drizzle-orm'
import {
  activities,
  activityAttempts,
  bookmarks,
  courseModules,
  courses,
  enrollments,
  lessonProgress,
  lessons,
  user,
} from './schema'

// ─── Course ──────────────────────────────────────────────────────────────
export const coursesRelation = relations(courses, ({ many }) => ({
  modules: many(courseModules),
  enrollments: many(enrollments),
}))

// ─── Module ──────────────────────────────────────────────────────────────
export const modulesRelation = relations(courseModules, ({ one, many }) => ({
  course: one(courses, {
    fields: [courseModules.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}))

// ─── Lesson ──────────────────────────────────────────────────────────────
export const lessonRelation = relations(lessons, ({ one, many }) => ({
  module: one(courseModules, {
    fields: [lessons.moduleId],
    references: [courseModules.id],
  }),
  activities: many(activities),
  bookmarks: many(bookmarks),
  progress: one(lessonProgress, {
    fields: [lessons.id],
    references: [lessonProgress.lessonId],
  }),
}))

// ─── Activity ────────────────────────────────────────────────────────────
export const activitiesRelation = relations(activities, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [activities.lessonId],
    references: [lessons.id],
  }),
  attempts: many(activityAttempts),
}))

// ─── Enrollment ──────────────────────────────────────────────────────────
export const enrollmentsRelation = relations(enrollments, ({ one }) => ({
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
  user: one(user, {
    fields: [enrollments.userId],
    references: [user.id],
  }),
}))

// ─── Activity Attempt ────────────────────────────────────────────────────
export const activityAttemptsRelation = relations(
  activityAttempts,
  ({ one }) => ({
    activity: one(activities, {
      fields: [activityAttempts.activityId],
      references: [activities.id],
    }),
    user: one(user, {
      fields: [activityAttempts.userId],
      references: [user.id],
    }),
  }),
)

// ─── Lesson Progress ─────────────────────────────────────────────────────
export const lessonProgressRelation = relations(lessonProgress, ({ one }) => ({
  user: one(user, {
    fields: [lessonProgress.userId],
    references: [user.id],
  }),
  lesson: one(lessons, {
    fields: [lessonProgress.lessonId],
    references: [lessons.id],
  }),
}))

// ─── Bookmark ─────────────────────────────────────────────────────
export const bookmarkRelation = relations(bookmarks, ({ one }) => ({
  user: one(user, {
    fields: [bookmarks.userId],
    references: [user.id],
  }),
  lesson: one(lessons, {
    fields: [bookmarks.lessonId],
    references: [lessons.id],
  }),
}))
