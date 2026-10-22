import { createFileRoute, redirect, Outlet  } from '@tanstack/react-router'
import DashboardSidebar from './dashboard/-components/DashboardSideBar'
import { createServerFn } from '@tanstack/react-start'
import { auth } from '#/lib/auth'
import { getRequestHeaders } from '@tanstack/react-start/server'

const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })
  return session
})

export const Route = createFileRoute('/(dashboard)')({
  component: StudentDashboard,
  beforeLoad: async () => {
    const session = await getSession()

    if (!session) {
      throw redirect({ to: '/login' })
    }
  },
})

function StudentDashboard() {
  return (
    <div className="flex min-h-dvh">
      <DashboardSidebar />
      <div className="flex-1 px-3 mt-13 md:mt-0 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}
