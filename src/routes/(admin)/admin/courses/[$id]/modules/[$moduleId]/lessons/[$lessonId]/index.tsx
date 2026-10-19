import { Button } from '#/components/ui/button'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import {
  EllipsisVertical,
  ListChecks,
  PencilIcon,
  Plus,
  Trash2Icon,
  UploadCloud,
} from 'lucide-react'
import { useState } from 'react'
import type {
  Activity,
  ActivityContent,
  Content,
} from '../../../../../../../../../../types'
import { getActivitiesList } from '#/db-queries/course-queries'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  createActivity,
  deleteActivity,
  editeActivity,
} from '#/db-actions/activities-actions'
import { toast } from 'sonner'
import { Field, FieldGroup } from '#/components/ui/field'
import { Label } from '#/components/ui/label'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Checkbox } from '#/components/ui/checkbox'
import { UploadButton } from '#/utils/uploadthing'
import { createServerFn } from '@tanstack/react-start'
import { UTApi } from 'uploadthing/server'
import { requireAdmin } from '#/lib/require-admin'
import { Link } from '@tanstack/react-router'

export const deleteFileFromUploadthing = createServerFn({ method: 'POST' })
  .validator((url: string) => url)
  .handler(async ({ data: url }) => {
    await requireAdmin('delete file')
    const fileKey = new URL(url).pathname.split('/').pop()
    if (!fileKey) throw new Error('Invalid URL format')
    await new UTApi().deleteFiles(fileKey)
  })

export const Route = createFileRoute(
  '/(admin)/admin/courses/$id/modules/$moduleId/lessons/$lessonId/',
)({
  component: RouteComponent,
})

const ACTIVITY_TYPES = [
  'video',
  'content',
  'practice',
  'quiz',
  'coding_challenge',
  'assignment',
] as const

type ActivityType = (typeof ACTIVITY_TYPES)[number]

type ActivityFormValues = {
  title: string
  type: ActivityType
  content: string
  position: number
  lessonId: string
  isRequired: boolean
}

type PracticeState = {
  instructions: string
  questions: { question: string; answer: string; hint: string }[]
}

type QuizState = {
  instructions: string
  passingScore: number
  questions: {
    question: string
    options: string[]
    correctAnswer: string
    explanation: string
  }[]
}

type CodingChallengeState = {
  instructions: string
  language: string
  starterCode: string
  testCases: { input: string; expectedOutput: string }[]
}

type AssignmentState = {
  instructions: string
  submissionType: string | any
  maxScore: number
}
function parseContent<T>(raw: unknown): T | null {
  if (!raw) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  }
  return raw as T
}
function RouteComponent() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [selectedType, setSelectedType] = useState<ActivityType>('content')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [practice, setPractice] = useState<PracticeState>({
    instructions: '',
    questions: [{ question: '', answer: '', hint: '' }],
  })
  const [quiz, setQuiz] = useState<QuizState>({
    instructions: '',
    passingScore: 0,
    questions: [
      {
        question: '',
        options: [''],
        correctAnswer: '',
        explanation: '',
      },
    ],
  })
  const [codingChallenge, setCodingChallenge] = useState<CodingChallengeState>({
    instructions: '',
    language: '',
    starterCode: '',
    testCases: [{ input: '', expectedOutput: '' }],
  })
  const [assignment, setAssignment] = useState<AssignmentState>({
    instructions: '',
    submissionType: '',
    maxScore: 100,
  })
  const [contentBody, setContentBody] = useState<Content>({
    introduction: '',
    sections: [
      {
        heading: '',
        body: '',
        code: {
          language: '',
          value: '',
        },
      },
    ],
    keyNotes: [],
  })

  const { lessonId } = Route.useParams()
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activities', lessonId],
    queryFn: () => getActivitiesList({ data: lessonId }),
  })
  const sharedMutation = useMutation({
    mutationFn: ({
      activityId,
      data,
    }: {
      activityId?: string
      data: ActivityFormValues
    }) =>
      activityId
        ? editeActivity({ data: { ...data, activityId } })
        : createActivity({ data }),
    onSuccess: (activity, variables) => {
      const verb = variables.activityId ? 'updated' : 'created'
      toast.success(`Activity "${activity.title}" ${verb}`)
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['activities', lessonId] })
    },
    onError: (err, variables) => {
      const verb = variables.activityId ? 'update' : 'create'
      toast.error(`Failed to ${verb} activity`)
      console.error(err)
    },
  })

  const deleteActivityMutation = useMutation({
    mutationFn: ({ activityId }: { activityId: string }) =>
      deleteActivity({ data: { activityId } }),
    onSuccess: () => {
      toast.success('Activity deleted')
      queryClient.invalidateQueries({ queryKey: ['activities', lessonId] })
    },
    onError: (err) => {
      toast.error('Failed to delete activity')
      console.error(err)
    },
  })

  function openCreateLesson() {
    setEditingActivity(null)
    setVideoUrl(null)
    setSelectedType('content')
    setOpen(true)
  }
  function openEditLesson(activity: Activity) {
    setEditingActivity(activity)
    setSelectedType(activity.type as ActivityType)
    setVideoUrl(null)

    switch (activity.type) {
      case 'video': {
        const c = parseContent<{ url: string }>(activity.content)
        setVideoUrl(c?.url ?? null)
        break
      }
      case 'content': {
        const c = parseContent<Content>(activity.content)
        setContentBody({
          introduction: c?.introduction ?? '',
          sections: c?.sections ?? [
            { heading: '', body: '', code: { language: '', value: '' } },
          ],
          keyNotes: c?.keyNotes ?? [],
        })
        break
      }
      case 'practice': {
        const c = parseContent<PracticeState>(activity.content)
        setPractice({
          instructions: c?.instructions ?? '',
          questions: c?.questions ?? [{ question: '', answer: '', hint: '' }],
        })
        break
      }
      case 'quiz': {
        const c = parseContent<QuizState>(activity.content)
        setQuiz({
          instructions: c?.instructions ?? '',
          passingScore: c?.passingScore ?? 0,
          questions: c?.questions ?? [
            { question: '', options: [''], correctAnswer: '', explanation: '' },
          ],
        })
        break
      }
      case 'coding_challenge': {
        const c = parseContent<CodingChallengeState>(activity.content)
        setCodingChallenge({
          instructions: c?.instructions ?? '',
          language: c?.language ?? '',
          starterCode: c?.starterCode ?? '',
          testCases: c?.testCases ?? [{ input: '', expectedOutput: '' }],
        })
        break
      }
      case 'assignment': {
        const c = parseContent<AssignmentState>(activity.content)
        setAssignment({
          instructions: c?.instructions ?? '',
          submissionType: c?.submissionType ?? '',
          maxScore: c?.maxScore ?? 100,
        })
        break
      }
    }
    setOpen(true)
  }

  function handleDeleteActivity(activityId: string) {
    deleteActivityMutation.mutate({ activityId })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const positionRaw = formData.get('position')

    let content: ActivityContent
    switch (selectedType) {
      case 'video': {
        if (!videoUrl) {
          toast.error('Please upload a video first')
          return
        }
        content = { url: videoUrl }
        break
      }
      case 'content': {
        content = {
          introduction: contentBody.introduction,
          sections: contentBody.sections,
          keyNotes: contentBody.keyNotes ?? [],
        }
        break
      }

      case 'practice': {
        if (!practice.questions) {
          toast.error('Enter a question and its answer')
          return
        }
        content = {
          instructions: practice.instructions,
          questions: practice.questions,
        }
        break
      }
      case 'quiz': {
        if (!quiz.questions) {
          toast.error('Enter a question and its options')
          return
        }
        content = {
          instructions: quiz.instructions,
          passingScore: quiz.passingScore,
          questions: quiz.questions,
        }
        break
      }
      case 'coding_challenge':
        content = {
          instructions: codingChallenge.instructions,
          language: codingChallenge.language,
          starterCode: codingChallenge.starterCode,
          testCases: codingChallenge.testCases,
        }
        break

      case 'assignment':
        content = assignment
        break
    }
    const title = ((formData.get('title') as string) ?? '').trim()
    if (!title) {
      toast.error('Title is required')
      return
    }

    const data: ActivityFormValues = {
      title,
      type: selectedType,
      content: JSON.stringify(content),
      position: positionRaw ? Number(positionRaw) : 0,
      lessonId,
      isRequired: formData.get('isRequired') === 'on',
    }

    sharedMutation.mutate({ activityId: editingActivity?.id, data })
  }

  const deleteVideo = async (url: string) => {
    try {
      await deleteFileFromUploadthing({ data: url })
      console.log('Deleted')
    } catch (err) {
      console.error('Failed:', err)
    }
  }

  const handleRemoveVideo = async () => {
    if (!videoUrl) return
    await deleteVideo(videoUrl)
    setVideoUrl(null)
  }

  const addPractice = () => {
    setPractice((prev) => ({
      ...prev,
      questions: [...prev.questions, { question: '', answer: '', hint: '' }],
    }))
  }
  const removePractice = (index: number) => {
    setPractice((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }))
  }

  const addQuiz = () => {
    setQuiz((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        { question: '', correctAnswer: '', options: [''], explanation: '' },
      ],
    }))
  }
  const removeQuiz = (index: number) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }))
  }
  const addOptToQuizQuestion = (qIdx: number) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q, index) =>
        index === qIdx ? { ...q, options: [...q.options, ''] } : q,
      ),
    }))
  }
  const removeOptfromQuizQuestion = (qIdx: number, opIndex: number) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q, index) =>
        index === qIdx
          ? { ...q, options: q.options.filter((_, i) => i !== opIndex) }
          : q,
      ),
    }))
  }

  const addCodingTestCase = () => {
    setCodingChallenge((prev) => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', expectedOutput: '' }],
    }))
  }
  const removeCodingTestCase = (index: number) => {
    setCodingChallenge((prev) => ({
      ...prev,
      testCases: prev.testCases.filter((_, i) => i !== index),
    }))
  }
  const addContentSections = () => {
    setContentBody((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          heading: '',
          body: '',
          code: {
            language: '',
            value: '',
          },
        },
      ],
    }))
  }
  const addContentKeyNotes = () => {
    setContentBody((prev) => ({
      ...prev,
      keyNotes: [...prev.keyNotes, ''],
    }))
  }
  const removeContentSection = (index: number) => {
    setContentBody((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }))
  }
  const removeKeyNot = (index: number) => {
    setContentBody((prev) => ({
      ...prev,
      keyNotes: prev.keyNotes.filter((_, i) => i !== index),
    }))
  }
  return (
    <div>
      <div className="mt-5 flex items-center justify-between">
        <div className=" flex flex-col gap-1.5">
          <h2 className="text-xl font-bold sm:text-2xl">Activities</h2>
          <p className=" text-sm text-gray-500">
            Add and manage the activities for this lesson. This will be shown to
            students in order
          </p>
        </div>
        <Button
          size="sm"
          className="bg-orange-500 hover:bg-orange-600"
          onClick={openCreateLesson}
        >
          <Plus />
          Add Activity
        </Button>
      </div>
      {!isLoading && activities.length === 0 && (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center">
          <ListChecks className="size-8 text-muted-foreground" />
          <h3 className="mt-3 text-base font-semibold">No activities yet</h3>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Add videos, quizzes, or coding challenges to bring this activity to
            life.
          </p>
          <Button
            size="sm"
            className="mt-5 bg-orange-500 hover:bg-orange-600"
            onClick={openCreateLesson}
          >
            <Plus className="size-4" />
            Add Activity
          </Button>
        </div>
      )}
      <Dialog open={open}>
        <DialogContent className=" sm:w-300 h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingActivity ? 'Edit Activity' : 'New Activity'}
            </DialogTitle>
            <DialogDescription>
              {editingActivity
                ? 'Update the activity details.'
                : 'Create a new activity. You can edit details later.'}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingActivity?.id ?? 'new'}
            id="activity-form"
            onSubmit={handleSubmit}
          >
            <FieldGroup>
              <Field>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={editingActivity?.title ?? ''}
                  placeholder="Installing Node.js"
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="type">Type</Label>
                <Select
                  name="type"
                  value={selectedType}
                  onValueChange={(value) =>
                    setSelectedType(value as ActivityType)
                  }
                  defaultValue={editingActivity?.type ?? 'content'}
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {selectedType === 'content' && (
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-orange-500 font-semibold">Sections</h3>
                    <Button
                      type="button"
                      size="xs"
                      className="mt-5 bg-orange-500 hover:bg-orange-600"
                      onClick={addContentSections}
                    >
                      <Plus className="size-4" />
                      Add Section
                    </Button>
                  </div>

                  <Field>
                    <Label htmlFor="introduction">Introduction</Label>
                    <Textarea
                      id="introduction"
                      value={contentBody.introduction ?? ''}
                      onChange={(e) =>
                        setContentBody((prev) => ({
                          ...prev,
                          introduction: e.target.value,
                        }))
                      }
                      placeholder="Activity introduction."
                      rows={3}
                    />
                  </Field>

                  {contentBody.sections.map((section, i) => (
                    <div
                      key={i}
                      className="mt-3 flex flex-col gap-2 border-b-2 pb-3 border-orange-500"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-orange-500">
                          Section {i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeContentSection(i)}
                          className="text-red-600 hover:text-red-700"
                          aria-label={`Remove section ${i + 1}`}
                        >
                          <Trash2Icon className="size-4" />
                        </button>
                      </div>

                      <Field>
                        <Label htmlFor={`heading-${i}`}>Heading</Label>
                        <Input
                          id={`heading-${i}`}
                          type="text"
                          value={section.heading}
                          onChange={(e) =>
                            setContentBody((prev) => ({
                              ...prev,
                              sections: prev.sections.map((s, idx) =>
                                idx === i
                                  ? { ...s, heading: e.target.value }
                                  : s,
                              ),
                            }))
                          }
                          placeholder="Section heading"
                        />
                      </Field>

                      <Field>
                        <Label htmlFor={`body-${i}`}>Body</Label>
                        <Textarea
                          id={`body-${i}`}
                          value={section.body}
                          onChange={(e) =>
                            setContentBody((prev) => ({
                              ...prev,
                              sections: prev.sections.map((s, idx) =>
                                idx === i ? { ...s, body: e.target.value } : s,
                              ),
                            }))
                          }
                          placeholder="Section body"
                          rows={3}
                        />
                      </Field>

                      <Field>
                        <Label htmlFor={`code-lang-${i}`}>
                          Code language (optional)
                        </Label>
                        <Input
                          id={`code-lang-${i}`}
                          type="text"
                          value={section.code?.language ?? ''}
                          onChange={(e) =>
                            setContentBody((prev) => ({
                              ...prev,
                              sections: prev.sections.map((s, idx) =>
                                idx === i
                                  ? {
                                      ...s,
                                      code: {
                                        language: e.target.value,
                                        value: s.code?.value ?? '',
                                      },
                                    }
                                  : s,
                              ),
                            }))
                          }
                          placeholder="e.g. javascript"
                        />
                      </Field>

                      <Field>
                        <Label htmlFor={`code-value-${i}`}>
                          Code (optional)
                        </Label>
                        <Textarea
                          id={`code-value-${i}`}
                          value={section.code?.value ?? ''}
                          onChange={(e) =>
                            setContentBody((prev) => ({
                              ...prev,
                              sections: prev.sections.map((s, idx) =>
                                idx === i
                                  ? {
                                      ...s,
                                      code: {
                                        language: s.code?.language ?? '',
                                        value: e.target.value,
                                      },
                                    }
                                  : s,
                              ),
                            }))
                          }
                          placeholder="console.log('Hello, world!');"
                          rows={3}
                        />
                      </Field>
                    </div>
                  ))}

                  <div className="mt-3 flex items-center justify-between">
                    <h3 className="text-orange-500 font-semibold">Key notes</h3>
                    <Button
                      type="button"
                      size="xs"
                      className="bg-orange-500 hover:bg-orange-600"
                      onClick={addContentKeyNotes}
                    >
                      <Plus className="size-4" />
                      Add note
                    </Button>
                  </div>

                  {contentBody.keyNotes.map((note, i) => (
                    <Field key={i} className="mt-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={`keynote-${i}`}>Note {i + 1}</Label>
                        <button
                          type="button"
                          onClick={() => removeKeyNot(i)}
                          className="text-red-600 hover:text-red-700"
                          aria-label={`Remove note ${i + 1}`}
                        >
                          <Trash2Icon className="size-4" />
                        </button>
                      </div>
                      <Input
                        id={`keynote-${i}`}
                        type="text"
                        value={note}
                        onChange={(e) =>
                          setContentBody((prev) => ({
                            ...prev,
                            keyNotes: prev.keyNotes.map((n, idx) =>
                              idx === i ? e.target.value : n,
                            ),
                          }))
                        }
                        placeholder="Key note"
                      />
                    </Field>
                  ))}
                </div>
              )}
              {selectedType === 'video' ? (
                <Field>
                  <Label>Video</Label>

                  <UploadButton
                    endpoint="videoUploader"
                    onClientUploadComplete={async (res) => {
                      const url = res?.[0]?.ufsUrl ?? null
                      if (videoUrl && videoUrl !== url) {
                        await deleteVideo(videoUrl)
                      }
                      setVideoUrl(url)
                      toast.success('Video uploaded')
                    }}
                    onUploadError={(error: Error) => {
                      toast.error(`Upload failed: ${error.message}`)
                    }}
                  />

                  {videoUrl ? (
                    <div className="mt-3 space-y-2">
                      <video
                        src={videoUrl}
                        controls
                        className="w-full h-50 rounded-lg border"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate text-xs text-blue-600 underline"
                        >
                          {videoUrl}
                        </a>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-600"
                          onClick={handleRemoveVideo}
                        >
                          <Trash2Icon className="size-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <UploadCloud className="size-3.5" />
                      No video uploaded yet.
                    </p>
                  )}

                  <input type="hidden" name="content" value={videoUrl ?? ''} />
                </Field>
              ) : (
                ''
              )}
              {selectedType === 'practice' && (
                <div className=" border rounded-lg p-3  ">
                  <div className=" flex items-center justify-between py-3">
                    <h3 className=" text-orange-500 font-semibold">Practice</h3>
                    <Button
                      type="button"
                      size="xs"
                      className="mt-5 bg-orange-500 hover:bg-orange-600"
                      onClick={addPractice}
                    >
                      <Plus className="size-4" />
                      Add question
                    </Button>
                  </div>
                  <Field className="mb-3">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Input
                      value={practice.instructions}
                      onChange={(e) =>
                        setPractice({
                          ...practice,
                          instructions: e.target.value,
                        })
                      }
                      placeholder="Instructions"
                    />
                  </Field>
                  <div className=" flex flex-col gap-3">
                    {practice.questions.map((q, i) => (
                      <div
                        key={i}
                        className=" flex flex-col gap-2 border-b-2
                         pb-3 border-orange-500"
                      >
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => removePractice(i)}
                            className="text-red-600 hover:text-red-700"
                            aria-label={`Remove question ${i + 1}`}
                          >
                            <Trash2Icon className="size-4" />
                          </button>
                        </div>
                        <Field>
                          <Label htmlFor="question">
                            Question {i === 0 ? 1 : i + 1}
                          </Label>
                          <Input
                            type="text"
                            value={q.question}
                            onChange={(e) =>
                              setPractice((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, question: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Question"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="answer">Answer</Label>
                          <Input
                            type="text"
                            value={q.answer}
                            onChange={(e) =>
                              setPractice((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, answer: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Answer"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="hint">Hint</Label>
                          <Input
                            type="text"
                            value={q.hint}
                            onChange={(e) =>
                              setPractice((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, hint: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Hint"
                          />
                        </Field>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedType === 'quiz' && (
                <div className=" border rounded-lg p-3  ">
                  <div className=" flex items-center justify-between py-3">
                    <h3 className=" text-orange-500 font-semibold">Quiz</h3>
                    <Button
                      type="button"
                      size="xs"
                      className="mt-5 bg-orange-500 hover:bg-orange-600"
                      onClick={addQuiz}
                    >
                      <Plus className="size-4" />
                      Add question
                    </Button>
                  </div>
                  <Field className="mb-3">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Input
                      value={quiz.instructions}
                      onChange={(e) =>
                        setQuiz({
                          ...quiz,
                          instructions: e.target.value,
                        })
                      }
                      placeholder="Instructions"
                    />
                  </Field>
                  <Field className="mb-3">
                    <Label htmlFor="score">Passing score</Label>
                    <Input
                      value={quiz.passingScore}
                      type="number"
                      onChange={(e) =>
                        setQuiz({
                          ...quiz,
                          passingScore: Number(e.target.value),
                        })
                      }
                      placeholder="Passing score"
                    />
                  </Field>
                  <div className=" flex flex-col gap-3">
                    {quiz.questions.map((q, i) => (
                      <div
                        key={i}
                        className=" flex flex-col gap-2 border-b-2
                         pb-3 border-orange-500"
                      >
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeQuiz(i)}
                            className="text-red-600 hover:text-red-700"
                            aria-label={`Remove question ${i + 1}`}
                          >
                            <Trash2Icon className="size-4" />
                          </button>
                        </div>
                        <Field>
                          <Label htmlFor="question">
                            Question {i === 0 ? 1 : i + 1}
                          </Label>
                          <Input
                            type="text"
                            value={q.question}
                            onChange={(e) =>
                              setQuiz((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, question: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Question"
                          />
                        </Field>
                        {q.options.map((op, optIdx) => (
                          <Field key={optIdx}>
                            <div className="flex items-center justify-between">
                              <Label
                                htmlFor="answer"
                                className=" text-orange-500 text-xs"
                              >
                                Option {optIdx === 0 ? 1 : optIdx + 1}
                              </Label>
                              <button
                                type="button"
                                onClick={() =>
                                  removeOptfromQuizQuestion(i, optIdx)
                                }
                                className="text-red-600 hover:text-red-700"
                                aria-label={`Remove option ${optIdx + 1}`}
                              >
                                <Trash2Icon className="size-3.5" />
                              </button>
                            </div>
                            <Input
                              type="text"
                              value={op}
                              onChange={(e) =>
                                setQuiz((prev) => ({
                                  ...prev,
                                  questions: prev.questions.map((item, idx) =>
                                    idx === i
                                      ? {
                                          ...item,
                                          options: item.options.map(
                                            (o, oIdx) =>
                                              oIdx === optIdx
                                                ? e.target.value
                                                : o,
                                          ),
                                        }
                                      : item,
                                  ),
                                }))
                              }
                              placeholder="Option"
                            />
                          </Field>
                        ))}
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => addOptToQuizQuestion(i)}
                        >
                          <Plus className="size-3.5" />
                          Add option
                        </Button>
                        <Field>
                          <Label htmlFor="answer">Answer</Label>
                          <Input
                            type="text"
                            value={q.correctAnswer}
                            onChange={(e) =>
                              setQuiz((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, correctAnswer: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Correct answer"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="explaination">Explaination</Label>
                          <Textarea
                            id="explanation"
                            value={q.explanation}
                            onChange={(e) =>
                              setQuiz((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item, idx) =>
                                  idx === i
                                    ? { ...item, explanation: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Explaination."
                            rows={3}
                          />
                        </Field>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedType === 'coding_challenge' && (
                <div className=" border rounded-lg p-3  ">
                  <div className=" flex items-center justify-between py-3">
                    <h3 className=" text-orange-500 font-semibold">
                      Coding challenge
                    </h3>
                    <Button
                      type="button"
                      size="xs"
                      className="mt-5 bg-orange-500 hover:bg-orange-600"
                      onClick={addCodingTestCase}
                    >
                      <Plus className="size-4" />
                      Add test case
                    </Button>
                  </div>
                  <Field className="mb-3">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      value={codingChallenge.instructions}
                      onChange={(e) =>
                        setCodingChallenge({
                          ...codingChallenge,
                          instructions: e.target.value,
                        })
                      }
                      placeholder="Instructions"
                      rows={3}
                    />
                  </Field>
                  <Field className="mb-3">
                    <Label htmlFor="language">Language</Label>
                    <Input
                      value={codingChallenge.language}
                      onChange={(e) =>
                        setCodingChallenge({
                          ...codingChallenge,
                          language: e.target.value,
                        })
                      }
                      placeholder="e.g. javascript"
                    />
                  </Field>
                  <Field className="mb-3">
                    <Label htmlFor="starterCode">Starter code</Label>
                    <Textarea
                      id="starterCode"
                      value={codingChallenge.starterCode}
                      onChange={(e) =>
                        setCodingChallenge({
                          ...codingChallenge,
                          starterCode: e.target.value,
                        })
                      }
                      placeholder="Starter code"
                      rows={4}
                    />
                  </Field>
                  <div className=" flex flex-col gap-3">
                    {codingChallenge.testCases.map((tc, i) => (
                      <div
                        key={i}
                        className=" flex flex-col gap-2 border-b-2 pb-3 border-orange-500"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-orange-500">
                            Test case {i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeCodingTestCase(i)}
                            className="text-red-600 hover:text-red-700"
                            aria-label={`Remove test case ${i + 1}`}
                          >
                            <Trash2Icon className="size-4" />
                          </button>
                        </div>
                        <Field>
                          <Label htmlFor="input">Input</Label>
                          <Input
                            type="text"
                            value={tc.input}
                            onChange={(e) =>
                              setCodingChallenge((prev) => ({
                                ...prev,
                                testCases: prev.testCases.map((item, idx) =>
                                  idx === i
                                    ? { ...item, input: e.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Input"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="expectedOutput">
                            Expected output
                          </Label>
                          <Input
                            type="text"
                            value={tc.expectedOutput}
                            onChange={(e) =>
                              setCodingChallenge((prev) => ({
                                ...prev,
                                testCases: prev.testCases.map((item, idx) =>
                                  idx === i
                                    ? {
                                        ...item,
                                        expectedOutput: e.target.value,
                                      }
                                    : item,
                                ),
                              }))
                            }
                            placeholder="Expected output"
                          />
                        </Field>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedType === 'assignment' && (
                <div className=" border rounded-lg p-3  ">
                  <h3 className=" text-orange-500 font-semibold py-3">
                    Assignment
                  </h3>
                  <Field className="mb-3">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      value={assignment.instructions}
                      onChange={(e) =>
                        setAssignment({
                          ...assignment,
                          instructions: e.target.value,
                        })
                      }
                      placeholder="Instructions"
                      rows={3}
                    />
                  </Field>
                  <Field className="mb-3">
                    <Label htmlFor="submissionType">Submission type</Label>
                    <Input
                      value={assignment.submissionType}
                      onChange={(e) =>
                        setAssignment({
                          ...assignment,
                          submissionType: e.target.value,
                        })
                      }
                      placeholder="e.g. file, text, link"
                    />
                  </Field>
                  <Field className="mb-3">
                    <Label htmlFor="maxScore">Max score</Label>
                    <Input
                      type="number"
                      value={assignment.maxScore}
                      onChange={(e) =>
                        setAssignment({
                          ...assignment,
                          maxScore: Number(e.target.value),
                        })
                      }
                      placeholder="100"
                    />
                  </Field>
                </div>
              )}
              <Field>
                <Label htmlFor="position">Order</Label>
                <Input
                  id="position"
                  name="position"
                  type="number"
                  min={0}
                  defaultValue={editingActivity?.position ?? ''}
                  placeholder="1"
                />
              </Field>

              <Field orientation="horizontal">
                <Checkbox
                  id="isRequired"
                  name="isRequired"
                  defaultChecked={editingActivity?.isRequired ?? false}
                />
                <Label htmlFor="isRequired">Required</Label>
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <DialogClose asChild>
              <Button
                onClick={() => setOpen(false)}
                variant="outline"
                type="button"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              form="activity-form"
              disabled={sharedMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {sharedMutation.isPending
                ? editingActivity
                  ? 'Saving…'
                  : 'Creating…'
                : editingActivity
                  ? 'Save changes'
                  : 'Create activity'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ul className="mt-4 space-y-2">
        {activities
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((activity) => (
            <li
              key={activity.id}
              className="group flex items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all hover:border-orange-500/60 hover:shadow-md"
            >
              <Link
                to="/admin/courses/$id/modules/$moduleId/lessons/$lessonId/activities/$activityId"
                params={{
                  id: activity.lesson.module.courseId,
                  moduleId: activity.lesson.moduleId,
                  lessonId: activity.lessonId,
                  activityId: activity.id,
                }}
                className="flex min-w-0 flex-1 items-center gap-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-600 tabular-nums">
                  {String(activity.position).padStart(2, '0')}
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{activity.title}</h3>
                </div>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Actions for ${activity.title}`}
                    className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                  >
                    <EllipsisVertical className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    onClick={() => openEditLesson(activity as Activity)}
                  >
                    <PencilIcon className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 focus:text-red-600"
                    onClick={() => handleDeleteActivity(activity.id)}
                  >
                    <Trash2Icon className="size-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
      </ul>
    </div>
  )
}
