import { forwardRef } from 'react'
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

const fieldClass =
  'mt-1 w-full rounded-lg border border-graphite/25 bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-plane'

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mono text-xs uppercase tracking-wide text-graphite">
      {children}
    </label>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} {...props} className={`${fieldClass} ${className}`} />
  ),
)
Input.displayName = 'Input'

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...props }, ref) => (
  <textarea ref={ref} {...props} className={`${fieldClass} ${className}`} />
))
Textarea.displayName = 'Textarea'

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className = '', ...props }, ref) => (
    <select ref={ref} {...props} className={`${fieldClass} ${className}`} />
  ),
)
Select.displayName = 'Select'

export function Checkbox({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="mono flex items-center gap-2 text-xs text-graphite">
      <input type="checkbox" {...props} className="h-4 w-4 rounded border-graphite/40 accent-plane" />
      {label}
    </label>
  )
}

const buttonVariants = {
  primary:
    'border-graphite/25 bg-ink text-canvas shadow-[3px_3px_0_rgba(19,27,46,0.15)] hover:-translate-y-0.5',
  secondary:
    'border-graphite/25 bg-canvas text-ink shadow-[3px_3px_0_rgba(19,27,46,0.08)] hover:-translate-y-0.5',
  danger: 'border-amber/40 bg-amber/10 text-amber hover:bg-amber/20',
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof buttonVariants }) {
  return (
    <button
      {...props}
      className={`mono w-fit rounded-lg border px-4 py-2 text-sm outline-none transition-transform focus-visible:ring-2 focus-visible:ring-plane disabled:opacity-60 ${buttonVariants[variant]} ${className}`}
    />
  )
}
