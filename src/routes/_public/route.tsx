import { Outlet, createFileRoute } from '@tanstack/react-router'
import Navbar from '../-components/Navbar'

export const Route = createFileRoute('/_public')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="px-5 lg:px-10 bg-orange-105">
      <Navbar />
      <Outlet />
    </div>
  )
}
