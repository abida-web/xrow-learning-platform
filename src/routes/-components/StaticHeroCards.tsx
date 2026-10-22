import { BookOpen, Clock, Code2, HeartHandshake } from 'lucide-react'
import React from 'react'

const StaticHeroCards = () => {
  const learningBenefits = [
    {
      id: 'structured-learning',
      icon: BookOpen,
      title: 'Structured Learning',
      description:
        'Follow a clear learning path from the basics to more advanced skills.',
      bg: 'bg-blue-50',
      text: 'text-blue-800',
      border: 'border-blue-200',
    },
    {
      id: 'hands-on-practice',
      icon: Code2,
      title: 'Hands-on Practice',
      description:
        'Strengthen your skills through practical coding activities and projects.',
      bg: 'bg-purple-50',
      text: 'text-purple-800',
      border: 'border-purple-200',
    },
    {
      id: 'self-paced-learning',
      icon: Clock,
      title: 'Learn at Your Own Pace',
      description:
        'Study at a comfortable pace and progress through lessons step by step.',
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
    },
    {
      id: 'student-support',
      icon: HeartHandshake,
      title: 'Student Support',
      description:
        'Get help when you need it and keep moving forward in your learning journey.',
      bg: 'bg-orange-50',
      text: 'text-orange-800',
      border: 'border-orange-200',
    },
  ] as const

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
      {learningBenefits.map((card) => {
        const Icon = card.icon
        return (
          <article
            key={card.id}
            className={`group rounded-2xl border ${card.border} bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
          >
            <div
              className={`mb-6 flex size-14 items-center justify-center rounded-2xl ${card.bg} ${card.text} transition group-hover:scale-105`}
            >
              <Icon className="size-7" />
            </div>

            <h3 className={`text-lg font-bold ${card.text}`}>{card.title}</h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              {card.description}
            </p>
          </article>
        )
      })}
    </div>
  )
}

export default StaticHeroCards
