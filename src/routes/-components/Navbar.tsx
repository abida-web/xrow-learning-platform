import { Button } from '#/components/ui/button'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const NAV_LINKS = [
  { to: '/', label: 'Home', exact: true },
  { to: '/dashboard/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const

const Navbar = () => {
  const [openMobileMenu, setOpenMobileMenu] = useState(false)

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = openMobileMenu ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [openMobileMenu])

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-950 transition-opacity hover:opacity-80"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-500 text-sm font-black text-white">
            X
          </span>
          Xrow
        </Link>

        {/* Desktop links — centered */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeProps={{
                className: 'text-orange-600 bg-orange-50',
              }}
              inactiveProps={{
                className:
                  'text-slate-600 hover:text-slate-950 hover:bg-slate-100',
              }}
              className="rounded-lg px-4 py-2 text-sm font-medium transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
          >
            Login
          </Link>
          <Link
            to="/sign-up"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-orange-500/30 transition-all hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-md hover:shadow-orange-500/40 active:translate-y-0"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpenMobileMenu(true)}
          className="md:hidden rounded-lg"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Mobile menu */}
      {openMobileMenu && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setOpenMobileMenu(false)}
          />

          {/* Panel */}
          <aside className="relative ml-auto h-full w-[85%] max-w-sm bg-white p-6 shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setOpenMobileMenu(false)}
                className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-950"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-orange-500 text-xs font-black text-white">
                  X
                </span>
                Xrow
              </Link>
              <button
                onClick={() => setOpenMobileMenu(false)}
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  activeProps={{ className: 'text-orange-600 bg-orange-50' }}
                  inactiveProps={{
                    className: 'text-slate-700 hover:bg-slate-100',
                  }}
                  className="rounded-lg px-4 py-3 text-base font-medium transition-colors"
                  onClick={() => setOpenMobileMenu(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6">
              <Link
                to="/login"
                onClick={() => setOpenMobileMenu(false)}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                to="/sign-up"
                onClick={() => setOpenMobileMenu(false)}
                className="rounded-lg bg-orange-500 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-sm shadow-orange-500/30 transition-colors hover:bg-orange-600"
              >
                Sign Up
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  )
}

export default Navbar
