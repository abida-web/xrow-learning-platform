import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { getAdminDashboardData } from '#/db-queries/admin-dashboard-queries'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCapIcon,
  IdCard,
  Layers,
  Library,
  ListChecks,
  Plus,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react'

export const Route = createFileRoute('/(admin)/admin/')({
  component: RouteComponent,
})

const CARD_LAYOUT = [
  {
    key: 'students',
    label: 'Students',
    subtext: 'registered students',
    icon: Users,
    accent: 'bg-blue-50 text-blue-600',
  },
  {
    key: 'enrollments',
    label: 'Enrollments',
    subtext: 'total enrollments',
    icon: UserPlus,
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    key: 'courses',
    label: 'Courses',
    subtext: '',
    icon: BookOpen,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    key: 'modules',
    label: 'Modules',
    subtext: 'across all courses',
    icon: Layers,
    accent: 'bg-purple-100 text-purple-600',
  },
  {
    key: 'lessons',
    label: 'Lessons',
    subtext: 'across all modules',
    icon: FileText,
    accent: 'bg-rose-50 text-rose-600',
  },
  {
    key: 'activities',
    label: 'Activities',
    subtext: 'across all lessons',
    icon: ListChecks,
    accent: 'bg-amber-50 text-amber-600',
  },
] as const

function RouteComponent() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => getAdminDashboardData(),
  })

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Failed to load dashboard data.
      </div>
    )
  }

  const stats = {
    students: Number(data?.totalStudents ?? 0),
    enrollments: Number(data?.totalEnrollments ?? 0),
    courses: Number(data?.totalCourses ?? 0),
    publishedCourses: Number(data?.totalPublishedCourses ?? 0),
    archivedCourses: Number(data?.totalArchivedCourses ?? 0),
    modules: Number(data?.totalModules ?? 0),
    lessons: Number(data?.totalLessons ?? 0),
    activities: Number(data?.totalActivities ?? 0),
  }

  const values: Record<(typeof CARD_LAYOUT)[number]['key'], number> = {
    students: stats.students,
    enrollments: stats.enrollments,
    courses: stats.courses,
    modules: stats.modules,
    lessons: stats.lessons,
    activities: stats.activities,
  }

  const subtextFor = (
    key: (typeof CARD_LAYOUT)[number]['key'],
    fallback: string,
  ) =>
    key === 'courses'
      ? `${stats.publishedCourses} published · ${stats.archivedCourses} archived`
      : fallback

  // Empty state: no data at all
  const isEmpty =
    !isLoading &&
    stats.students === 0 &&
    stats.enrollments === 0 &&
    stats.courses === 0 &&
    stats.modules === 0 &&
    stats.lessons === 0 &&
    stats.activities === 0

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="mt-1 text-slate-500">
          Welcome back! Here's what's happening on your platform.
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="group gap-0 py-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center gap-3 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
              <Plus className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold tracking-tight">
                Create a course
              </h3>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                Add a new programming course to your platform.
              </p>
            </div>

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              aria-label="Create a course"
            >
              <Link to="/admin/courses">
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="group gap-0 py-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center gap-3 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
              <Library className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold tracking-tight">
                Manage courses
              </h3>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                Edit courses, modules, lessons, and activities.
              </p>
            </div>

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              aria-label="Manage courses"
            >
              <Link to="/admin/courses">
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="group gap-0 py-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center gap-3 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
              <UsersRound className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold tracking-tight">
                View students
              </h3>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                Explore student accounts and enrollments.
              </p>
            </div>

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              aria-label="View students"
            >
              <Link to="/admin/students">
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      {isEmpty ? (
        <EmptyState />
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CARD_LAYOUT.map((card) => {
            const Icon = card.icon
            const value = values[card.key]
            return (
              <div
                key={card.key}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {card.label}
                  </span>
                  <div
                    className={`flex size-8 items-center justify-center rounded-lg ${card.accent}`}
                  >
                    <Icon className="size-4" />
                  </div>
                </div>

                {isLoading ? (
                  <div className="mt-2 h-7 w-14 animate-pulse rounded-md bg-slate-100" />
                ) : (
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                    {value === 0 ? '—' : value}
                  </p>
                )}

                <p className="mt-0.5 text-xs text-slate-500">
                  {subtextFor(card.key, card.subtext)}
                </p>
              </div>
            )
          })}
        </div>
      )}
      <Card className="mt-6 gap-0 p-6">
        {/* Header — tight spacing, no default Card gap */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Recent enrollments
          </h2>
          <span className="text-xs text-muted-foreground">
            {(data?.recentEnrollments ?? []).length} total
          </span>
        </div>

        {/* List — starts immediately after header */}
        <div className="flex flex-col gap-1.5">
          {(data?.recentEnrollments ?? []).map((da) => (
            <div
              key={da.id}
              className="group flex items-center gap-3 rounded-lg border border-transparent p-2.5 transition-all duration-200 hover:border-border hover:bg-muted/50"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <IdCard className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-medium tracking-tight">
                  {da.user.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {da.course.title}
                </p>
              </div>

              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(da.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          ))}
        </div>
      </Card>
      <Card className="mt-6 gap-0 p-6">
        {/* Header — tight spacing, no default Card gap */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Recent courses
          </h2>
          <span className="text-xs text-muted-foreground">
            {(data?.recentCourses ?? []).length} total
          </span>
        </div>

        {/* List — starts immediately after header */}
        <div className="flex flex-col gap-1.5">
          {(data?.recentCourses ?? []).map((da) => (
            <div
              key={da.id}
              className="group flex items-center gap-3 rounded-lg border border-transparent p-2.5 transition-all duration-200 hover:border-border hover:bg-muted/50"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <GraduationCapIcon className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-medium tracking-tight">
                  {da.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {da.description}
                </p>
              </div>

              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(da.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <BookOpen className="size-6" />
      </div>
      <h2 className="mt-4 font-semibold text-slate-900">No data yet</h2>
      <p className="mt-2 text-sm text-slate-500">
        Once students enroll and courses are published, your overview will
        appear here.
      </p>
    </div>
  )
}
