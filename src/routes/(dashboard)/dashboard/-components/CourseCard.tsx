import { Link } from '@tanstack/react-router'
import { BookOpen, CircleCheck } from 'lucide-react'

type CourseProgress = {
  id: string
  name: string
  progress: number
  completedLessons: number
  totalLessons: number
}

type CourseCardProps = {
  course: CourseProgress
}

const CourseCard = ({ course }: CourseCardProps) => {
  return (
    <Link
      search={{ query: '' }}
      params={{ courseId: course.id }}
      to="/dashboard/courses/$courseId"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
          {course.name}
        </h3>
        <span className="shrink-0 text-xs font-medium text-slate-500">
          {course.progress}%
        </span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-orange-500 transition-all"
          style={{ width: `${course.progress}%` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-green-100 text-green-700">
            <CircleCheck className="h-3 w-3" />
          </span>
          <p className="text-[13px] font-semibold text-green-900">
            {course.completedLessons} completed
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
            <BookOpen className="h-3 w-3" />
          </span>
          <p className="text-[13px] font-semibold text-purple-900">
            {course.totalLessons} total lessons
          </p>
        </div>
      </div>
    </Link>
  )
}

export default CourseCard
