import { Button } from '#/components/ui/button'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Code2,
  Sparkles,
  Terminal,
  Braces,
  Cpu,
  Database,
  GitBranch,
  Rocket,
  Star,
  Zap,
  Globe,
  BookOpen,
  User,
} from 'lucide-react'

const WhyUs = () => {
  return (
    <div>
      <section className="relative pt-50 grid grid-cols-1 lg:grid-cols-2 gap-5 overflow-hidden">
        <div>
          <h1 className="text-sm text-orange-600 font-bold tracking-widest">
            WHY CHOOSE XROW
          </h1>
          <h2 className="my-5 text-3xl sm:text-4xl lg:text-6xl max-w-[40rem] font-bold font-montserrat">
            A Better Way to Learn Programming
          </h2>
          <p className="text-gray-500 text-sm max-w-md tracking-wide">
            We're more than just a learning platform. Xrow is a community, a
            support system, and a place where Afghan girls can build their
            dreams through technology.
          </p>
          <Link to="/dashboard/courses" search={{ query: '' }}>
            <Button className="bg-orange-500 hover:bg-orange-600 w-fit px-8 mt-4">
              Explore Courses <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="relative hidden   md:flex items-center justify-center md:mt-0 -mt-30">
          {/* Outer orbit ring */}
          <div className="absolute h-[560px] w-[560px] rounded-full border border-orange-200/40 animate-orbit" />

          {/* Spinning dashed ring */}
          <div className="relative h-[500px] w-[500px] animate-spin-fast rounded-full border border-dashed border-orange-500 flex items-center justify-center">
            <div className="h-90 w-90 rounded-full border animate-spin-slow border-orange-400" />
          </div>

          {/* ============ FLOATING ELEMENTS ============ */}

          {/* Top-left: Code icon */}
          <div className="absolute top-16 left-6 animate-float">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <Code2 className="h-7 w-7 text-orange-500" />
            </div>
          </div>

          {/* Top-center: Rocket (slightly larger, white/gradient) */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 animate-float-delay-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-xl shadow-orange-500/40">
              <Rocket className="h-8 w-8 text-white" />
            </div>
          </div>

          {/* Top-right: Terminal */}
          <div className="absolute top-36 right-6 animate-float-delay-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <Terminal className="h-6 w-6 text-orange-500" />
            </div>
          </div>

          {/* Right-middle: Database (circle) */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 animate-float-delay-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <Database className="h-6 w-6 text-orange-500" />
            </div>
          </div>

          {/* Bottom-right: Git */}
          <div className="absolute bottom-32 right-10 animate-float-delay-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <GitBranch className="h-7 w-7 text-orange-500" />
            </div>
          </div>

          {/* Bottom-center: Cpu */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-float-delay-1">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <Cpu className="h-7 w-7 text-orange-500" />
            </div>
          </div>

          {/* Bottom-left: Braces */}
          <div className="absolute bottom-32 left-10 animate-float-delay-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <Braces className="h-6 w-6 text-orange-500" />
            </div>
          </div>

          {/* Left-middle: BookOpen */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 animate-float">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg shadow-orange-500/20 border border-orange-100">
              <BookOpen className="h-6 w-6 text-orange-500" />
            </div>
          </div>

          {/* Tiny decorative dots / stars */}
          <Star className="absolute top-24 right-24 h-4 w-4 text-orange-400 animate-pulse" />
          <Star className="absolute bottom-40 left-28 h-3 w-3 text-orange-300 animate-pulse" />
          <Star className="absolute top-1/2 right-32 h-3 w-3 text-orange-400 animate-pulse" />

          {/* Zap badge floating freely */}
          <div className="absolute top-48 left-32 animate-float-delay-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 shadow-lg shadow-orange-500/50">
              <Zap className="h-5 w-5 text-white" />
            </div>
          </div>

          {/* Globe chip */}
          <div className="absolute bottom-44 right-32 animate-float-delay-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur shadow-lg shadow-orange-500/20 border border-orange-100">
              <Globe className="h-5 w-5 text-orange-500" />
            </div>
          </div>

          {/* Sparkles accent */}
          <div className="absolute top-40 left-24 animate-float-delay-3">
            <Sparkles className="h-6 w-6 text-orange-400" />
          </div>

          {/* Soft glow */}
          <div className="absolute inset-0 -z-10 bg-radial from-orange-300 via-orange-50 to-white blur-2xl opacity-60" />
        </div>
      </section>
      <section className="bg-orange-100 rounded-lg p-5 mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm text-orange-600 font-bold tracking-widest py-2">
            READY TO GET STARTED?
          </h2>
          <h1 className="text-3xl font-montserrat font-bold">
            Join Xrow Today
          </h1>
          <p className="max-w-3xl text-[15px] text-gray-500">
            Create your free account and start learning. Xrow is a community, a
            support system, and a place where Afghan girls can build their
            dreams through technology.
          </p>
        </div>
        <Link to="/sign-up" className="shrink-0">
          <Button className="bg-orange-500 hover:bg-orange-600 w-fit px-8">
            Create Free Account <User className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  )
}

export default WhyUs
