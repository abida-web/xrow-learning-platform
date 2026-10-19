import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  courseQueryOptions,
  getLessonProgress,
} from '#/db-queries/course-queries'
import { enrollToCourse } from '#/db-actions/courses-actions'
import { db } from '@/db/index'
import { auth } from '#/lib/auth'
import { user } from '#/db/schema'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import {
  ArrowLeft,
  BarChartBig,
  ChevronDown,
  CircleCheck,
  Layers,
  Layers2,
  Lock,
  PlayCircle,
} from 'lucide-react'
import { useState } from 'react'
import { eq } from 'drizzle-orm'

const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) {
    throw redirect({ to: '/login' })
  }

  const userData = await db.query.user.findFirst({
    where: eq(user.id, session.session.userId),
    with: {
      enrollments: true,
    },
  })

  return userData
})

export const Route = createFileRoute(
  '/(dashboard)/dashboard/courses/$courseId/',
)({
  component: RouteComponent,

  loader: async () => {
    const userData = await getSession()

    return { userData }
  },
})

function RouteComponent() {
  const { courseId } = Route.useParams()
  const { userData } = Route.useLoaderData()

  const queryClient = useQueryClient()
  const {
    data: course,
    isPending,
    isError,
  } = useQuery(courseQueryOptions(courseId))

  const enrollCourseMutation = useMutation({
    mutationFn: () => enrollToCourse({ data: { courseId } }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: courseQueryOptions(courseId).queryKey,
      })
    },
  })

  if (isPending) {
    return <CoursePageLoading />
  }

  if (isError || !course) {
    return (
      <div className="rounded-xl border p-8 text-center">
        <h2 className="text-lg font-semibold">Course unavailable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn't load this course. Please try again.
        </p>
        <Link search={{ query: '' }} to="/dashboard/courses">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to courses
          </Button>
        </Link>
      </div>
    )
  }

  if (!userData) {
    return null
  }

  const sortedModules = course.modules
    .slice()
    .sort((a, b) => a.position - b.position)

  const isEnrolled = course.enrollments.some(
    (enrollment) => enrollment.userId === userData.id,
  )
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 text-white">
      {/* Back navigation */}
      <Link to="/dashboard/courses" search={{ query: '' }}>
        <Button variant="ghost" size="sm" className="-ml-2">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to courses
        </Button>
      </Link>

      {/* Course hero */}
      <section className="overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-orange-50 to-amber-100 p-6 sm:p-8">
        <Badge className="mb-4 border border-orange-200 bg-orange-100 text-orange-700 hover:bg-orange-100">
          Beginner
        </Badge>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          {course.title}
        </h1>

        {course.description && (
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            {course.description}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Layers className="h-4 w-4 text-orange-600" />
            <span>
              {course.modules.length}{' '}
              {course.modules.length === 1 ? 'module' : 'modules'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-700">
            <BarChartBig className="h-4 w-4 text-orange-600" />
            <span>Beginner friendly</span>
          </div>
        </div>

        {isEnrolled ? (
          <Button
            asChild
            className="mt-2 w-full rounded-sm bg-slate-950 text-white hover:bg-slate-900"
          >
            <a href="#course-modules">Continue learning</a>
          </Button>
        ) : (
          <Button
            onClick={() => enrollCourseMutation.mutate()}
            disabled={enrollCourseMutation.isPending}
            className="mt-2 w-full rounded-sm bg-slate-950 text-white hover:bg-slate-900 disabled:opacity-50"
          >
            {enrollCourseMutation.isPending ? 'Enrolling...' : 'Enroll now'}
          </Button>
        )}

        {enrollCourseMutation.isError && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            Enrollment failed. Please try again.
          </p>
        )}

        <p className="mt-4 text-xs text-slate-500">
          Focused learning · Learn at your own pace
        </p>
      </section>

      {/* Course modules */}
      <section id="course-modules" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Course content</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore the modules and lessons in this course.
          </p>
        </div>

        {sortedModules.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <Layers className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-3 font-semibold">No modules yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The course content will appear here when modules are added.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {sortedModules.map((module) => (
              <ModuleItem
                key={module.id}
                module={module}
                isEnrolled={isEnrolled}
                courseId={courseId}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

function CoursePageLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-36 rounded bg-muted" />

      <div className="space-y-4 rounded-2xl border p-6 sm:p-8">
        <div className="h-6 w-24 rounded bg-muted" />
        <div className="h-10 w-2/3 rounded bg-muted" />
        <div className="h-4 w-full max-w-xl rounded bg-muted" />
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="h-10 w-40 rounded bg-muted" />
      </div>

      <div className="h-7 w-40 rounded bg-muted" />

      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-20 rounded-xl border bg-muted/30" />
      ))}
    </div>
  )
}

type ModuleItemProps = {
  module: {
    id: string
    title: string
    description?: string | null
    position: number
    lessons?: Array<{
      id: string
      title: string
      position: number
      progress:
        | {
            id: string
            createdAt: Date
            updatedAt: Date
            userId: string
            status: 'completed' | 'in_progress' | 'not_started'
            lessonId: string
            submittedAt: Date | null
          }
        | undefined
    }>
  }
  isEnrolled: boolean
  courseId: string
}

function ModuleItem({ module, isEnrolled, courseId }: ModuleItemProps) {
  const [open, setOpen] = useState(false)

  const lessons = (module.lessons ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)

  const lessonCount = lessons.length

  return (
    <li className="overflow-hidden rounded-xl border bg-card shadow-sm transition-colors hover:border-orange-300">
      {/* Module header */}
      <button
        type="button"
        onClick={() => {
          if (isEnrolled) {
            setOpen((current) => !current)
          }
        }}
        disabled={!isEnrolled}
        aria-expanded={isEnrolled ? open : undefined}
        className="flex w-full items-center gap-4 p-4 text-left disabled:cursor-not-allowed"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          {isEnrolled ? (
            <Layers2 className="h-5 w-5" />
          ) : (
            <Lock className="h-5 w-5" />
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-slate-950">
            {String(module.position).padStart(2, '0')} · {module.title}
          </span>

          {module.description && (
            <span className="mt-1 block line-clamp-1 text-sm text-muted-foreground">
              {module.description}
            </span>
          )}
        </span>

        <span className="whitespace-nowrap text-xs text-muted-foreground">
          {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'}
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Module lessons */}
      {open && isEnrolled && (
        <div className="border-t bg-muted/20 px-4 py-4 sm:px-6">
          {lessonCount === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">
              No lessons have been added to this module yet.
            </p>
          ) : (
            <ul className="space-y-2 text-slate-950">
              {lessons.map((lesson) => {
                const isCompleted = lesson.progress?.status === 'completed'
                const firstIncompleteLesson = lessons.find(
                  (less) => less.progress?.status !== 'completed',
                )
                const unlockedLessonId = firstIncompleteLesson?.id ?? null
                const isUnlocked = isCompleted || lesson.id === unlockedLessonId
                const isLocked = !isUnlocked
                return (
                  <li key={lesson.id}>
                    {isLocked ? (
                      <div className="flex items-center gap-3 rounded-lg p-3 opacity-60">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-gray-500 shadow-sm">
                          <Lock className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-muted-foreground">
                            {String(lesson.position).padStart(2, '0')} ·{' '}
                            {lesson.title}
                          </span>
                        </span>
                      </div>
                    ) : (
                      <Link
                        to="/dashboard/courses/$courseId/lessons/$lessonId"
                        params={{ courseId, lessonId: lesson.id }}
                        className="group flex items-center gap-3 rounded-lg border border-transparent p-3 transition-colors hover:border-orange-200 hover:bg-background"
                      >
                        {isCompleted ? (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-green-600 shadow-sm">
                            <CircleCheck className="h-4 w-4" />
                          </span>
                        ) : (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-orange-600 shadow-sm">
                            <PlayCircle className="h-4 w-4" />
                          </span>
                        )}

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium transition-colors group-hover:text-orange-600">
                            {String(lesson.position).padStart(2, '0')} ·{' '}
                            {lesson.title}
                          </span>
                        </span>

                        <ArrowLeft className="h-4 w-4 rotate-180 text-muted-foreground transition-colors group-hover:text-orange-600" />
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}
