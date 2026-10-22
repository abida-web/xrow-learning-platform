import { getAnalyticsData } from '#/db-queries/admin-dashboard-queries'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { BookOpen, UserCheck, Users2 } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
  
} from '@/components/ui/chart'
import type {ChartConfig} from '@/components/ui/chart';

export const Route = createFileRoute('/(admin)/admin/analytics/')({
  component: RouteComponent,
})

const chartConfig = {
  enrollments: {
    label: 'Enrollments',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig

function RouteComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-list'],
    queryFn: () => getAnalyticsData(),
    placeholderData: (prev) => prev,
  })

  const cards = [
    {
      label: 'Course Enrollments',
      value: Number(data?.enrolledTotal),
      subtext: 'total enrollments across all courses',
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Students',
      value: `${Number(data?.studentsTotal)}`,
      subtext: 'students registered on the platform',
      icon: Users2,
      accent: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Active Students',
      value: Number(data?.totalActiveSessions),
      subtext: `active out of ${data?.studentsTotal ?? 0} students`,
      icon: UserCheck,
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ]

  const enrollmentsTrendData = data?.enrollmentTrends

  return (
    <div className="px-4 py-4 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">
          Monitor platform performance and student learning.
        </p>
      </div>

      {/* Stat cards */}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => {
          const Icon = card.icon
          return (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${card.accent}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>

              {isLoading ? (
                <div className="mt-2 h-7 w-14 animate-pulse rounded-md bg-slate-100" />
              ) : (
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                  {card.value === 0 ? '—' : card.value}
                </p>
              )}

              <p className="mt-0.5 text-xs text-slate-500">{card.subtext}</p>
            </div>
          )
        })}
      </div>

      {/* Enrollment trend */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Enrollment Trend</CardTitle>
          <CardDescription>New enrollments per day</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={chartConfig}
            className="h-[240px] w-full sm:h-[300px]"
          >
            <LineChart
              accessibilityLayer
              data={enrollmentsTrendData}
              margin={{ top: 8, right: 12, left: 12, bottom: 8 }}
            >
              <CartesianGrid vertical={false} stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                interval="preserveStartEnd"
                stroke="#6b7280"
                tickFormatter={(value: string) => {
                  const d = new Date(value + 'T00:00:00')
                  return d.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                }}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Line
                dataKey="enrollments"
                type="monotone"
                stroke="var(--color-enrollments)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
        <CardFooter className="flex-col items-start gap-2 text-sm">
          <div className="leading-none text-muted-foreground">
            Daily new enrollments over the selected period
          </div>
        </CardFooter>
      </Card>

      {/* Enrollment by course */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Enrollments by Course</CardTitle>
          <CardDescription>
            Number of students enrolled per course.
          </CardDescription>
        </CardHeader>
        <div className="grid grid-cols-1 gap-2 px-4 pb-4 sm:gap-3">
          {data?.enrollmentByCourse.map((course) => (
            <Link
              to="/admin/courses/$id"
              params={{ id: course.courseId }}
              key={course.courseId}
              className="rounded-xl p-3 transition-colors hover:bg-slate-50 sm:p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {course.courseName}
                </h2>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {course.totalEnrollments}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{ width: `${course.totalEnrollments}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </Card>

      {/* Course performance */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Course Performance</CardTitle>
          <CardDescription>
            Enrollments, completions and completion rate per course.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto px-0 sm:px-6">
          <div className="min-w-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-right">Enrollments</TableHead>
                  <TableHead className="text-right">Completed</TableHead>
                  <TableHead className="text-right">Completion Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!data?.coursesPerformance?.length ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No course activity yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.coursesPerformance.map((course) => (
                    <TableRow key={course.courseId}>
                      <TableCell className="font-medium">
                        {course.courseName}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {course.enrolled}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {course.completed}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {course.enrolled > 0
                          ? `${((course.completed / course.enrolled) * 100).toFixed(1)}%`
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Recent activity */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Recent Lesson Progress</CardTitle>
            <CardDescription>
              Latest lesson progress updates by students.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto px-0 sm:px-6">
            <div className="min-w-[560px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Lesson</TableHead>
                    <TableHead>Course</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!data?.recentLessonsProgress?.length ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground"
                      >
                        No lesson progress yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.recentLessonsProgress.map((lesson) => (
                      <TableRow key={lesson.id}>
                        <TableCell className="font-medium">
                          {lesson.user.name}
                        </TableCell>
                        <TableCell>{lesson.lesson.title}</TableCell>
                        <TableCell>
                          {lesson?.lesson?.module?.course?.title}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Recent Enrollments</CardTitle>
            <CardDescription>
              Most recent student course enrollments.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto px-0 sm:px-6">
            <div className="min-w-[520px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="text-right">Enrolled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!data?.recentEnrollmentsProgress?.length ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground"
                      >
                        No enrollments yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.recentEnrollmentsProgress.map((enrollment) => (
                      <TableRow key={enrollment.id}>
                        <TableCell className="font-medium">
                          {enrollment.user.name}
                        </TableCell>
                        <TableCell>{enrollment.course.title}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {new Date(enrollment.createdAt).toLocaleDateString(
                            undefined,
                            {
                              day: '2-digit',
                              month: '2-digit',
                            },
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
