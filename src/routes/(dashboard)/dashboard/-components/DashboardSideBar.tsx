import { Link, linkOptions } from '@tanstack/react-router'
import {
  BarChart,
  Bookmark,
  BookOpenIcon,
  CircleQuestionMark,
  Compass,
  LayoutDashboard,
  Menu as MenuIcon,
  X,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    activeOptions: { exact: true },
  },
  {
    to: '/dashboard/courses',
    label: 'Explore courses',
    icon: Compass,
    activeOptions: { exact: true },
  },
  {
    to: '/dashboard/my-learning',
    label: 'My learning',
    icon: BookOpenIcon,
    activeOptions: { exact: true },
  },
  {
    to: '/dashboard/progress',
    label: 'My progress',
    icon: BarChart,
    activeOptions: { exact: true },
  },
  {
    to: '/dashboard/bookmarks',
    label: 'Bookmarks',
    icon: Bookmark,
    activeOptions: { exact: true },
  },
  {
    to: '/dashboard/help',
    label: 'Help & support',
    icon: CircleQuestionMark,
    activeOptions: { exact: true },
  },
] as const

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="mt-6 flex flex-col gap-1 text-slate-100">
      {navItems.map((item) => {
        const { label, icon: Icon, ...linkProps } = item

        return (
          <Link
            key={item.to}
            {...linkOptions(linkProps)} // 2. linkOptions only gets router props
            onClick={onNavigate}
            className="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-slate-400 transition-all hover:bg-white/5 hover:text-white"
            activeProps={{
              className:
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium text-white bg-white/10 ring-1 ring-white/10',
            }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

const DashboardSidebar = () => {
  const [openMobileMenu, setOpenMobileMenu] = useState(false)

  return (
    <>
      <aside className="hidden md:flex flex-col sticky top-0 h-screen w-64 shrink-0 bg-slate-950 border-r border-white/5 p-5">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/40">
            <span className="text-white font-black text-sm">X</span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">XROW</h2>
            <p className="text-[10px] text-slate-500 leading-tight">
              learning space
            </p>
          </div>
        </div>
        <p className="mt-8 text-[10px] font-bold text-slate-600 tracking-[0.15em] uppercase">
          Learn
        </p>
        <NavLinks />
        <div className="mt-auto rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 p-3 ring-1 ring-orange-500/20">
          <p className="text-xs font-semibold text-white">Upgrade to Pro</p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Unlock all courses
          </p>
        </div>
      </aside>

      <button
        onClick={() => setOpenMobileMenu(true)}
        className="md:hidden fixed top-3 left-3 z-40 rounded-lg bg-slate-950 p-2 text-white ring-1 ring-white/10"
        aria-label="Open menu"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {openMobileMenu && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpenMobileMenu(false)}
          />
          <aside className="relative h-full w-64 bg-slate-950 border-r border-white/5 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">XROW</h2>
              <button
                onClick={() => setOpenMobileMenu(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-6 text-[10px] font-bold text-slate-600 tracking-[0.15em] uppercase">
              Learn
            </p>
            <NavLinks onNavigate={() => setOpenMobileMenu(false)} />
          </aside>
        </div>
      )}
    </>
  )
}

export default DashboardSidebar
