import * as React from 'react'
import { cn } from '../../lib/utils'

function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-lg border border-violet-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-200 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.12)]',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
