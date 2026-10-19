import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '#/lib/auth'
import Sidebar from './-components/Sidebar'

const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
    
  })
  return session
})

export const Route = createFileRoute('/(admin)')({
  component: AdminLayout,
  beforeLoad: async () => {
    const session = await getSession()

    if (!session) {
      throw redirect({ to: '/login' })
    }

    if (session.user.role !== 'admin') {
      throw redirect({ to: '/' })
    }
  },
})

function AdminLayout() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex-1 px-3 mt-13 md:mt-0 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}
