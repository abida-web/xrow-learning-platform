import { createFileRoute } from '@tanstack/react-router'
import { Mail, MessageCircle, Send } from 'lucide-react'

export const Route = createFileRoute('/_public/contact/')({
  component: ContactPage,
})

function ContactPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
      {/* Introduction */}
      <section className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
          Contact Xrow
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          We’re here to help.
        </h1>

        <p className="mt-5 text-lg leading-8 text-slate-600">
          Have a question or need assistance? Send us a message and let us know
          how we can help.
        </p>
      </section>

      {/* Contact content */}
      <section className="mt-12 grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
        {/* Contact information */}
        <aside className="rounded-2xl bg-orange-50 p-7 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">Get in touch</h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            We welcome your questions, feedback, and suggestions about your
            learning experience.
          </p>

          <div className="mt-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600">
                <Mail className="size-5" />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">Email</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Contact us through our support email.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600">
                <MessageCircle className="size-5" />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">
                  Questions or feedback
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Tell us what you need or how we can improve Xrow.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Message form */}
        <form
          className="rounded-2xl border border-slate-200 p-7 sm:p-8"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <h2 className="text-xl font-bold text-slate-900">
            Send us a message
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Fill in the details below.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Your name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                placeholder="What is your message about?"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Write your message here..."
                required
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              Send message
              <Send className="size-4" />
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
