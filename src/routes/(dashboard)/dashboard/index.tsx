import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { getDashboardData } from '#/db-queries/student-dashboard-queries'
import { db } from '#/db/index'
import { courseModules, courses, lessons } from '#/db/schema'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, ilike } from 'drizzle-orm'
import { auth } from '#/lib/auth'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { z } from 'zod'
import {
  ArrowRight,
  ArrowRightIcon,
  BookOpen,
  CheckCircle2,
  CircleCheck,
  List,
  Search,
  TargetIcon,
} from 'lucide-react'
import { useState } from 'react'

export const getSearchData = createServerFn({ method: 'GET' })
  .validator(z.object({ query: z.string().trim().max(100) }))
  .handler(async ({ data }) => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })
    if (!session) throw new Error('You need to have an account')

    const q = data.query
    if (q.length < 2) {
      return { courses: [], modules: [], lessons: [] }
    }

    const [courseRows, moduleRows, lessonRows] = await Promise.all([
      db
        .select({
          courseId: courses.id,
          courseName: courses.title,
        })
        .from(courses)
        .where(
          and(eq(courses.status, 'published'), ilike(courses.title, `%${q}%`)),
        )
        .limit(5),

      db
        .select({
          moduleId: courseModules.id,
          moduleName: courseModules.title,
          courseId: courseModules.courseId,
        })
        .from(courseModules)
        .innerJoin(courses, eq(courses.id, courseModules.courseId))
        .where(
          and(
            eq(courses.status, 'published'),
            ilike(courseModules.title, `%${q}%`),
          ),
        )
        .limit(5),
      db
        .select({
          id: lessons.id,
          title: lessons.title,
          moduleId: lessons.moduleId,
          moduleName: courseModules.title,
          courseId: courseModules.courseId,
          courseName: courses.title,
        })
        .from(lessons)
        .innerJoin(courseModules, eq(courseModules.id, lessons.moduleId))
        .innerJoin(courses, eq(courses.id, courseModules.courseId))
        .where(
          and(eq(courses.status, 'published'), ilike(lessons.title, `%${q}%`)),
        )
        .limit(5),
    ])
    return { courses: courseRows, modules: moduleRows, lessons: lessonRows }
  })
export const Route = createFileRoute('/(dashboard)/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [query, setQuery] = useState('')
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard-data'],
    queryFn: () => getDashboardData(),
  })
  const { data: results } = useQuery({
    queryKey: ['search', query],
    queryFn: () => getSearchData({ data: { query } }),
    enabled: query.trim().length > 0,
  })
  // queryClient.invalidateQueries({ queryKey: ['dashboard-data'] })
  const cards = [
    {
      label: 'Enrolled Courses',
      value: Number(data?.totalEnrollments),
      subtext: "courses you're enrolled in",
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Overall Progress',
      value: `${Number(data?.totalProgress)}%`,
      subtext: 'across all lessons',
      icon: TargetIcon,
      accent: 'bg-orange-50 text-orange-600',
      progress: data?.totalProgress,
    },
    {
      label: 'Completed Lessons',
      value: Number(data?.completedLessons),
      subtext: `out of ${data?.totalLessons} lessons`,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Lessons',
      value: Number(data?.totalLessons),
      subtext: 'Total lesson',
      icon: List,
      accent: 'bg-purple-100 text-purple-600',
    },
  ]
  return (
    <div className="p-6 max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back! 👋
          </h1>
          <p className="mt-1 text-slate-500">Ready to learn something new?</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, lessons..."
            aria-label="Search"
            className="h-10 rounded-xl border-slate-200 bg-white pl-9 focus-visible:ring-orange-500"
          />

          {query.trim() && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              {results?.courses && results?.courses.length > 0 && (
                <div className="mb-1">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Courses
                  </p>
                  {results?.courses.map((c) => (
                    <Link
                      key={c.courseId}
                      to="/dashboard/courses/$courseId"
                      params={{ courseId: c.courseId }}
                      onClick={() => setQuery('')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      <BookOpen className="h-4 w-4 text-orange-500" />
                      <span className="truncate">{c.courseName}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results?.modules && results?.modules.length > 0 && (
                <div className="mb-1">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Modules
                  </p>
                  {results.modules.map((m) => (
                    <Link
                      key={m.moduleId}
                      to="/dashboard/courses/$courseId"
                      params={{ courseId: m.courseId }}
                      onClick={() => setQuery('')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      <List className="h-4 w-4 text-slate-400" />
                      <span className="truncate">{m.moduleName}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results?.lessons && results.lessons.length > 0 && (
                <div>
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Lessons
                  </p>
                  {results.lessons.map((l) => (
                    <Link
                      key={l.id}
                      to="/dashboard/courses/$courseId/lessons/$lessonId"
                      params={{ courseId: l.courseId, lessonId: l.id }}
                      onClick={() => setQuery('')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      <CircleCheck className="h-4 w-4 text-slate-400" />
                      <span className="truncate">{l.title}</span>
                      <span className="ml-auto truncate text-xs text-slate-400">
                        {l.courseName} / {l.moduleName}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {results?.courses.length === 0 &&
                results?.modules.length === 0 &&
                results.lessons.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-slate-500">
                    No results for "{query.trim()}"
                  </p>
                )}
            </div>
          )}
        </div>
      </div>

      {data?.completedLessons === 0 ? (
        <div>
          {' '}
          <div className="mt-6 rounded-2xl overflow-hidden bg-slate-950 shadow-2xl shadow-slate-900/30 ring-1 ring-white/10">
            {/* Title bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-slate-900 border-b border-white/5">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              <span className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="h-3 w-3 rounded-full bg-green-500" />
              <span className="ml-3 text-[11px] text-slate-500 font-mono">
                journey.tsx
              </span>
            </div>

            {/* Code body */}
            <div className="p-6 font-mono text-sm leading-relaxed">
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">1</span>
                <span className="text-purple-400">const</span>{' '}
                <span className="text-blue-400">journey</span>{' '}
                <span className="text-slate-400">=</span>{' '}
                <span className="text-orange-400">start</span>
                <span className="text-slate-400">();</span>
              </p>
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">2</span>
                <span className="text-slate-400">
                  // Your coding journey starts here
                </span>
              </p>
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">3</span>
                <span className="text-purple-400">await</span>{' '}
                <span className="text-blue-400">learn</span>
                <span className="text-slate-400">({'{'}</span>
              </p>
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">4</span>
                {'  '}
                <span className="text-emerald-400">pace</span>
                <span className="text-slate-400">:</span>{' '}
                <span className="text-amber-300">'your own'</span>
                <span className="text-slate-400">,</span>
              </p>
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">5</span>
                {'  '}
                <span className="text-emerald-400">lessons</span>
                <span className="text-slate-400">:</span>{' '}
                <span className="text-amber-300">'one at a time'</span>
              </p>
              <p className="text-slate-500">
                <span className="text-slate-600 select-none mr-4">6</span>
                <span className="text-slate-400">{'}'});</span>
                <span className="ml-1 inline-block h-4 w-2 bg-orange-400 align-middle animate-pulse" />
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/courses"
            search={{ query: '' }}
            className="mt-5 flex items-end justify-end "
          >
            <Button className=" bg-orange-500 text-white hover:bg-orange-600">
              Explor courses <ArrowRightIcon />
            </Button>
          </Link>
        </div>
      ) : (
        <div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {card.label}
                    </p>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>

                  {typeof card.progress === 'number' ? (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-orange-500 transition-all"
                        style={{ width: `${card.progress}%` }}
                      />
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-400">
                      {card.subtext}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          <h1 className=" text-lg py-3 font-semibold">Continue learning</h1>
          <div className="grid grid-cols-2 gap-4 ">
            {data?.coursesProgress.map((course) => (
              <Link
                to="/dashboard/courses/$courseId"
                params={{ courseId: course.id }}
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <h1 className=" text-sm font-semibold">{course.name}</h1>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {course.progress}% complete
                </p>

                <div className="flex items-center gap-5 mt-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-lg bg-green-100 text-green-700`}
                    >
                      <CircleCheck className="h-3 w-3" />
                    </span>
                    <h2 className=" text-[13px] text-green-900 font-semibold">
                      {course.completedLessons} completed
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 text-purple-700`}
                    >
                      <CircleCheck className="h-3 w-3" />
                    </span>
                    <h2 className=" text-[13px] text-purple-900 font-semibold">
                      {course.totalLessons} total lessons
                    </h2>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md mt-3">
            <div className="flex items-center justify-between border-b pb-2">
              <div className=" flex flex-col">
                <h1 className=" text-lg font-semibold">Recent lessons</h1>
                <p className=" text-slate-500 text-sm">
                  Your latest learning lessons
                </p>
              </div>
              <Link to="/dashboard/progress">
                <Button size={'xs'} variant="ghost">
                  <ArrowRight className="mr-2 h-4 w-4" />
                  View progress
                </Button>
              </Link>
            </div>

            {data?.recentCompletedLessons?.length ? (
              <>
                <div className=" flex flex-col gap-5 mt-2 ">
                  {data.recentCompletedLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-green-800 bg-green-100`}
                        >
                          <CircleCheck className="h-4 w-4" />
                        </span>
                        <h1 className="text-sm font-semibold">
                          {lesson.lesson.title}
                        </h1>
                      </div>
                      <Badge className=" bg-green-300 text-green-900 font-semibold">
                        {lesson.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                <p className=" text-xs text-center text-gray-500 mt-4">
                  Showing your latest 5 completed lessons
                </p>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <CircleCheck className="h-5 w-5" />
                </span>
                <p className="text-sm font-medium text-slate-700">
                  No completed lessons yet
                </p>
                <p className="text-xs text-slate-400">
                  Finish a lesson to see it show up here.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default RouteComponent
