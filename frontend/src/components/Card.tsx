import { clsx } from 'clsx'
import type { HTMLAttributes } from 'react'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={clsx(
        'rounded-2xl border border-black/5 bg-white/70 p-5 shadow-sm backdrop-blur',
        'dark:border-white/10 dark:bg-slate-950/60',
        className
      )}
    />
  )
}
