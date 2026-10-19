import { Button } from '#/components/ui/button'
import { courseQueryOptions, getModuleList } from '#/db-queries/course-queries'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  BookOpenIcon,
  EllipsisVertical,
  LayersIcon,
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
import type { CourseModule } from '../../../../../../types'
import {
  createModule,
  deleteModule,
  editeModule,
} from '#/db-actions/modules-actions'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'

export const Route = createFileRoute('/(admin)/admin/courses/$id/')({
  loader: async ({ context: { queryClient }, params: { id } }) => {
    await queryClient.query(courseQueryOptions(id))
  },
  component: RouteComponent,
})

type ModuleFormValues = {
  title: string
  description?: string
  position: number
  courseId: string
}

type CourseStatus = 'draft' | 'published' | 'archived'

const STATUS_STYLES: Record<CourseStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 ring-slate-200',
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  archived: 'bg-amber-50 text-amber-700 ring-amber-200',
}

function RouteComponent() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editingModule, setEditingModule] = useState<CourseModule | null>(null)
  const { id } = Route.useParams()

  const { data: course } = useQuery(courseQueryOptions(id))
  const { data: modules = [], isLoading } = useQuery({
    queryKey: ['modules', id],
    queryFn: () => getModuleList({ data: id }),
  })

  const sharedMutation = useMutation({
    mutationFn: ({
      moduleId,
      data,
    }: {
      moduleId?: string
      data: ModuleFormValues
    }) =>
      moduleId
        ? editeModule({ data: { ...data, moduleId } })
        : createModule({ data }),
    onSuccess: (module, variables) => {
      const verb = variables.moduleId ? 'updated' : 'created'
      toast.success(`Module "${module.title}" ${verb}`)
      queryClient.invalidateQueries({ queryKey: ['modules', id] })
      handleDialogChange(false)
    },
    onError: (err, variables) => {
      const verb = variables.moduleId ? 'update' : 'create'
      toast.error(`Failed to ${verb} module`)
      console.error(err)
    },
  })

  const deleteModuleMutation = useMutation({
    mutationFn: ({ moduleId }: { moduleId: string }) =>
      deleteModule({ data: { moduleId } }),
    onSuccess: () => {
      toast.success('Module deleted')
      queryClient.invalidateQueries({ queryKey: ['modules', id] })
    },
    onError: (err) => {
      toast.error('Failed to delete module')
      console.error(err)
    },
  })

  function openCreateModule() {
    setEditingModule(null)
    setOpen(true)
  }

  function openEditModule(module: CourseModule) {
    setEditingModule(module)
    setOpen(true)
  }

  function handleDialogChange(next: boolean) {
    setOpen(next)
    if (!next) setEditingModule(null)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const positionRaw = formData.get('position')

    const data: ModuleFormValues = {
      title: (formData.get('title') as string).trim(),
      description: (formData.get('description') as string).trim() || undefined,
      position: positionRaw ? Number(positionRaw) : 0,
      courseId: id,
    }

    sharedMutation.mutate({ moduleId: editingModule?.id, data })
  }

  const statusClass =
    STATUS_STYLES[course?.status as CourseStatus] ?? STATUS_STYLES.draft

  return (
    <div className="mx-auto max-w-5xl">
      {/* Course header */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
              {course?.title}
            </h1>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
              {course?.description || 'No description yet.'}
            </p>
          </div>

          <span
            className={`shrink-0 self-start rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${statusClass}`}
          >
            {course?.status}
          </span>
        </div>
      </div>

      {/* Section header */}
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayersIcon className="size-4 text-orange-500" />
          <h2 className="text-lg font-semibold sm:text-xl">Modules</h2>
          {modules.length > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {modules.length}
            </span>
          )}
        </div>
        <Button
          onClick={openCreateModule}
          size="sm"
          className="bg-orange-500 hover:bg-orange-600"
        >
          <Plus className="size-4" />
          Add Module
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingModule ? 'Edit Module' : 'New Module'}
            </DialogTitle>
            <DialogDescription>
              {editingModule
                ? 'Update the module details.'
                : 'Create a new module. You can edit details later.'}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingModule?.id ?? 'new'}
            id="module-form"
            onSubmit={handleSubmit}
          >
            <FieldGroup>
              <Field>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={editingModule?.title ?? ''}
                  placeholder="Getting Started"
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingModule?.description ?? ''}
                  placeholder="A short summary of this module."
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
                  defaultValue={editingModule?.position ?? ''}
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
              form="module-form"
              disabled={sharedMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {sharedMutation.isPending
                ? editingModule
                  ? 'Saving…'
                  : 'Creating…'
                : editingModule
                  ? 'Save changes'
                  : 'Create module'}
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
      {!isLoading && modules.length === 0 && (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center">
          <LayersIcon className="size-8 text-muted-foreground" />
          <h3 className="mt-3 text-base font-semibold">No modules yet</h3>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Add your first module to start structuring this course.
          </p>
          <Button
            onClick={openCreateModule}
            size="sm"
            className="mt-5 bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="size-4" />
            Add Module
          </Button>
        </div>
      )}

      {/* List */}
      {!isLoading && modules.length > 0 && (
        <ul className="mt-4 space-y-2">
          {modules
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((module) => {
              const lessonCount = module.lessons?.length ?? 0

              return (
                <li
                  key={module.id}
                  className="group flex items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all hover:border-orange-500/60 hover:shadow-md"
                >
                  <Link
                    to="/admin/courses/$id/modules/$moduleId"
                    params={{ id, moduleId: module.id }}
                    className="flex min-w-0 flex-1 items-center gap-4"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-600 tabular-nums">
                      {String(module.position).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{module.title}</h3>
                      {module.description && (
                        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                          {module.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <BookOpenIcon className="size-3.5" />
                        <span>
                          {lessonCount}{' '}
                          {lessonCount === 1 ? 'lesson' : 'lessons'}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Actions for ${module.title}`}
                        className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                      >
                        <EllipsisVertical className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => openEditModule(module)}>
                        <PencilIcon className="size-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() =>
                          deleteModuleMutation.mutate({
                            moduleId: module.id,
                          })
                        }
                      >
                        <Trash2Icon className="size-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              )
            })}
        </ul>
      )}
    </div>
  )
}
