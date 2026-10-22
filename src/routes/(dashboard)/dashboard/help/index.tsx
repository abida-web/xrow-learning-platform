import { Link, createFileRoute } from '@tanstack/react-router'
import { BarChart, BookOpen, Code2, HelpCircle, LifeBuoy } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Card } from '#/components/ui/card'

export const Route = createFileRoute('/(dashboard)/dashboard/help/')({
  component: RouteComponent,
})

function RouteComponent() {
  const helpItems = [
    {
      title: 'Getting started',
      description: 'Learn how to explore courses, enroll, and start lessons.',
      action: 'View guide',
      hash: 'getting-started',
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Courses & progress',
      description: 'Understand quizzes, activities, completion, and scores.',
      action: 'Learn more',
      hash: 'courses-progress',
      icon: BarChart,
      accent: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Coding help',
      description: "What to do when your code or an activity isn't working.",
      action: 'Get guidance',
      hash: 'coding',
      icon: Code2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Contact support',
      description: 'Ask a question or report a problem with the platform.',
      action: 'Contact us',
      hash: 'contact',
      icon: LifeBuoy,
      accent: 'bg-purple-50 text-purple-600',
    },
  ]

  const faqs = [
    {
      value: 'enroll',
      trigger: 'How do I enroll in a course?',
      content:
        'Open Explore Courses, choose a published course, and use its enrollment option. Once enrolled, you can access it through My Learning or Explor courses click course.',
    },
    {
      value: 'check',
      trigger: 'How do I know if I completed a lesson?',
      content:
        "Check the lesson's completion status and visit Progress to review your learning activity. Required activities may need to be passed before a lesson is marked complete.",
    },
    {
      value: 'activity',
      trigger: 'Can I retry a quiz or practice activity?',
      content:
        'Retry limits depend on the activity. Check the instructions shown with the activity before submitting another attempt.',
    },
    {
      value: 'not-working',
      trigger: "What should I do if something isn't working?",
      content:
        'Try refreshing the page and checking your internet connection. If the problem continues, contact support and describe what happened.',
    },
  ]
  return (
    <div>
      <section className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How can we help?
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Find answers and get help with your learning journey.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {helpItems.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {item.description}
              </p>

              <Link
                to="/dashboard/help"
                hash={item.hash}
                className="mt-3 inline-flex text-xs font-semibold text-orange-600 hover:underline"
              >
                {item.action} →
              </Link>
            </div>
          )
        })}
      </div>
      <h2 className="text-xl font-bold my-3 text-orange-500">
        Frequently asked questions
      </h2>
      <Card className=" p-5">
        <Accordion type="single" className="max-w-full">
          {faqs.map((item) => (
            <AccordionItem key={item.value} value={item.value}>
              <AccordionTrigger>{item.trigger}</AccordionTrigger>
              <AccordionContent>{item.content}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>

      <div className="mt-12 flex flex-col gap-8">
        <section
          id="getting-started"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Getting started
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Welcome to your learning journey! Follow these steps to get started
            with programming and make the most of your learning experience.
          </p>

          <ol className="mt-5 space-y-4">
            <li className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-sm font-semibold text-orange-600">
                1
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Explore courses
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Visit Explore Courses to browse available published courses
                  and choose a subject you want to learn.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-sm font-semibold text-orange-600">
                2
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Enroll in a course
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Enroll in a course to access its learning content. Your
                  enrolled courses are available in My Learning.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-sm font-semibold text-orange-600">
                3
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Open a module and lesson
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Courses are organized into modules, and modules contain
                  lessons. Open a lesson to access its learning material and
                  activities.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-sm font-semibold text-orange-600">
                4
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Learn by practicing
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Study the lesson material, answer practice questions, take
                  quizzes, solve coding challenges, and complete assignments to
                  apply what you learn.
                </p>
              </div>
            </li>
          </ol>
        </section>

        <section
          id="courses-progress"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Courses &amp; progress
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Each lesson includes learning material and activities designed to
            help you understand and practice programming concepts.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <h3 className="font-semibold text-slate-900">
                Practice questions
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Answer the questions and submit your work. You can make up to
                three attempts to improve your understanding.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Quizzes</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Quizzes contain multiple-choice questions. You need a score of
                at least 80% to pass, with up to three attempts.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Coding challenges
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Write and submit your code, then review the test results. A
                score of at least 80% is required to pass. You can retry coding
                challenges as needed.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Assignments</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Complete the assigned task and submit your project URL when a
                lesson requires an assignment.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Track your progress
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Visit My Learning to find your enrolled courses and Progress to
                review your learning progress. A lesson is completed when all
                its required activities satisfy their completion conditions.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Bookmarks</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Use Bookmarks to find courses you have saved for later. Return
                to a bookmarked course when you are ready to explore it.
              </p>
            </div>
          </div>
        </section>

        <section
          id="coding"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Coding help
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Getting errors is a normal part of programming. Use these
            suggestions to troubleshoot your coding activities.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <h3 className="font-semibold text-slate-900">
                Read the instructions carefully
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Make sure you understand the expected result before writing or
                changing your code.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Check your syntax
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Look for missing brackets, parentheses, quotation marks,
                semicolons where needed, spelling mistakes, and incorrect
                capitalization.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Review the test results
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                If a coding challenge fails, compare your output with the
                expected output. Check the relevant part of your code and try a
                different approach.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Manage your attempts
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Practice questions and quizzes allow up to three attempts.
                Review your answers before submitting. Coding challenges allow
                repeated attempts, so use each result to learn.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Your previous submissions
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Revisit your lesson to check the latest saved attempt or
                assignment submission when available. Use the feedback to decide
                what to improve next.
              </p>
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Contact support
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            If you have trouble using the platform, try these steps before
            asking for help.
          </p>

          <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              Refresh the page if a course, lesson, or activity does not load
              correctly.
            </li>
            <li>
              Check your internet connection if content fails to load or a
              submission does not complete.
            </li>
            <li>
              Reopen the lesson and check whether your latest attempt or
              submission is visible.
            </li>
            <li>
              Review the lesson instructions and any error messages before
              trying again.
            </li>
          </ul>

          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Still need help?</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Contact your platform administrator through the available support
              channel. Explain what you were trying to do, what happened, and
              which course or lesson you were using. Never share your password.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
