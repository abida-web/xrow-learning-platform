import { createFileRoute } from '@tanstack/react-router'
import { BookOpen, Code2, Users } from 'lucide-react'

export const Route = createFileRoute('/_public/about/')({
  component: AboutPage,
})

const values = [
  {
    icon: BookOpen,
    title: 'Structured Learning',
    description: 'Learn step by step through organized courses and lessons.',
  },
  {
    icon: Code2,
    title: 'Practical Skills',
    description:
      'Apply what you learn through coding activities and assignments.',
  },
  {
    icon: Users,
    title: 'Student Focused',
    description: 'Learn in an environment designed to support your progress.',
  },
]

function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
      {/* Introduction */}
      <section className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
          About Xrow
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Learning today. Building tomorrow.
        </h1>

        <p className="mt-6 text-lg leading-8 text-slate-600">
          Xrow is a learning platform that helps students develop programming
          skills through structured courses, lessons, practical activities, and
          progress tracking.
        </p>
      </section>

      {/* Mission */}
      <section className="mt-16 rounded-2xl bg-orange-50 p-8 sm:p-10">
        <h2 className="text-2xl font-bold text-slate-900">Our Mission</h2>

        <p className="mt-4 max-w-3xl leading-7 text-slate-600">
          Our mission is to make learning programming more approachable by
          providing students with an organized learning experience where they
          can build knowledge, practice new skills, and grow with confidence.
        </p>
      </section>

      {/* Learning principles */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-slate-900">What We Focus On</h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 p-6 transition hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Icon className="size-6" />
              </div>

              <h3 className="mt-5 font-semibold text-slate-900">{title}</h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
