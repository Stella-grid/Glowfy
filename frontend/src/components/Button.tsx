import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

export function Button({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={clsx(
        'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition',
        'bg-glow-600 text-white shadow-glow hover:bg-glow-700 active:bg-glow-800',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
    />
  )
}
