import { Button } from '#/components/ui/button'
import { Field } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Badge } from '#/components/ui/badge'
import {
  getLessonById,
  getLessonProgress,
  getStudentBookmarks,
} from '#/db-queries/course-queries'
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  ListChecks,
  PlayCircle,
  Send,
  Terminal,
} from 'lucide-react'
import {
  submitAssignment,
  submitcodingChallenge,
  submitPractice,
  submitQuizes,
} from '#/db-actions/courses-actions'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import CodePlayGround from '#/routes/(dashboard)/dashboard/-components/CodePlayGround'
import type {
  Activity,
  ContentSection,
  PracticeQuetsions,
  QuizQuestions,
} from '../../../../../../../../types'
import { createServerFn } from '@tanstack/react-start'
import { auth } from '#/lib/auth'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { addBookMark, removeBookMark } from '#/db-actions/bookmark-actions'
import { AttemptResult } from '#/routes/(dashboard)/dashboard/-components/AttemptCard'

const MAX_ATTEMPTS = 3

const getSession = createServerFn({ method: 'GET' }).handler(async () =>
  auth.api.getSession({ headers: await getRequestHeaders() }),
)

export const Route = createFileRoute(
  '/(dashboard)/dashboard/courses/$courseId/lessons/$lessonId/',
)({
  component: RouteComponent,
  loader: async ({
    context: { queryClient },
    params: { lessonId, courseId },
  }) => {
    const userData = await getSession()
    await queryClient.ensureQueryData({
      queryKey: ['lesson', lessonId],
      queryFn: () => getLessonById({ data: { id: lessonId, courseId } }),
    })
    return { userData }
  },
})

const ACTIVITY_ICONS = {
  video: PlayCircle,
  content: FileText,
  practice: ListChecks,
  quiz: CheckCircle2,
  coding_challenge: Code2,
  assignment: Send,
} as const

type AnyAttempt = {
  userId: string
  score?: number | null
  maxScore?: number | null
  attemptNumber?: number | null
  status?: string
  code?: string
  githubUrl?: string
  createdAt?: string | Date | null
}

function RouteComponent() {
  const { userData } = Route.useLoaderData()
  const { courseId, lessonId } = Route.useParams()
  const queryClient = useQueryClient()

  const { data: lesson } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => getLessonById({ data: { id: lessonId, courseId } }),
  })
  const { data: lessonProgress } = useQuery({
    queryKey: ['lesson-progress', lessonId],
    queryFn: () => getLessonProgress({ data: { id: lessonId } }),
  })
  const { data: bookmarks = [] } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => getStudentBookmarks(),
  })

  const [practiceQueAns, setPracticeQueAns] = useState<
    Record<string, Record<number, string>>
  >({})
  const [quizAns, setQuizAns] = useState<
    Record<string, Record<number, string>>
  >({})
  const [code, setCode] = useState<Record<string, string>>({})
  const [githubUrl, setGithubUrl] = useState<Record<string, string>>({})

  const setAns = (
    setter: typeof setPracticeQueAns,
    activityId: string,
    index: number,
    answer: string,
  ) =>
    setter((prev) => ({
      ...prev,
      [activityId]: { ...prev[activityId], [index]: answer },
    }))

  const practiceMutation = useMutation({
    mutationFn: ({ activityId }: { activityId: string }) =>
      submitPractice({
        data: {
          activityId,
          courseId,
          practiceQueAns: practiceQueAns[activityId] ?? {},
        },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] }),
        queryClient.invalidateQueries({
          queryKey: ['lesson-progress', lessonId],
        }),
      ])
    },
  })
  const quizMutation = useMutation({
    mutationFn: ({ activityId }: { activityId: string }) =>
      submitQuizes({
        data: { activityId, courseId, quizAns: quizAns[activityId] ?? {} },
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] }),
        queryClient.invalidateQueries({
          queryKey: ['lesson-progress', lessonId],
        }),
      ]),
  })
  const codingMutation = useMutation({
    mutationFn: ({ activityId, code }: { activityId: string; code: string }) =>
      submitcodingChallenge({ data: { activityId, courseId, code } }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] }),
        queryClient.invalidateQueries({
          queryKey: ['lesson-progress', lessonId],
        }),
      ]),
  })
  const assignmentMutation = useMutation({
    mutationFn: ({
      activityId,
      githubUrl,
    }: {
      activityId: string
      githubUrl: string
    }) => submitAssignment({ data: { activityId, courseId, githubUrl } }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] }),
        queryClient.invalidateQueries({
          queryKey: ['lesson-progress', lessonId],
        }),
      ]),
  })

  const isBookmarked = bookmarks.some((b) => b.lessonId === lessonId)
  const bookmarkMutation = useMutation({
    mutationFn: () =>
      isBookmarked
        ? removeBookMark({ data: { lessonId } })
        : addBookMark({ data: { lessonId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
  })

  if (!lesson) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Loading lesson...
      </div>
    )
  }

  const activities: Activity[] = [...(lesson.activities ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )
  const currentUserId = userData?.user?.id

  const getUserAttempts = (
    activity: Activity & { attempts?: AnyAttempt[] },
  ): AnyAttempt[] =>
    [...(activity.attempts ?? [])]
      .filter((a) => a.userId === currentUserId)
      .sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      )

  const progressStatus = lessonProgress?.status ?? 'not_started'
  const progressPercent =
    progressStatus === 'completed'
      ? 100
      : progressStatus === 'in_progress'
        ? 50
        : 0
  const progressBadgeClass =
    progressStatus === 'completed'
      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
      : progressStatus === 'in_progress'
        ? 'border border-orange-200 bg-orange-50 text-orange-700'
        : 'border border-slate-200 bg-slate-50 text-slate-600'

  const mutationResultFor = (activityId: string) => ({
    practice:
      practiceMutation.isSuccess &&
      practiceMutation.variables?.activityId === activityId
        ? practiceMutation.data
        : undefined,
    quiz:
      quizMutation.isSuccess &&
      quizMutation.variables?.activityId === activityId
        ? quizMutation.data
        : undefined,
    coding:
      codingMutation.isSuccess &&
      codingMutation.variables?.activityId === activityId
        ? codingMutation.data
        : undefined,
    assignment:
      assignmentMutation.isSuccess &&
      assignmentMutation.variables?.activityId === activityId
        ? assignmentMutation.data
        : undefined,
  })

  const mutationErrorFor = (activityId: string) =>
    (practiceMutation.isError &&
    practiceMutation.variables?.activityId === activityId
      ? practiceMutation.error.message
      : null) ??
    (quizMutation.isError && quizMutation.variables?.activityId === activityId
      ? quizMutation.error.message
      : null) ??
    (codingMutation.isError &&
    codingMutation.variables?.activityId === activityId
      ? codingMutation.error.message
      : null) ??
    (assignmentMutation.isError &&
    assignmentMutation.variables?.activityId === activityId
      ? assignmentMutation.error.message
      : null)

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/dashboard/courses/$courseId"
            params={{ courseId }}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-orange-600"
          >
            <ArrowLeft className="size-4" /> Back to course
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
          <main className="min-w-0">
            <header className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                  Lesson {String(lesson.position ?? 0).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={bookmarkMutation.isPending}
                    onClick={() => bookmarkMutation.mutate()}
                  >
                    <Bookmark
                      className={`mr-2 size-4 ${isBookmarked ? 'fill-orange-500 stroke-orange-500' : ''}`}
                    />
                    {isBookmarked ? 'Bookmarked' : 'Bookmark lesson'}
                  </Button>
                  <Badge className={progressBadgeClass}>
                    <CheckCircle2 className="mr-1 size-3.5" />
                    {progressStatus.replaceAll('_', ' ')}
                  </Badge>
                </div>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {lesson.title}
              </h1>
              {lesson.description && (
                <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
                  {lesson.description}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <ListChecks className="size-4" /> {activities.length}{' '}
                  activities
                </span>
              </div>
              <ProgressBar label="Lesson progress" percent={progressPercent} />
            </header>

            {activities.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <FileText className="size-6" />
                </div>
                <h2 className="mt-4 font-semibold text-slate-900">
                  No activities yet
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  The instructor has not added activities to this lesson.
                </p>
              </div>
            )}

            <div className="space-y-8">
              {activities.map((activity) => {
                const userAttempts = getUserAttempts(
                  activity,
                )
                const lastAttempt = userAttempts[0]
                const attemptsUsed = userAttempts.length
                const reachedLimit = attemptsUsed >= MAX_ATTEMPTS
                const results = mutationResultFor(activity.id)
                const errorMessage = mutationErrorFor(activity.id)
                const ActivityIcon = ACTIVITY_ICONS[activity.type] ?? FileText

                const practiceAnswers = practiceQueAns[activity.id] ?? {}
                const quizAnswers = quizAns[activity.id] ?? {}
                const submittedQuiz = results.quiz
                const alreadySubmittedAssignment = userAttempts.some(
                  (a) => a.status === 'submitted',
                )

                return (
                  <section
                    key={activity.id}
                    id={activity.type}
                    className="scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                      <div className="flex items-start gap-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                          <ActivityIcon className="size-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-semibold text-slate-950">
                              {activity.title}
                            </h2>
                            {activity.isRequired && (
                              <Badge variant="secondary">Required</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-sm capitalize text-slate-500">
                            {activity.type.replaceAll('_', ' ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 p-5 sm:p-7">
                      {activity.type === 'video' && activity.content && (
                        <video
                          src={activity.content.url}
                          controls
                          preload="metadata"
                          className="aspect-video w-full rounded-xl bg-slate-950"
                        />
                      )}

                      {activity.type === 'content' && activity.content && (
                        <article className="space-y-8">
                          {activity.content.introduction && (
                            <p className="max-w-3xl text-base leading-8 text-slate-600">
                              {activity.content.introduction}
                            </p>
                          )}
                          {activity.content.sections?.map(
                            (section: ContentSection, index: number) => (
                              <section
                                key={index}
                                className="border-l-2 border-orange-200 pl-5"
                              >
                                {section.heading && (
                                  <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                                    {section.heading}
                                  </h3>
                                )}
                                {section.body && (
                                  <p className="mt-3 whitespace-pre-wrap text-[15px] leading-8 text-slate-600">
                                    {section.body}
                                  </p>
                                )}
                                {section.code?.value && (
                                  <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-100">
                                    <code>{section.code.value}</code>
                                  </pre>
                                )}
                              </section>
                            ),
                          )}
                          {!!activity.content.keyNotes?.length && (
                            <aside className="rounded-xl border border-orange-100 bg-orange-50/60 p-5">
                              <h3 className="flex items-center gap-2 text-sm font-semibold text-orange-900">
                                <CheckCircle2 className="size-4" /> Key
                                takeaways
                              </h3>
                              <ul className="mt-4 space-y-3">
                                {activity.content.keyNotes.map(
                                  (note: string, i: number) => (
                                    <li
                                      key={i}
                                      className="flex gap-3 text-sm leading-6 text-slate-700"
                                    >
                                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-orange-500" />
                                      <span>{note}</span>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </aside>
                          )}
                        </article>
                      )}

                      {activity.type === 'practice' && activity.content && (
                        <div className="space-y-6">
                          <Instructions tone="amber">
                            {activity.content.instructions}
                          </Instructions>
                          <div className="space-y-4">
                            {activity.content.questions.map(
                              (question: PracticeQuetsions, index: number) => (
                                <div
                                  key={index}
                                  className="rounded-xl border border-slate-200 p-5 transition hover:border-slate-300"
                                >
                                  <div className="flex gap-4">
                                    <NumberBadge n={index + 1} />
                                    <div className="min-w-0 flex-1">
                                      <p className="font-medium leading-7 text-slate-900">
                                        {question.question}
                                      </p>
                                      {question.hint && (
                                        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-500">
                                          <span className="font-semibold text-slate-700">
                                            Hint:
                                          </span>{' '}
                                          {question.hint}
                                        </p>
                                      )}
                                      <Field className="mt-5">
                                        <Label
                                          htmlFor={`practice-${activity.id}-${index}`}
                                          className="text-sm text-slate-600"
                                        >
                                          Your answer
                                        </Label>
                                        <Input
                                          id={`practice-${activity.id}-${index}`}
                                          value={practiceAnswers[index] ?? ''}
                                          disabled={reachedLimit}
                                          onChange={(e) =>
                                            setAns(
                                              setPracticeQueAns,
                                              activity.id,
                                              index,
                                              e.target.value,
                                            )
                                          }
                                          placeholder="Write your answer..."
                                          className="mt-2"
                                        />
                                      </Field>
                                    </div>
                                  </div>
                                </div>
                              ),
                            )}
                          </div>
                          <SubmitButton
                            pending={
                              practiceMutation.isPending &&
                              practiceMutation.variables?.activityId ===
                                activity.id
                            }
                            reachedLimit={reachedLimit}
                            onClick={() =>
                              practiceMutation.mutate({
                                activityId: activity.id,
                              })
                            }
                            pendingLabel="Checking answers..."
                            label="Submit answers"
                          />
                          <AttemptCount count={attemptsUsed} />
                          <AttemptResult
                            result={results.practice}
                            fallback={lastAttempt}
                          />
                          {reachedLimit && <AttemptsExhausted />}
                          {errorMessage && <ErrorCard message={errorMessage} />}
                        </div>
                      )}

                      {activity.type === 'quiz' && activity.content && (
                        <div className="space-y-6">
                          <Instructions tone="indigo">
                            {activity.content.instructions}
                          </Instructions>
                          <div className="space-y-4">
                            {activity.content.questions.map(
                              (question: QuizQuestions, index: number) => (
                                <div
                                  key={index}
                                  className="rounded-xl border border-slate-200 p-5"
                                >
                                  <div className="flex gap-4">
                                    <NumberBadge n={index + 1} />
                                    <div className="min-w-0 flex-1">
                                      <p className="font-medium leading-7 text-slate-900">
                                        {question.question}
                                      </p>
                                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        {question.options.map(
                                          (
                                            option: string,
                                            optionIndex: number,
                                          ) => {
                                            const selected =
                                              quizAnswers[index] === option
                                            const correct =
                                              option ===
                                              (submittedQuiz?.results[index]
                                                ?.correctAnswer ??
                                                question.correctAnswer)
                                            const tone = submittedQuiz
                                              ? correct
                                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                : selected
                                                  ? 'border-red-300 bg-red-50 text-red-800'
                                                  : 'border-slate-200'
                                              : selected
                                                ? 'border-orange-400 bg-orange-50 text-orange-800 ring-1 ring-orange-200'
                                                : 'border-slate-200 hover:border-orange-300 hover:bg-slate-50'
                                            return (
                                              <button
                                                key={optionIndex}
                                                type="button"
                                                disabled={
                                                  Boolean(submittedQuiz) ||
                                                  reachedLimit
                                                }
                                                onClick={() =>
                                                  setAns(
                                                    setQuizAns,
                                                    activity.id,
                                                    index,
                                                    option,
                                                  )
                                                }
                                                className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${tone}`}
                                              >
                                                <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-current/20 text-xs">
                                                  {String.fromCharCode(
                                                    65 + optionIndex,
                                                  )}
                                                </span>
                                                <span className="flex-1">
                                                  {option}
                                                </span>
                                                {submittedQuiz && correct && (
                                                  <CheckCircle2 className="size-4 shrink-0" />
                                                )}
                                              </button>
                                            )
                                          },
                                        )}
                                      </div>
                                      {submittedQuiz &&
                                        question.explanation && (
                                          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                                            <p className="font-semibold text-slate-900">
                                              Explanation
                                            </p>
                                            <p className="mt-1">
                                              {question.explanation}
                                            </p>
                                          </div>
                                        )}
                                    </div>
                                  </div>
                                </div>
                              ),
                            )}
                          </div>
                          <SubmitButton
                            pending={
                              quizMutation.isPending &&
                              quizMutation.variables?.activityId === activity.id
                            }
                            reachedLimit={reachedLimit}
                            disabled={Boolean(submittedQuiz)}
                            onClick={() =>
                              quizMutation.mutate({ activityId: activity.id })
                            }
                            pendingLabel="Checking answers..."
                            label={
                              submittedQuiz
                                ? 'Answers checked'
                                : 'Check answers'
                            }
                          />
                          <AttemptCount count={attemptsUsed} />
                          <AttemptResult
                            result={results.quiz}
                            fallback={lastAttempt}
                          />
                          {reachedLimit && <AttemptsExhausted />}
                          {errorMessage && <ErrorCard message={errorMessage} />}
                        </div>
                      )}

                      {activity.type === 'coding_challenge' &&
                        activity.content && (
                          <div className="space-y-5">
                            <Instructions tone="indigo">
                              {activity.content.instructions}
                            </Instructions>
                            <div className="overflow-hidden rounded-xl border border-slate-200">
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
                                <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                                  <Terminal className="size-4" /> Code editor
                                </div>
                                <Badge variant="secondary">
                                  {activity.content.language ?? 'javascript'}
                                </Badge>
                              </div>
                              <div className="p-3 sm:p-4">
                                <CodePlayGround
                                  key={activity.id}
                                  value={
                                    code[activity.id] ??
                                    lastAttempt?.code ??
                                    activity.content.starterCode ??
                                    ''
                                  }
                                  onChange={(value) =>
                                    setCode((prev) => ({
                                      ...prev,
                                      [activity.id]: value ?? '',
                                    }))
                                  }
                                  language={
                                    activity.content.language ?? 'javascript'
                                  }
                                />
                              </div>
                            </div>
                            <SubmitButton
                              icon={<Terminal className="mr-2 size-4" />}
                              pending={
                                codingMutation.isPending &&
                                codingMutation.variables?.activityId ===
                                  activity.id
                              }
                              reachedLimit={reachedLimit}
                              onClick={() =>
                                codingMutation.mutate({
                                  activityId: activity.id,
                                  code:
                                    code[activity.id] ??
                                    lastAttempt?.code ??
                                    activity.content?.starterCode ??
                                    '',
                                })
                              }
                              pendingLabel="Running tests..."
                              label="Run tests"
                            />
                            <AttemptCount count={attemptsUsed} />
                            <AttemptResult
                              result={results.coding}
                              fallback={lastAttempt}
                            />
                            {results.coding?.results?.map((result, index) => (
                              <div
                                key={index}
                                className={`rounded-xl border p-4 ${result.passed ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}
                              >
                                <div className="flex items-center gap-2 text-sm font-semibold">
                                  {result.passed ? (
                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                  ) : (
                                    <Circle className="size-4 text-red-600" />
                                  )}
                                  <span
                                    className={
                                      result.passed
                                        ? 'text-emerald-800'
                                        : 'text-red-800'
                                    }
                                  >
                                    Test {index + 1}
                                  </span>
                                </div>
                                {!result.passed && (
                                  <div className="mt-3 space-y-2 font-mono text-xs text-slate-700">
                                    <p>Expected: {result.want || '(empty)'}</p>
                                    <p>Received: {result.got || '(empty)'}</p>
                                    {result.error && (
                                      <p className="text-red-700">
                                        {result.error}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                            {reachedLimit && <AttemptsExhausted />}
                            {errorMessage && (
                              <ErrorCard message={errorMessage} />
                            )}
                          </div>
                        )}

                      {activity.type === 'assignment' && activity.content && (
                        <div className="space-y-5">
                          <Instructions tone="indigo">
                            {activity.content.instructions}
                          </Instructions>
                          <div className="rounded-xl border border-slate-200 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <h3 className="font-semibold text-slate-900">
                                  Your submission
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                  Submit your completed work for review.
                                </p>
                              </div>
                              <Badge variant="secondary">
                                {activity.content.submissionType === 'url'
                                  ? 'Project URL'
                                  : activity.content.submissionType === 'file'
                                    ? 'File link'
                                    : activity.content.submissionType === 'text'
                                      ? 'Written answer'
                                      : activity.content.submissionType}
                              </Badge>
                            </div>

                            {typeof activity.content.maxScore === 'number' && (
                              <div className="mt-4 text-sm text-slate-500">
                                Maximum score:{' '}
                                <span className="font-semibold text-slate-900">
                                  {activity.content.maxScore} points
                                </span>
                              </div>
                            )}

                            {/* url / file → single-line input bar */}
                            {(activity.content.submissionType === 'url' ||
                              activity.content.submissionType === 'file') && (
                              <div className="mt-5">
                                <Label
                                  htmlFor={`assignment-${activity.id}`}
                                  className="text-sm text-slate-700"
                                >
                                  {activity.content.submissionType === 'url'
                                    ? 'Submission URL'
                                    : 'File link'}
                                </Label>
                                <Input
                                  id={`assignment-${activity.id}`}
                                  type={
                                    activity.content.submissionType === 'url'
                                      ? 'url'
                                      : 'text'
                                  }
                                  value={
                                    githubUrl[activity.id] ??
                                    lastAttempt?.githubUrl ??
                                    ''
                                  }
                                  onChange={(e) =>
                                    setGithubUrl((prev) => ({
                                      ...prev,
                                      [activity.id]: e.target.value,
                                    }))
                                  }
                                  placeholder={
                                    activity.content.submissionType === 'url'
                                      ? 'https://github.com/username/repository'
                                      : 'Paste a link to your uploaded file'
                                  }
                                  disabled={alreadySubmittedAssignment}
                                  className="mt-2"
                                />
                              </div>
                            )}

                            {/* anything else (text / custom) → textarea */}
                            {activity.content.submissionType !== 'url' &&
                              activity.content.submissionType !== 'file' && (
                                <div className="mt-5">
                                  <Label
                                    htmlFor={`assignment-${activity.id}`}
                                    className="text-sm text-slate-700"
                                  >
                                    Your answer
                                  </Label>
                                  <textarea
                                    id={`assignment-${activity.id}`}
                                    value={
                                      githubUrl[activity.id] ??
                                      lastAttempt?.githubUrl ??
                                      ''
                                    }
                                    onChange={(e) =>
                                      setGithubUrl((prev) => ({
                                        ...prev,
                                        [activity.id]: e.target.value,
                                      }))
                                    }
                                    placeholder={'Write your response here...'}
                                    disabled={alreadySubmittedAssignment}
                                    rows={8}
                                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                                  />
                                </div>
                              )}
                          </div>

                          <SubmitButton
                            icon={<Send className="mr-2 size-4" />}
                            pending={
                              assignmentMutation.isPending &&
                              assignmentMutation.variables?.activityId ===
                                activity.id
                            }
                            reachedLimit={false}
                            disabled={alreadySubmittedAssignment}
                            onClick={() =>
                              assignmentMutation.mutate({
                                activityId: activity.id,
                                githubUrl: githubUrl[activity.id] ?? '',
                              })
                            }
                            pendingLabel="Submitting..."
                            label={
                              alreadySubmittedAssignment
                                ? 'Assignment submitted'
                                : 'Submit assignment'
                            }
                          />

                          {alreadySubmittedAssignment && (
                            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                              <div>
                                <p className="font-medium text-emerald-900">
                                  Assignment submitted
                                </p>
                                <p className="mt-1 text-sm text-emerald-800">
                                  Your work has been submitted successfully.
                                </p>
                              </div>
                            </div>
                          )}
                          {errorMessage && <ErrorCard message={errorMessage} />}
                        </div>
                      )}
                    </div>
                  </section>
                )
              })}
            </div>
          </main>

          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-slate-950">In this lesson</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">
                Follow the activities in order.
              </p>
              <nav className="mt-5 space-y-1">
                {activities.map((activity) => {
                  const Icon = ACTIVITY_ICONS[activity.type] ?? FileText
                  return (
                    <Link
                      key={activity.id}
                      to="/dashboard/courses/$courseId/lessons/$lessonId"
                      params={{ courseId, lessonId }}
                      hash={activity.type}
                      activeOptions={{ includeHash: true }}
                      className="flex items-start gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
                      activeProps={{
                        className: 'bg-orange-50 text-orange-700 font-medium',
                      }}
                    >
                      <Icon className="mt-0.5 size-4 shrink-0" />
                      <span className="min-w-0">{activity.title}</span>
                    </Link>
                  )
                })}
              </nav>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <ProgressBar
                  label="Lesson progress"
                  percent={progressPercent}
                  compact
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function ProgressBar({
  label,
  percent,
  compact = false,
}: {
  label: string
  percent: number
  compact?: boolean
}) {
  return (
    <div className={compact ? '' : 'mt-5'}>
      <div
        className={`flex items-center justify-between text-xs text-slate-500 ${compact ? '' : 'mb-2'}`}
      >
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        className={`${compact ? 'mt-2 h-1.5' : 'h-2'} overflow-hidden rounded-full bg-slate-100`}
      >
        <div
          className="h-full rounded-full bg-orange-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

function NumberBadge({ n }: { n: number }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
      {String(n).padStart(2, '0')}
    </span>
  )
}

function Instructions({
  tone,
  children,
}: {
  tone: 'amber' | 'indigo'
  children?: React.ReactNode
}) {
  if (!children) return null
  const tones = {
    amber: 'border-amber-100 bg-amber-50/70 text-amber-900',
    indigo: 'border-indigo-100 bg-indigo-50/70 text-indigo-900',
  }
  return (
    <div className={`rounded-xl border p-4 text-sm leading-6 ${tones[tone]}`}>
      {children}
    </div>
  )
}

function SubmitButton({
  pending,
  reachedLimit,
  disabled,
  onClick,
  pendingLabel,
  label,
  icon,
}: {
  pending: boolean
  reachedLimit: boolean
  disabled?: boolean
  onClick: () => void
  pendingLabel: string
  label: string
  icon?: React.ReactNode
}) {
  return (
    <Button
      className="w-full sm:w-auto"
      disabled={pending || reachedLimit || Boolean(disabled)}
      onClick={onClick}
    >
      {icon}
      {pending ? pendingLabel : reachedLimit ? 'No attempts remaining' : label}
    </Button>
  )
}

function AttemptCount({ count }: { count: number }) {
  return (
    <p className="text-sm text-slate-500">
      Attempts used:{' '}
      <span className="font-medium text-slate-700">
        {count}/{MAX_ATTEMPTS}
      </span>
    </p>
  )
}

function AttemptsExhausted() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      You have used all available attempts for this activity.
    </div>
  )
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      {message}
    </div>
  )
}
