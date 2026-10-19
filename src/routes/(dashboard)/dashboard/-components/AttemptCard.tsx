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
export function AttemptResult({
  result,
  fallback,
}: {
  result?: {
    score?: number | null
    maxScore?: number | null
    attemptNumber?: number | null
  } | null
  fallback?: AnyAttempt | null
}) {
  const score = result?.score ?? fallback?.score
  const maxScore = result?.maxScore ?? fallback?.maxScore
  const attemptNumber = result?.attemptNumber ?? fallback?.attemptNumber
  if (score == null || maxScore == null) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">Your result</span>
        <span className="text-sm text-slate-500">
          {attemptNumber ? `Attempt ${attemptNumber}` : ''}
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
        {score}{' '}
        <span className="text-base font-medium text-slate-500">
          / {maxScore}
        </span>
      </p>
    </div>
  )
}
