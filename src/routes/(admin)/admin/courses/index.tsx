import { Button } from '#/components/ui/button'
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'
import { Field, FieldGroup } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Textarea } from '#/components/ui/textarea'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Archive,
  BookOpenIcon,
  CloudOff,
  CloudUpload,
  EllipsisIcon,
  GraduationCap,
  LayersIcon,
  PencilIcon,
  Plus,
  Search,
  Trash2Icon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  createCourse,
  deleteCourse,
  editCourse,
  updateCourseStatus,
} from '#/db-actions/courses-actions'
import { getCoursesList } from '#/db-queries/course-queries'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { Course } from '../../../../../types'

export const Route = createFileRoute('/(admin)/admin/courses/')({
  component: RouteComponent,
})

type CourseFormValues = {
  title: string
  description?: string
  status: Course['status']
}

const STATUSES: Course['status'][] = ['draft', 'published', 'archived']

const STATUS_STYLES: Record<Course['status'], string> = {
  draft: 'bg-slate-100 text-slate-700 ring-slate-200',
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  archived: 'bg-amber-50 text-amber-700 ring-amber-200',
}

function RouteComponent() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Course['status']>('draft')
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Course | null>(null)

  // Search: two states — input value + debounced value used in the query
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setQuery(searchInput.trim()), 300)
    return () => clearTimeout(t)
  }, [searchInput])

  const {
    data: courses = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['courses', query],
    queryFn: () => getCoursesList({ data: { query } }),
  })

  function openCreateCourse() {
    setEditingCourse(null)
    setStatus('draft')
    setOpen(true)
  }

  function openEditCourse(course: Course) {
    setEditingCourse(course)
    setStatus(course.status)
    setOpen(true)
  }

  function handleDialogChange(next: boolean) {
    setOpen(next)
    if (!next) {
      setEditingCourse(null)
      setStatus('draft')
    }
  }

  const sharedMutation = useMutation({
    mutationFn: ({
      courseId,
      data,
    }: {
      courseId?: string
      data: CourseFormValues
    }) =>
      courseId
        ? editCourse({ data: { ...data, courseId } })
        : createCourse({ data }),
    onSuccess: (course, variables) => {
      const verb = variables.courseId ? 'updated' : 'created'
      toast.success(`Course "${course.title}" ${verb}`)
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      handleDialogChange(false)
    },
    onError: (err, variables) => {
      const verb = variables.courseId ? 'update' : 'create'
      toast.error(`Failed to ${verb} course`)
      console.error(err)
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({
      courseId,
      status,
    }: {
      courseId: string
      status: Course['status']
    }) => updateCourseStatus({ data: { status, courseId } }),
    onSuccess: (course) => {
      toast.success(`"${course.title}" is now ${course.status}`)
      queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
    onError: (err, variables) => {
      toast.error(`Failed to set status to ${variables.status}`)
      console.error(err)
    },
  })

  const deleteCourseMutation = useMutation({
    mutationFn: ({ courseId }: { courseId: string }) =>
      deleteCourse({ data: { courseId } }),
    onSuccess: () => {
      toast.success('Course deleted')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      setPendingDelete(null)
    },
    onError: (err) => {
      toast.error('Failed to delete course')
      console.error(err)
    },
  })

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const data: CourseFormValues = {
      title: (formData.get('title') as string).trim(),
      description: (formData.get('description') as string).trim() || undefined,
      status,
    }

    sharedMutation.mutate({ courseId: editingCourse?.id, data })
  }

  const isMutating =
    updateStatusMutation.isPending || deleteCourseMutation.isPending

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Courses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage the courses available on your platform.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search courses…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9"
            />
          </div>

          <Button
            size="sm"
            onClick={openCreateCourse}
            className="w-full bg-orange-500 hover:bg-orange-600 sm:w-auto"
          >
            <Plus className="size-4" />
            New Course
          </Button>
        </div>
      </header>

      {/* Course create / edit dialog */}
      <Dialog open={open} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCourse ? 'Edit Course' : 'New Course'}
            </DialogTitle>
            <DialogDescription>
              {editingCourse
                ? 'Update the course details.'
                : 'Create a new course. You can edit details later.'}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingCourse?.id ?? 'new'}
            id="course-form"
            onSubmit={handleSubmit}
          >
            <FieldGroup>
              <Field>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={editingCourse?.title ?? ''}
                  placeholder="JavaScript Fundamentals"
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingCourse?.description ?? ''}
                  placeholder="A short summary shown on the course card."
                  rows={3}
                />
              </Field>

              <Field>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as Course['status'])}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((item) => (
                      <SelectItem
                        key={item}
                        value={item}
                        className="capitalize"
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              form="course-form"
              disabled={sharedMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {sharedMutation.isPending
                ? editingCourse
                  ? 'Saving…'
                  : 'Creating…'
                : editingCourse
                  ? 'Save changes'
                  : 'Create course'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete course?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{pendingDelete?.title}" and all of
              its modules. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteCourseMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteCourseMutation.isPending}
              onClick={() => {
                if (pendingDelete) {
                  deleteCourseMutation.mutate({ courseId: pendingDelete.id })
                }
              }}
            >
              {deleteCourseMutation.isPending ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Error */}
      {isError && (
        <p className="mt-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          Failed to load courses. Please try again.
        </p>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <li
              key={i}
              className="h-40 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </ul>
      )}

      {/* Empty state — distinguishes "no courses" from "no search results" */}
      {!isLoading && !isError && courses.length === 0 && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <GraduationCap className="size-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">
            {query ? 'No matching courses' : 'No courses yet'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {query
              ? `No courses match "${query}". Try a different search.`
              : 'Create your first course to start building your curriculum.'}
          </p>
          {query ? (
            <Button
              onClick={() => setSearchInput('')}
              size="sm"
              variant="outline"
              className="mt-6"
            >
              Clear search
            </Button>
          ) : (
            <Button
              onClick={openCreateCourse}
              size="sm"
              className="mt-6 bg-orange-500 hover:bg-orange-600"
            >
              <Plus className="size-4" />
              New Course
            </Button>
          )}
        </div>
      )}

      {/* List */}
      {!isLoading && courses.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {courses.map((course) => {
            const statusClass = STATUS_STYLES[course.status]

            return (
              <li
                key={course.id}
                className="group flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-orange-500/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="line-clamp-1 flex-1 text-base font-semibold">
                      {course.title}
                    </h2>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${statusClass}`}
                    >
                      <span className="size-1.5 rounded-full bg-current opacity-70" />
                      {course.status}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {course.description || (
                      <span className="italic opacity-60">No description</span>
                    )}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <LayersIcon className="size-3.5" />
                    <span>
                      {course.modules.length}{' '}
                      {course.modules.length === 1 ? 'module' : 'modules'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t pt-4">
                  <Button
                    onClick={() =>
                      navigate({
                        to: '/admin/courses/$id',
                        params: { id: course.id },
                      })
                    }
                    size="sm"
                    variant="ghost"
                    className="text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                  >
                    <BookOpenIcon className="size-4" />
                    Open
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={isMutating}
                        aria-label={`Actions for ${course.title}`}
                        className="size-8 text-muted-foreground hover:text-foreground"
                      >
                        <EllipsisIcon className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => openEditCourse(course)}>
                        <PencilIcon className="size-4" />
                        Edit
                      </DropdownMenuItem>

                      {course.status === 'draft' && (
                        <DropdownMenuItem
                          onClick={() =>
                            updateStatusMutation.mutate({
                              courseId: course.id,
                              status: 'published',
                            })
                          }
                        >
                          <CloudUpload className="size-4" />
                          Publish
                        </DropdownMenuItem>
                      )}

                      {course.status === 'published' && (
                        <DropdownMenuItem
                          onClick={() =>
                            updateStatusMutation.mutate({
                              courseId: course.id,
                              status: 'draft',
                            })
                          }
                        >
                          <CloudOff className="size-4" />
                          Unpublish
                        </DropdownMenuItem>
                      )}

                      {course.status === 'archived' && (
                        <DropdownMenuItem
                          onClick={() =>
                            updateStatusMutation.mutate({
                              courseId: course.id,
                              status: 'draft',
                            })
                          }
                        >
                          <CloudOff className="size-4" />
                          Unarchive to draft
                        </DropdownMenuItem>
                      )}

                      {course.status !== 'archived' && (
                        <DropdownMenuItem
                          onClick={() =>
                            updateStatusMutation.mutate({
                              courseId: course.id,
                              status: 'archived',
                            })
                          }
                        >
                          <Archive className="size-4" />
                          Archive
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => setPendingDelete(course)}
                      >
                        <Trash2Icon className="size-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
