import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-forest text-white shadow-sm hover:bg-forest-dark',
        christmas: 'bg-christmas text-white shadow-sm hover:brightness-95',
        gold: 'bg-gold text-forest shadow-sm hover:brightness-95',
        outline: 'border border-forest/25 bg-white text-forest hover:bg-forest/5',
        ghost: 'text-forest hover:bg-forest/10',
        danger: 'border border-christmas/30 bg-white text-christmas hover:bg-christmas/10',
      },
      size: {
        default: 'h-10 px-5 text-sm',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-7 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export function Button({ className, variant, size, type = 'button', ...props }) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
