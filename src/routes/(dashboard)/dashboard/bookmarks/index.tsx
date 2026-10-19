import { getStudentBookmarks } from '#/db-queries/course-queries'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Bookmark, Code2, Search } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { removeBookMark } from '#/db-actions/bookmark-actions'
import { Input } from '#/components/ui/input'
import { useState } from 'react'

export const Route = createFileRoute('/(dashboard)/dashboard/bookmarks/')({
  component: RouteComponent,
})

function RouteComponent() {
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const { data: bookmarks, isLoading } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => getStudentBookmarks(),
  })
  const bookmarkMutation = useMutation({
    mutationFn: async ({ lessonId }: { lessonId: string }) =>
      removeBookMark({ data: { lessonId } }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
  })
  const isEmpty = !isLoading && (bookmarks?.length ?? 0) === 0
  const filteredBookmarks = bookmarks?.filter((bm) =>
    bm.lesson.title.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <div>
      {/* Header */}
      <section className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <Bookmark className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Bookmarks
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep your favorite learning resources close.
            </p>
          </div>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search lessons..."
            aria-label="Search bookmarks by title"
            className="h-11 rounded-xl border-slate-200 bg-background pl-9 focus-visible:ring-orange-500"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </section>

      {/* Loading */}
      {isLoading && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      )}

      {/* Empty */}
      {isEmpty && (
        <section className="mt-6 flex flex-col text-white items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <Bookmark className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            Your learning library starts here
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Save courses and lessons you want to revisit. They'll be collected
            here for easy access.
          </p>
          <Button asChild className="mt-4 rounded-full  bg-slate-950">
            <Link search={{ query: '' }} to="/dashboard/courses">
              <BookOpen className="mr-2 size-4" />
              Browse courses
            </Link>
          </Button>
        </section>
      )}

      {!isLoading && !isEmpty && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBookmarks?.map((bm) => {
            const isRemovingThis =
              bookmarkMutation.isPending &&
              bookmarkMutation.variables?.lessonId === bm.lessonId

            return (
              <div
                key={bm.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-blue-100 text-blue-600">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Remove bookmark"
                    disabled={isRemovingThis}
                    onClick={() =>
                      bookmarkMutation.mutate({ lessonId: bm.lessonId })
                    }
                  >
                    <Bookmark
                      className={`size-4 transition-colors ${
                        isRemovingThis
                          ? 'fill-slate-200 stroke-slate-300'
                          : 'fill-orange-500 stroke-orange-500'
                      }`}
                    />
                  </Button>
                </div>

                <Link
                  to="/dashboard/courses/$courseId/lessons/$lessonId"
                  params={{
                    courseId: String(bm.lesson.module.courseId),
                    lessonId: String(bm.lessonId),
                  }}
                  className="mt-3 text-lg font-semibold text-slate-900 line-clamp-2 hover:text-orange-600"
                >
                  {bm.lesson.title}
                </Link>

                <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                  {bm.lesson.description}
                </p>

                <p className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                  <BookOpen className="h-4 w-4 text-orange-500" />
                  <span>{bm.lesson.module.title}</span>
                </p>
                <div className=" bg-gray-300 w-full h-px my-3"></div>
                <Link
                  to="/dashboard/courses/$courseId/lessons/$lessonId"
                  params={{
                    courseId: bm.lesson.module.courseId,
                    lessonId: bm.lessonId,
                  }}
                  className="flex items-center justify-between text-sm text-orange-500"
                >
                  <span className=" font-semibold">Open lesson</span>
                  <ArrowRight className=" h-4 w-4" />
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
