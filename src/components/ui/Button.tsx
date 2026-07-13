import type { ButtonHTMLAttributes } from 'react'
import { cn } from './cn'

type Variant = 'primary' | 'ghost' | 'outline' | 'danger' | 'option'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  active?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink font-medium hover:shadow-glow',
  ghost: 'text-ink-dim hover:text-ink hover:bg-surface-2',
  outline: 'border border-line text-ink hover:border-line-strong hover:bg-surface-2',
  danger: 'bg-brake text-white hover:opacity-90',
  option: 'border border-line bg-surface text-ink hover:border-line-strong',
}

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2',
  lg: 'px-5 py-2.5 text-lg',
}

export function Button({
  variant = 'outline',
  size = 'md',
  active,
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md transition disabled:cursor-not-allowed disabled:opacity-40',
        variants[variant],
        sizes[size],
        active && 'border-accent text-accent shadow-glow',
        className,
      )}
      {...rest}
    />
  )
}
