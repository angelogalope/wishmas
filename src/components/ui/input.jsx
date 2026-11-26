import { cn } from '../../lib/utils';

const fieldClass =
  'w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 transition focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60';

export function Input({ className, ...props }) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn(fieldClass, 'resize-y', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn(fieldClass, 'cursor-pointer', className)} {...props}>
      {children}
    </select>
  );
}

export function Field({ label, htmlFor, hint, error, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-semibold text-forest">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-christmas">{error}</p>
      ) : hint ? (
        <p className="text-xs text-forest/60">{hint}</p>
      ) : null}
    </div>
  );
}
