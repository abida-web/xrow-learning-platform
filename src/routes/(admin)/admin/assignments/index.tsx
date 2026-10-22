import { Button } from '#/components/ui/button'
import { gradeTheAssignment } from '#/db-actions/courses-actions'
import { getAssignmentsList } from '#/db-queries/admin-dashboard-queries'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { BookOpen, CalendarIcon, UserCheck, Users2 } from 'lucide-react'
import { useState } from 'react'

function isSafeExternalUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false

  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export const Route = createFileRoute('/(admin)/admin/assignments/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [expand, setExpand] = useState(false)
  const [score, setScore] = useState(0)
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['assignments-list'],
    queryFn: () => getAssignmentsList(),
    placeholderData: (prev) => prev,
  })
  const gradedMutation = useMutation({
    mutationFn: ({ activityId }: { activityId: string }) =>
      gradeTheAssignment({
        data: {
          activityattemptId: activityId,
          score: score,
        },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['assignments-list'] }),
  })
  const cards = [
    {
      label: 'Total Assignments',
      value: Number(data?.totalAssignments),
      subtext: 'assignments across all courses',
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Graded Assignments',
      value: Number(data?.totalGradedAssignments),
      subtext: `out of ${data?.totalAssignments ?? 0} assignments`,
      icon: UserCheck,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Submitted Assignments',
      value: `${Number(data?.totalSubmittedAssignments)}`,
      subtext: 'assignments across all courses',
      icon: Users2,
      accent: 'bg-orange-50 text-orange-600',
    },
  ]

  return (
    <div>
      {' '}
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Assignment Submissions
        </h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">
          Review and grade student assignments.{' '}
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
      <div className="flex flex-col gap-3 mt-5">
        {data?.assignMentsList.map((ass: any) => {
          const submittedAt = ass.submittedAt ? new Date(ass.submittedAt) : null
          const maxScore = ass.activity.content?.maxScore ?? 100

          return (
            <div
              key={ass.id}
              className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 sm:p-5"
            >
              {/* Header: title + status */}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="min-w-0 flex-1 text-sm font-semibold text-slate-900 sm:text-base">
                  {ass.activity.title}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    ass.status === 'submitted'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {ass.status === 'submitted' ? 'Submitted' : 'Graded'}
                </span>
              </div>

              {/* Instructions */}
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {ass?.activity.content.instructions}
              </p>

              {/* Meta row: student + date */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Users2 className="size-3.5" />
                  {ass.user.name}
                </span>
                <span className="hidden text-slate-300 sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon className="size-3.5" />
                  {submittedAt
                    ? `Submitted ${submittedAt.toLocaleDateString(undefined, {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}`
                    : 'Not submitted yet'}
                </span>
              </div>

              {/* Action */}
              <div className="mt-4 flex justify-end">
                <Button
                  onClick={() => setExpand((prev) => !prev)}
                  size="sm"
                  variant={ass.status === 'submitted' ? 'outline' : 'default'}
                >
                  {ass.status === 'submitted' ? 'View submission' : 'Review'}
                </Button>
              </div>
              {expand && (
                <div className=" mt-5">
                  {ass.activity.type === 'assignment' && (
                    <div className="space-y-3">
                      {ass.answers?.map((answer: any) => {
                        const isLink =
                          ass.activity.content?.submissionType === 'url' ||
                          ass.activity.content?.submissionType === 'file'
                        const submissionUrl = isSafeExternalUrl(
                          answer.submitted,
                        )

                        return (
                          <div
                            key={answer.index}
                            className="rounded-xl border border-slate-200 bg-white p-4"
                          >
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              {answer.question}
                            </p>

                            {isLink && submissionUrl ? (
                              <a
                                href={answer.submitted}
                                target="_blank"
                                rel="noreferrer"
                                className="block break-all text-sm text-orange-600 hover:underline"
                              >
                                {answer.submitted}
                              </a>
                            ) : (
                              <pre className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-sm leading-6 text-slate-800">
                                {answer.submitted}
                              </pre>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Score fields */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Score
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={maxScore || undefined}
                        value={score}
                        onChange={(e) => setScore(Number(e.target.value))}
                        disabled={ass.status === 'graded'}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Max Score
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={maxScore}
                        readOnly
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </div>
                  </div>

                  <Button
                    className="mt-3"
                    disabled={
                      ass.status === 'graded' ||
                      maxScore <= 0 ||
                      score > maxScore ||
                      gradedMutation.isPending
                    }
                    onClick={() => {
                      if (ass.status !== 'submitted') return
                      gradedMutation.mutate({ activityId: ass.id })
                    }}
                  >
                    {gradedMutation.isPending
                      ? 'Grading...'
                      : ass.status === 'graded'
                        ? 'Graded'
                        : 'Grade'}
                  </Button>
                  {gradedMutation.isError && (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      Could not grade this assignment:{' '}
                      {gradedMutation.error.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
