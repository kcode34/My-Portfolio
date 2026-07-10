import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  message: z.string().min(10, 'Message should be at least 10 characters'),
})

type ContactFormValues = z.infer<typeof contactSchema>

export function ContactForm() {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema) })

  const onSubmit = async (values: ContactFormValues) => {
    // Wired to the `contact_messages` table once Supabase credentials are live (Phase 4).
    console.info('Contact form submission (not yet sent to Supabase):', values)
    await new Promise((resolve) => setTimeout(resolve, 300))
    setSent(true)
    reset()
  }

  if (sent) {
    return (
      <motion.p
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="mono rounded-lg border border-signal/40 bg-signal/10 p-4 text-sm text-signal"
      >
        Message received. I'll get back to you soon — email and LinkedIn above
        still work in the meantime.
      </motion.p>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <div>
        <label htmlFor="name" className="mono text-xs uppercase tracking-wide text-graphite">
          Name
        </label>
        <input
          id="name"
          {...register('name')}
          className="mt-1 w-full rounded-lg border border-graphite/25 bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-plane"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-amber">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="email" className="mono text-xs uppercase tracking-wide text-graphite">
          Email
        </label>
        <input
          id="email"
          type="email"
          {...register('email')}
          className="mt-1 w-full rounded-lg border border-graphite/25 bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-plane"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-amber">{errors.email.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="message" className="mono text-xs uppercase tracking-wide text-graphite">
          Message
        </label>
        <textarea
          id="message"
          rows={4}
          {...register('message')}
          className="mt-1 w-full rounded-lg border border-graphite/25 bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-plane"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-amber">{errors.message.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="mono w-fit rounded-lg border border-graphite/25 bg-ink px-4 py-2 text-sm text-canvas shadow-[3px_3px_0_rgba(19,27,46,0.15)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plane disabled:opacity-60"
      >
        {isSubmitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
