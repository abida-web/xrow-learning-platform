import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import {
  Dialog,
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
import { Input } from '#/components/ui/input'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { getStudentsData } from '#/db-queries/admin-dashboard-queries'
import { authClient } from '#/lib/auth-client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import {
  Loader2,
  MoreHorizontalIcon,
  SchoolIcon,
  Search,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/(admin)/admin/students/')({
  component: RouteComponent,
})

type ConfirmState = {
  type: 'delete' | 'ban' | 'unban' | 'revoke' | 'admin' | 'student'
  userId: string
  userName: string
} | null

function RouteComponent() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [confirm, setConfirm] = useState<ConfirmState>(null)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const queryClient = useQueryClient()
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 300)
    return () => clearTimeout(t)
  }, [query])

  const { data, isLoading, isError } = useQuery({
    queryKey: ['students-list', debouncedQuery],
    queryFn: () => getStudentsData({ data: { query: debouncedQuery } }),
    placeholderData: (prev) => prev,
  })

  const unbanUser = async (userId: string) => {
    await authClient.admin.unbanUser({ userId })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }
  const banUser = async (userId: string) => {
    await authClient.admin.banUser({
      userId: userId,
      banReason: 'Unauthorized action',
    })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }
  const revokeSession = async (userId: string) => {
    await authClient.admin.revokeUserSessions({
      userId: userId,
    })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }
  const deleteUser = async (userId: string) => {
    await authClient.admin.removeUser({
      userId: userId,
    })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }
  const assignAsAdmin = async (userId: string) => {
    await authClient.admin.setRole({
      userId: userId,
      role: 'admin',
    })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }
  const assignAsStudent = async (userId: string) => {
    await authClient.admin.setRole({
      userId: userId,
      role: 'student',
    })
    queryClient.invalidateQueries({ queryKey: ['students-list'] })
  }

  const handleConfirm = async () => {
    if (!confirm) return
    setConfirmLoading(true)
    try {
      if (confirm.type === 'delete') await deleteUser(confirm.userId)
      if (confirm.type === 'ban') await banUser(confirm.userId)
      if (confirm.type === 'unban') await unbanUser(confirm.userId)
      if (confirm.type === 'revoke') await revokeSession(confirm.userId)
      if (confirm.type === 'student') await assignAsStudent(confirm.userId)
      if (confirm.type === 'admin') await assignAsAdmin(confirm.userId)
    } finally {
      setConfirmLoading(false)
      setConfirm(null)
    }
  }

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Students</h1>
        <p className="mt-1 text-slate-500">
          Manage students and monitor their learning.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5 my-3">
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total students
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {data?.studentsTotal ?? '—'}
              </h2>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <User className="size-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total enrollments
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {data?.enrolledTotal ?? '—'}
              </h2>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <SchoolIcon className="size-5" />
            </div>
          </div>
        </Card>
      </div>

      <div className="relative w-full">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search students…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card className="mt-3">
        <Table>
          <TableCaption>
            {data?.studentsList?.length
              ? `${data.studentsList.length} student(s)`
              : ''}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Courses</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-destructive"
                >
                  Failed to load students.
                </TableCell>
              </TableRow>
            ) : Array.isArray(data?.studentsList) &&
              data.studentsList.length > 0 ? (
              data.studentsList.map((student) => {
                const isBanned = student.banned === true
                const isStudent = student.role === 'student'
                return (
                  <TableRow key={student.id} className="cursor-pointer">
                    <TableCell className="font-medium">
                      {student.name}
                    </TableCell>
                    <TableCell>{student.enrollments?.length ?? 0}</TableCell>
                    <TableCell>
                      {student.enrollments?.length ? (
                        <Badge>Enrolled</Badge>
                      ) : (
                        <Badge variant="secondary">Not enrolled</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {student.createdAt
                        ? new Date(student.createdAt).toLocaleDateString()
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                          >
                            <MoreHorizontalIcon className="size-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              setConfirm({
                                type: isStudent ? 'admin' : 'student',
                                userId: student.id,
                                userName: student.name ?? 'this user',
                              })
                            }
                          >
                            {isStudent
                              ? 'Change role to admin'
                              : 'Change role to student'}
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() =>
                              setConfirm({
                                type: 'revoke',
                                userId: student.id,
                                userName: student.name ?? 'this user',
                              })
                            }
                          >
                            Revoke sessions
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() =>
                              setConfirm({
                                type: isBanned ? 'unban' : 'ban',
                                userId: student.id,
                                userName: student.name ?? 'this user',
                              })
                            }
                          >
                            {isBanned ? 'Unban user' : 'Ban user'}
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() =>
                              setConfirm({
                                type: 'delete',
                                userId: student.id,
                                userName: student.name ?? 'this user',
                              })
                            }
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No students found
                  {debouncedQuery ? ` for "${debouncedQuery}"` : ''}.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open && !confirmLoading) setConfirm(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirm?.type === 'delete' && 'Delete student?'}
              {confirm?.type === 'ban' && 'Ban student?'}
              {confirm?.type === 'unban' && 'Unban student?'}
              {confirm?.type === 'admin' && 'Change role to admin?'}
              {confirm?.type === 'student' && 'Change role to student?'}
              {confirm?.type === 'revoke' &&
                'Revoke all sessions for this user?'}
            </DialogTitle>
            <DialogDescription>
              {confirm?.type === 'delete' &&
                `This will permanently delete ${confirm.userName} and all their data. This action cannot be undone.`}
              {confirm?.type === 'ban' &&
                `${confirm.userName} will no longer be able to sign in or access the platform.`}
              {confirm?.type === 'unban' &&
                `${confirm.userName} will regain access to the platform.`}
              {confirm?.type === 'admin' &&
                `${confirm.userName} will gain full admin privileges, including the ability to manage other users.`}
              {confirm?.type === 'student' &&
                `${confirm.userName} will be demoted to a student and lose all admin privileges.`}
              {confirm?.type === 'revoke' &&
                `${confirm.userName} will be signed out of all devices and must sign in again.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={confirmLoading}
              onClick={() => setConfirm(null)}
            >
              Cancel
            </Button>
            <Button
              variant={confirm?.type === 'delete' ? 'destructive' : 'default'}
              disabled={confirmLoading}
              onClick={handleConfirm}
            >
              {confirmLoading && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              {confirm?.type === 'delete' && 'Delete'}
              {confirm?.type === 'ban' && 'Ban'}
              {confirm?.type === 'unban' && 'Unban'}
              {confirm?.type === 'admin' && 'Make admin'}
              {confirm?.type === 'student' && 'Make student'}
              {confirm?.type === 'revoke' && 'Revoke sessions'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
