import { Button } from '#/components/ui/button'
import { getLessonsList } from '#/db-queries/course-queries'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  BookOpenIcon,
  EllipsisVertical,
  FileTextIcon,
  PencilIcon,
  Plus,
  Trash2Icon,
} from 'lucide-react'
import { useState } from 'react'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Field, FieldGroup } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'

import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { Lesson } from '../../../../../../../../types'
import {
  createLesson,
  deleteLesson,
  editeLesson,
} from '#/db-actions/lessons-actions'

export const Route = createFileRoute(
  '/(admin)/admin/courses/$id/modules/$moduleId/',
)({
  component: RouteComponent,
})

type LessonFormValues = {
  title: string
  description?: string
  position: number
  moduleId: string
}

function RouteComponent() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null)
  const { moduleId } = Route.useParams()

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ['lessons', moduleId],
    queryFn: () => getLessonsList({ data: moduleId }),
  })

  const sharedMutation = useMutation({
    mutationFn: ({
      lessonId,
      data,
    }: {
      lessonId?: string
      data: LessonFormValues
    }) =>
      lessonId
        ? editeLesson({ data: { ...data, lessonId } })
        : createLesson({ data }),
    onSuccess: (lesson, variables) => {
      const verb = variables.lessonId ? 'updated' : 'created'
      toast.success(`Lesson "${lesson.title}" ${verb}`)
      queryClient.invalidateQueries({ queryKey: ['lessons', moduleId] })
      handleDialogChange(false)
    },
    onError: (err, variables) => {
      const verb = variables.lessonId ? 'update' : 'create'
      toast.error(`Failed to ${verb} lesson`)
      console.error(err)
    },
  })

  const deleteLessonMutation = useMutation({
    mutationFn: ({ lessonId }: { lessonId: string }) =>
      deleteLesson({ data: { lessonId } }),
    onSuccess: () => {
      toast.success('Lesson deleted')
      queryClient.invalidateQueries({ queryKey: ['lessons', moduleId] })
    },
    onError: (err) => {
      toast.error('Failed to delete lesson')
      console.error(err)
    },
  })

  function openCreateLesson() {
    setEditingLesson(null)
    setOpen(true)
  }

  function openEditLesson(lesson: Lesson) {
    setEditingLesson(lesson)
    setOpen(true)
  }

  function handleDialogChange(next: boolean) {
    setOpen(next)
    if (!next) setEditingLesson(null)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const positionRaw = formData.get('position')

    const data: LessonFormValues = {
      title: (formData.get('title') as string).trim(),
      description: (formData.get('description') as string).trim() || undefined,
      position: positionRaw ? Number(positionRaw) : 0,
      moduleId,
    }

    sharedMutation.mutate({ lessonId: editingLesson?.id, data })
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Section header */}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileTextIcon className="size-4 text-orange-500" />
          <h2 className="text-lg font-semibold sm:text-xl">Lessons</h2>
          {lessons.length > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {lessons.length}
            </span>
          )}
        </div>
        <Button
          onClick={openCreateLesson}
          size="sm"
          className="bg-orange-500 hover:bg-orange-600"
        >
          <Plus className="size-4" />
          Add Lesson
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingLesson ? 'Edit Lesson' : 'New Lesson'}
            </DialogTitle>
            <DialogDescription>
              {editingLesson
                ? 'Update the lesson details.'
                : 'Create a new lesson. You can edit details later.'}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingLesson?.id ?? 'new'}
            id="lesson-form"
            onSubmit={handleSubmit}
          >
            <FieldGroup>
              <Field>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={editingLesson?.title ?? ''}
                  placeholder="Installing Node.js"
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingLesson?.description ?? ''}
                  placeholder="A short summary of this lesson."
                  rows={3}
                />
              </Field>

              <Field>
                <Label htmlFor="position">Order</Label>
                <Input
                  id="position"
                  name="position"
                  type="number"
                  min={0}
                  defaultValue={editingLesson?.position ?? ''}
                  placeholder="1"
                />
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              form="lesson-form"
              disabled={sharedMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {sharedMutation.isPending
                ? editingLesson
                  ? 'Saving…'
                  : 'Creating…'
                : editingLesson
                  ? 'Save changes'
                  : 'Create lesson'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Loading skeletons */}
      {isLoading && (
        <ul className="mt-4 space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <li
              key={i}
              className="h-20 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </ul>
      )}

      {/* Empty state */}
      {!isLoading && lessons.length === 0 && (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center">
          <BookOpenIcon className="size-8 text-muted-foreground" />
          <h3 className="mt-3 text-base font-semibold">No lessons yet</h3>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Add your first lesson to start building this module.
          </p>
          <Button
            onClick={openCreateLesson}
            size="sm"
            className="mt-5 bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="size-4" />
            Add Lesson
          </Button>
        </div>
      )}

      {/* List */}
      {!isLoading && lessons.length > 0 && (
        <ul className="mt-4 space-y-2">
          {lessons
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((lesson) => (
              <li
                key={lesson.id}
                className="group flex items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all hover:border-orange-500/60 hover:shadow-md"
              >
                <Link
                  to="/admin/courses/$id/modules/$moduleId/lessons/$lessonId"
                  params={{
                    id: lesson.module.courseId,
                    moduleId: lesson.moduleId,
                    lessonId: lesson.id,
                  }}
                  className="flex min-w-0 flex-1 items-center gap-4"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-600 tabular-nums">
                    {String(lesson.position).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{lesson.title}</h3>
                    {lesson.description ? (
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                        {lesson.description}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-sm italic text-muted-foreground/70">
                        No description
                      </p>
                    )}
                  </div>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Actions for ${lesson.title}`}
                      className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      <EllipsisVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={() => openEditLesson(lesson)}>
                      <PencilIcon className="size-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600 focus:text-red-600"
                      onClick={() =>
                        deleteLessonMutation.mutate({
                          lessonId: lesson.id,
                        })
                      }
                    >
                      <Trash2Icon className="size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
