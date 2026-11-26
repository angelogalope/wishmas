import { avatarColor, cn, getInitials } from '../../lib/utils';

export function ParticipantAvatar({ name, seed, size = 'md', className }) {
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-11 w-11 text-sm';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm ring-2 ring-white',
        sizeClass,
        avatarColor(seed || name),
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
