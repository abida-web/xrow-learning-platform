import { getActivityById } from '#/db-queries/course-queries'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import type { ActivityContent } from '../../../../../../../../../../../../types'
import { Code2 } from 'lucide-react'

export const Route = createFileRoute(
  '/(admin)/admin/courses/$id/modules/$moduleId/lessons/$lessonId/activities/$activityId/',
)({
  staticData: 'Activity',
  loader: async ({ params: { activityId } }) => {
    const activity = await getActivityById({ data: activityId })
    return { activity }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { activity }: any = Route.useLoaderData()
  if (!activity) return null

  const typeLabels: Record<string, string> = {
    video: 'Video',
    content: 'Reading',
    practice: 'Practice',
    quiz: 'Quiz',
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 border-b pb-6">
        <span className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
          {typeLabels[activity.type] ?? activity.type}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
          {activity.title}
        </h1>
      </header>

      {/* Video */}
      {activity.type === 'video' && (
        <div className="overflow-hidden rounded-xl border bg-black shadow-sm">
          <video
            className="aspect-video w-full"
            src={activity.content.url}
            controls
          />
        </div>
      )}

      {/* Content */}
      {activity.type === 'content' && (
        <article className="space-y-8">
          {/* Introduction */}
          {activity.content?.introduction && (
            <p className="text-base leading-relaxed text-gray-700">
              {activity.content.introduction}
            </p>
          )}

          {/* Sections */}
          {Array.isArray(activity.content?.sections) &&
            activity.content.sections.map((section: any, i: number) => (
              <section key={i} className="border-l-4 border-orange-500 pl-4">
                {section.heading && (
                  <h2 className="text-xl font-semibold tracking-tight text-gray-900">
                    {section.heading}
                  </h2>
                )}

                {section.body && (
                  <p className="mt-2 text-base leading-relaxed text-gray-700 whitespace-pre-wrap">
                    {section.body}
                  </p>
                )}

                {section.code?.value && (
                  <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b bg-gray-50 px-3 py-1.5">
                      <div className="flex items-center gap-1.5">
                        <Code2 className="size-3.5 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">
                          {section.code.language || 'code'}
                        </span>
                      </div>
                    </div>
                    <pre className="overflow-x-auto bg-gray-900 p-4 font-mono text-sm text-gray-100">
                      <code>{section.code.value}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))}

          {/* Key notes */}
          {Array.isArray(activity.content?.keyNotes) &&
            activity.content.keyNotes.length > 0 && (
              <aside className="rounded-xl border border-orange-200 bg-orange-50/60 p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-orange-700">
                  Key notes
                </h3>
                <ul className="space-y-2">
                  {activity.content.keyNotes.map((note: string, i: number) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm leading-relaxed text-gray-800"
                    >
                      <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-orange-500" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
        </article>
      )}

      {/* Practice */}
      {activity.type === 'practice' && (
        <div>
          <p className="mb-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-inset ring-amber-600/20">
            {activity.content.instructions}
          </p>
          <div className="space-y-4">
            {activity.content.questions.map((q: any, i: number) => (
              <QuestionCard key={i} index={i}>
                <p className="font-medium text-gray-900">{q.question}</p>
                {q.hint && (
                  <p className="mt-2 text-sm text-gray-500">
                    💡 Hint: {q.hint}
                  </p>
                )}
                <Reveal label="Show answer">
                  <pre className="mt-3 overflow-x-auto rounded-md bg-gray-900 p-3 font-mono text-sm text-gray-100">
                    {q.answer}
                  </pre>
                </Reveal>
              </QuestionCard>
            ))}
          </div>
        </div>
      )}

      {/* Quiz */}
      {activity.type === 'quiz' && (
        <div>
          <p className="mb-6 rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900 ring-1 ring-inset ring-indigo-600/20">
            {activity.content.instructions}
          </p>
          <div className="space-y-4">
            {activity.content.questions.map((q: any, i: number) => (
              <QuestionCard key={i} index={i}>
                <p className="font-medium text-gray-900">{q.question}</p>
                <Reveal label="Show options" tone="orange">
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {q.options.map((op: any, j: any) => {
                      const isCorrect = op === q.correctAnswer
                      return (
                        <div
                          key={j}
                          className={`rounded-lg border px-4 py-2.5 text-sm transition ${
                            isCorrect
                              ? 'border-green-500 bg-green-50 text-green-900 font-medium'
                              : 'border-gray-200 bg-white text-gray-700'
                          }`}
                        >
                          {op}
                          {isCorrect && (
                            <span className="ml-2 text-green-600">✓</span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-4 rounded-md bg-gray-50 p-3 text-sm">
                    <p className="font-semibold text-gray-900">Explanation</p>
                    <p className="mt-1 text-gray-600">{q.explanation}</p>
                  </div>
                </Reveal>
              </QuestionCard>
            ))}
          </div>
        </div>
      )}
      {activity.type === 'coding_challenge' && (
        <div>
          <p className="mb-6 rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900 ring-1 ring-inset ring-indigo-600/20">
            {activity.content.instructions}
          </p>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white">
                  {'</>'}
                </span>
                <span className="text-sm font-medium text-gray-900">
                  Language
                </span>
              </div>
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-500/10">
                {activity.content.language}
              </span>
            </div>

            {activity.content.testCases && (
              <Reveal label="Show test cases" tone="orange">
                {Array.isArray(activity.content.testCases) ? (
                  <div className="mt-3 space-y-3">
                    {activity.content.testCases.map((tc: any, i: number) => (
                      <div
                        key={i}
                        className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm"
                      >
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Test Case {i + 1}
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              Input
                            </p>
                            <pre className="mt-1 overflow-x-auto rounded-md bg-gray-900 p-2 font-mono text-xs text-gray-100">
                              {tc.input}
                            </pre>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              Expected Output
                            </p>
                            <pre className="mt-1 overflow-x-auto rounded-md bg-gray-900 p-2 font-mono text-xs text-gray-100">
                              {tc.expectedOutput ?? tc.output}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre className="mt-3 overflow-x-auto rounded-md bg-gray-900 p-4 font-mono text-sm text-gray-100">
                    {activity.content.testCases}
                  </pre>
                )}
              </Reveal>
            )}
          </div>
        </div>
      )}
      {/* Coding Challenge */}
      {activity.type === 'assignment' && (
        <div>
          <p className="mb-6 rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900 ring-1 ring-inset ring-indigo-600/20">
            {activity.content.instructions}
          </p>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white">
                  {'</>'}
                </span>
                <span className="text-sm font-medium text-gray-900">
                  Submission
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-500/10">
                  {activity.content.submissionType === 'url'
                    ? 'URL'
                    : activity.content.submissionType}
                </span>
                {typeof activity.content.maxScore === 'number' && (
                  <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                    {activity.content.maxScore} pts
                  </span>
                )}
              </div>
            </div>

            {activity.content.submissionType === 'url' && (
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Your submission URL
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/username/repo"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function QuestionCard({
  index,
  children,
}: {
  index: number
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex gap-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  )
}

function Reveal({
  label,
  tone = 'gray',
  children,
}: {
  label: string
  tone?: 'gray' | 'orange'
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const toneClass =
    tone === 'orange'
      ? 'text-orange-600 hover:text-orange-700'
      : 'text-gray-600 hover:text-gray-900'

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 text-sm font-medium ${toneClass} transition`}
      >
        <svg
          className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
            clipRule="evenodd"
          />
        </svg>
        {open ? 'Hide' : label}
      </button>
      {open && (
        <div className="animate-in fade-in duration-200">{children}</div>
      )}
    </div>
  )
}
