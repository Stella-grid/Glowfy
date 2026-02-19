import { clsx } from 'clsx'
import type { InputHTMLAttributes } from 'react'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        'w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none',
        'placeholder:text-slate-400 focus:border-glow-500 focus:ring-4 focus:ring-glow-200',
        'dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-white/40 dark:focus:ring-glow-900/40',
        className
      )}
    />
  )
}
