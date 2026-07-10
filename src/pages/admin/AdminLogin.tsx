import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function AdminLogin() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [authError, setAuthError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  if (session) {
    const from = (location.state as { from?: string } | null)?.from ?? '/admin'
    return <Navigate to={from} replace />
  }

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null)
    const { error } = await signIn(values.email, values.password)
    if (error) {
      setAuthError(error)
      return
    }
    const from = (location.state as { from?: string } | null)?.from ?? '/admin'
    navigate(from, { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-sm flex-col justify-center px-6">
      <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
      <h1 className="font-display mt-2 text-2xl font-semibold text-ink">Sign in</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 grid gap-4">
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
          {errors.email && <p className="mt-1 text-xs text-amber">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="mono text-xs uppercase tracking-wide text-graphite">
            Password
          </label>
          <input
            id="password"
            type="password"
            {...register('password')}
            className="mt-1 w-full rounded-lg border border-graphite/25 bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-plane"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-amber">{errors.password.message}</p>
          )}
        </div>
        {authError && <p className="mono text-xs text-amber">{authError}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mono w-fit rounded-lg border border-graphite/25 bg-ink px-4 py-2 text-sm text-canvas shadow-[3px_3px_0_rgba(19,27,46,0.15)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plane disabled:opacity-60"
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
