import { getPublishedCourses } from '#/db-queries/course-queries'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Code2, Layers, Rocket } from 'lucide-react'

const Featured = () => {
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: () => getPublishedCourses(),
    placeholderData: (prev) => prev,
  })

  // Show skeletons on first load (no placeholder data available yet)
  const showSkeletons = isLoading && courses.length === 0

  return (
    <div className="mt-10 px-4 sm:px-6 lg:px-0">
      <h3 className="tracking-widest font-semibold text-orange-500 text-sm sm:text-base">
        FEATURED COURSES
      </h3>

      <h1 className="font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight py-1 font-montserrat">
        Start Learning Today
      </h1>

      {/* Header row: stacks on mobile, side-by-side from sm up */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="tracking-wide text-gray-600 text-sm sm:text-base max-w-xl">
          Explore our most popular courses and begin your journey into the world
          of technology.
        </p>
        <Link
          to="/dashboard/courses"
          search={{ query: '' }}
          className="flex items-center gap-2 text-sm font-figtree
             border-b-2 border-transparent
            text-orange-500 hover:border-orange-500
             transition-colors duration-500 self-start sm:self-auto whitespace-nowrap"
        >
          View all Courses
          <Rocket size={18} />
        </Link>
      </div>

      {/* Responsive grid: 1 → 2 → 3 → 4 columns */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full gap-4 sm:gap-5 mt-5">
        {showSkeletons
          ? Array.from({ length: 4 }).map((_, i) => (
              <CourseCardSkeleton key={i} />
            ))
          : courses.slice(0, 4).map((course) => (
              <div
                key={course.id}
                className="bg-orange-50 w-full shadow-sm shadow-orange-300 rounded-lg overflow-hidden flex flex-col"
              >
                {/* Hero banner */}
                <div className="relative h-32 sm:h-36 flex flex-col items-center justify-center bg-gradient-to-br from-orange-500/90 via-orange-400 to-orange-500/90 rounded-t-lg overflow-hidden">
                  <div className="absolute -right-8 -top-10 size-28 sm:size-36 rounded-full border border-white/20" />
                  <div className="absolute -left-8 -bottom-10 size-28 sm:size-36 rounded-full border border-white/20" />
                  <span className="text-center flex flex-col items-center bg-white/5 rounded-full backdrop-blur-sm p-3 sm:p-4 border border-white/10">
                    <Code2 className="w-10 h-10 sm:w-14 sm:h-14 text-white" />
                  </span>
                </div>

                {/* Body */}
                <div className="p-3 sm:p-4 flex flex-col flex-1">
                  <h1 className="font-semibold text-sm sm:text-base line-clamp-2">
                    {course.title}
                  </h1>

                  <div className="flex-1 flex flex-col">
                    <p className="mt-2 line-clamp-3 min-h-[4rem] sm:min-h-[4.5rem] text-xs sm:text-sm leading-6 text-muted-foreground">
                      {course.description ||
                        'Explore the lessons and build your programming skills step by step.'}
                    </p>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 min-w-0">
                        <span className="flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                          <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
                        </span>
                        <span className="truncate">Modules and lessons</span>
                      </div>
                      <Link
                        to="/dashboard/courses/$courseId"
                        params={{ courseId: course.id }}
                        className="text-white hover:translate-y-1 transition-all duration-500 bg-orange-500 p-1.5 rounded-full border shrink-0"
                      >
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  )
}

/* ---------- Skeleton card ---------- */
const CourseCardSkeleton = () => {
  return (
    <div className="bg-orange-50 w-full shadow-sm shadow-orange-300 rounded-lg overflow-hidden flex flex-col animate-pulse">
      {/* Hero banner skeleton */}
      <div className="relative h-32 sm:h-36 flex flex-col items-center justify-center bg-gradient-to-br from-orange-300/70 via-orange-200 to-orange-300/70 rounded-t-lg overflow-hidden">
        <div className="absolute -right-8 -top-10 size-28 sm:size-36 rounded-full border border-white/20" />
        <div className="absolute -left-8 -bottom-10 size-28 sm:size-36 rounded-full border border-white/20" />
        <span className="text-center flex flex-col items-center bg-white/10 rounded-full backdrop-blur-sm p-3 sm:p-4 border border-white/10">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white/40" />
        </span>
      </div>

      {/* Body skeleton */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {/* Title */}
        <div className="h-4 sm:h-5 w-3/4 rounded bg-orange-200/70" />

        <div className="flex-1 flex flex-col">
          {/* Description lines */}
          <div className="mt-2 min-h-[4rem] sm:min-h-[4.5rem] space-y-2">
            <div className="h-3 w-full rounded bg-orange-200/60" />
            <div className="h-3 w-5/6 rounded bg-orange-200/60" />
            <div className="h-3 w-2/3 rounded bg-orange-200/60" />
          </div>

          {/* Footer row */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2 min-w-0">
              <div className="size-7 sm:size-8 shrink-0 rounded-lg bg-orange-200/70" />
              <div className="h-3 w-24 rounded bg-orange-200/60" />
            </div>
            <div className="size-6 sm:size-7 shrink-0 rounded-full bg-orange-200/70" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Featured
