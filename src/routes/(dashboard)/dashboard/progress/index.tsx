import { Button } from '#/components/ui/button'
import { studentProgressData } from '#/db-queries/studen-queries'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  BarChart,
  BookOpen,
  CheckCircle2,
  CircleCheck,
  ListCheck,
  ListChecks,
  Target,
} from 'lucide-react'
import CourseCard from '../-components/CourseCard'

export const Route = createFileRoute('/(dashboard)/dashboard/progress/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: progressData } = useQuery({
    queryKey: ['progress-data'],
    queryFn: () => studentProgressData(),
  })
  const cards = [
    {
      label: 'Enrolled Courses',
      value: Number(progressData?.totalEnrollments),
      subtext: "courses you're enrolled in",
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Average Progress',
      value: `${Number(progressData?.courseAvgProgress)}%`,
      subtext: 'across all lessons',
      icon: Target,
      accent: 'bg-orange-50 text-orange-600',
      progress: progressData?.courseAvgProgress,
    },
    {
      label: 'Completed lessons',
      value: Number(progressData?.totalcompletedLessons),
      subtext: `completed out of courses lessons`,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'SubmittedActivities',
      value: Number(progressData?.totalSubmittedActvities),
      subtext: `completed out of lessons activities`,
      icon: ListChecks,
      accent: 'bg-purple-50 text-purple-600',
    },
  ]
  return (
    <div>
      <section className=" flex items-center justify-between ">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <BarChart className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Progress
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              See how far you've come on your learning journey.
            </p>
          </div>
        </div>
      </section>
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
                <p className="mt-1 text-xs text-slate-400">{card.subtext}</p>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {progressData?.activitieAttemptsScore.map((act) => {
          const percentage = act.totalMaxScore
            ? Math.round((act.totalScore / act.totalMaxScore) * 100)
            : 0

          return (
            <div
              key={act.id}
              className="group rounded-xl border border-orange-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-800 line-clamp-2">
                  {act.name}
                </h3>
                <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-600">
                  {percentage}%
                </span>
              </div>

              <div className="mt-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-gray-900">
                    {act.totalScore}
                  </span>
                  <span className="text-sm text-gray-500">
                    / {act.totalMaxScore}
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-orange-100">
                  <div
                    className="h-full rounded-full bg-orange-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {progressData?.coursesProgress.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <BookOpen className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            No courses yet
          </h3>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            You haven't enrolled in any courses. Browse our catalog to start
            learning.
          </p>
          <Button asChild className="mt-4 rounded-full bg-slate-950">
            <Link search={{ query: '' }} to="/dashboard/courses">
              Browse courses
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 mt-5 ">
          {progressData?.coursesProgress.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
