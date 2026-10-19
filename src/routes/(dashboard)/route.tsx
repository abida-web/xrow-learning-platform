import { createFileRoute } from '@tanstack/react-router'
import DashboardSidebar from './dashboard/-components/DashboardSideBar'
import { Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/(dashboard)')({
  component: StudentDashboard,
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
