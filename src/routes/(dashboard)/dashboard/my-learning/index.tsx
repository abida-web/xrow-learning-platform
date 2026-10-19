import { Button } from '#/components/ui/button'
import { studentLearningData } from '#/db-queries/studen-queries'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import {
  BookOpen,
  CheckCircle2,
  CircleCheck,
  GraduationCap,
  TrendingUp,
} from 'lucide-react'
import CourseCard from '../-components/CourseCard'

export const Route = createFileRoute('/(dashboard)/dashboard/my-learning/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: learningData } = useQuery({
    queryKey: ['learning-data'],
    queryFn: () => studentLearningData(),
  })
  const cards = [
    {
      label: 'Enrolled Courses',
      value: Number(learningData?.totalEnrollments),
      subtext: "courses you're enrolled in",
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Overall Progress',
      value: `${Number(learningData?.totalProgress)}%`,
      subtext: 'across all lessons',
      icon: TrendingUp,
      accent: 'bg-orange-50 text-orange-600',
      progress: learningData?.totalProgress,
    },
    {
      label: 'Completed courses',
      value: Number(learningData?.completedCourses),
      subtext: `out of ${learningData?.totalEnrollments} courses`,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ]
  return (
    <div>
      <section>
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <GraduationCap className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My learning
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep learning, keep growing, one lesson at a time.
            </p>
          </div>
        </div>
      </section>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      <div className="py-3">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Your courses
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick up where you left off.
        </p>
      </div>
      {learningData?.coursesProgress.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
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
        <div className="grid grid-cols-1 gap-4 ">
          {learningData?.coursesProgress.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
