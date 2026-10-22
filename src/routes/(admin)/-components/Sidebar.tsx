import { Link, linkOptions } from '@tanstack/react-router'
import {
  BookOpen,
  GraduationCap,
  HandPlatter,
  LayoutDashboard,
  ListCheck,
  Menu as MenuIcon,
  PenBox,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react'
import { useState } from 'react'

const options = linkOptions([
  {
    to: '/admin',
    label: 'Dashboard',
    icon: LayoutDashboard,
    activeOptions: { exact: true },
  },
  {
    to: '/admin/courses',
    label: 'Courses',
    icon: BookOpen,
    activeOptions: { exact: true },
  },
  {
    to: '/admin/students',
    label: 'Students',
    icon: GraduationCap,
    activeOptions: { exact: true },
  },
  {
    to: '/admin/analytics',
    label: 'Analytics',
    icon: TrendingUp,
    activeOptions: { exact: true },
  },
  {
    to: '/admin/assignments',
    label: 'Assignments',
    icon: PenBox,
    activeOptions: { exact: true },
  },
  {
    to: '/admin/settings',
    label: 'Settings',
    icon: Settings,
    activeOptions: { exact: true },
  },
])

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="mt-8 flex flex-col gap-1">
      {options.map((option) => {
        const Icon = option.icon
        return (
          <Link
            {...option}
            key={option.to}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-md p-2 text-sm text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
            activeProps={{
              className:
                'flex items-center gap-3 rounded-md p-2 text-sm font-semibold bg-slate-800 text-white border border-slate-600',
            }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{option.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

const Sidebar = () => {
  const [openMobileMenu, setOpenMobileMenu] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden sticky md:block w-64 shrink-0  bg-slate-950 text-slate-200 p-4">
        <h2 className="text-lg font-bold tracking-tight">XROW</h2>
        <NavLinks />
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={() => setOpenMobileMenu(true)}
        className="md:hidden fixed top-3 left-3 z-40 rounded-lg bg-slate-900 p-2 text-white"
        aria-label="Open menu"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {/* Mobile drawer */}
      {openMobileMenu && (
        <div className="md:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpenMobileMenu(false)}
          />

          {/* Panel */}
          <aside className="relative h-full w-64 bg-slate-950 text-slate-200 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">XROW</h2>
              <button
                onClick={() => setOpenMobileMenu(false)}
                aria-label="Close menu"
                className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpenMobileMenu(false)} />
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
