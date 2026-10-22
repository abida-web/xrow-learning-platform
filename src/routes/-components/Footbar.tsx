import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV_LINKS = [
  { to: '/dashboard/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/dashboard/help', label: 'Help & Support' },
] as const

const Footbar = () => {
  const year = new Date().getFullYear()

  return (
    <div className="mt-10">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="flex items-center justify-between gap-4 px-5 py-3">
          {/* Brand + tagline */}
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-950 transition-opacity hover:opacity-80"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-500 text-sm font-black text-white">
                X
              </span>
              Xrow
            </Link>
            <h6 className="hidden text-sm font-semibold text-gray-500 sm:block">
              Learn • Build • Grow
            </h6>
          </div>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeProps={{ className: 'text-orange-600 bg-orange-50' }}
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

          {/* Auth buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:px-5 sm:py-2.5"
            >
              Login
            </Link>
            <Link
              to="/sign-up"
              className="rounded-lg bg-orange-500 px-4 py-2 text-center text-sm font-semibold text-white shadow-sm shadow-orange-500/30 transition-colors hover:bg-orange-600 sm:px-5 sm:py-2.5"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* ============ FOOTER ============ */}
      <footer className=" bg-white">
        <div className="flex flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-slate-500 sm:flex-row">
          <p>
            © {year} <span className="font-semibold text-slate-700">Xrow</span>.
            All rights reserved.
          </p>
          <p className="text-xs text-slate-400">
            Built with ❤️ for Afghan girls in tech
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Footbar
