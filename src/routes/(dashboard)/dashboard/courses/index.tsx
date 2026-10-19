import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { getPublishedCourses } from '#/db-queries/course-queries'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  Code2,
  Layers2Icon,
  Search,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'

const searchSchema = z.object({
  query: z.string().catch(''),
})

export const Route = createFileRoute('/(dashboard)/dashboard/courses/')({
  component: RouteComponent,
  validateSearch: searchSchema,
})

function RouteComponent() {
  const [query, setQuery] = useState('')

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses', query],
    queryFn: () => getPublishedCourses({ data: query }),
    placeholderData: (prev) => prev,
  })

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8">
      {/* Page heading */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <Badge className="mb-4 border border-orange-200 bg-orange-100 text-orange-700 hover:bg-orange-100">
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            Start learning
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Explore courses
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Discover new skills, build your programming knowledge, and take the
            next step in your coding journey.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-orange-600" />
              {courses.length} {courses.length === 1 ? 'course' : 'courses'}{' '}
              available
            </span>
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span>Learn at your own pace</span>
          </div>
        </div>

        <Code2
          aria-hidden="true"
          className="absolute -bottom-5 -right-3 h-36 w-36 rotate-12 text-orange-200/50 sm:right-8 sm:h-44 sm:w-44"
          strokeWidth={1}
        />
      </section>

      {/* Search and results heading */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Find your next course
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse available courses and choose where to begin.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search courses..."
              aria-label="Search courses by title"
              className="h-11 rounded-xl border-slate-200 bg-background pl-9 focus-visible:ring-orange-500"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between border-b pb-3">
          <p className="text-sm font-medium text-slate-700">
            {query.trim() ? 'Search results' : 'All courses'}
          </p>
          <span className="text-sm text-muted-foreground">
            {courses.length} found
          </span>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border bg-muted/40"
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && courses.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              {query.trim() ? (
                <Search className="h-6 w-6" />
              ) : (
                <BookOpen className="h-6 w-6" />
              )}
            </div>

            <h3 className="mt-5 text-lg font-semibold text-slate-900">
              {query.trim() ? 'No courses found' : 'No courses available yet'}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              {query.trim()
                ? `We couldn't find any courses matching "${query.trim()}". Try a different title.`
                : 'New courses will appear here as soon as they are published. Please check back soon.'}
            </p>

            {query.trim() && (
              <Button
                variant="outline"
                className="mt-5 rounded-lg"
                onClick={() => setQuery('')}
              >
                Clear search
              </Button>
            )}
          </div>
        )}

        {/* Course grid */}
        {!isLoading && courses.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-card transition-all duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-950/5"
              >
                {/* Card banner */}
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-amber-500">
                  <div className="absolute -right-8 -top-10 size-36 rounded-full border border-white/20" />
                  <div className="absolute -bottom-14 -left-6 size-36 rounded-full border border-white/20" />

                  <div className="relative flex size-16 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-sm backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                    <Code2 className="h-8 w-8" strokeWidth={1.7} />
                  </div>

                  <Badge className="absolute right-3 top-3 border border-white/30 bg-white/20 text-white hover:bg-white/30">
                    <BookOpen className="mr-1 h-3 w-3" />
                    Course
                  </Badge>
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold leading-7 text-slate-900 transition-colors group-hover:text-orange-600">
                      {course.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">
                      {course.description ||
                        'Explore the lessons and build your programming skills step by step.'}
                    </p>

                    <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                        <Layers2Icon />
                      </span>
                      <span>Modules and lessons</span>
                    </div>
                  </div>

                  <div className="mt-5 border-t pt-4 text-white">
                    <Button
                      asChild
                      className="h-11 w-full rounded-xl bg-slate-900 text-white transition-colors hover:bg-orange-600"
                    >
                      <Link
                        to="/dashboard/courses/$courseId"
                        params={{ courseId: course.id }}
                      >
                        View course
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
