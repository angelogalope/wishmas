import { cn } from '../../lib/utils';

const BULB_COLORS = ['bg-christmas', 'bg-gold', 'bg-emerald-400', 'bg-sky-300', 'bg-amber-200'];

const ORNAMENTS = [
  { left: '8%', color: 'bg-christmas', length: 'h-10' },
  { left: '22%', color: 'bg-gold', length: 'h-16' },
  { left: '36%', color: 'bg-sky-600', length: 'h-12' },
  { left: '64%', color: 'bg-gold', length: 'h-14' },
  { left: '78%', color: 'bg-christmas', length: 'h-10' },
  { left: '92%', color: 'bg-emerald-600', length: 'h-16' },
];

export function WallDecorations({ bulbCount = 22 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-16 w-full">
        <path
          d="M0 14 Q150 70 300 14 T600 14 T900 14 T1200 14"
          fill="none"
          stroke="#0f3626"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M0 14 Q150 70 300 14 T600 14 T900 14 T1200 14"
          fill="none"
          stroke="#d9b66f"
          strokeWidth="3"
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
      </svg>

      <div className="absolute inset-x-0 top-0 flex justify-between px-6 pt-8">
        {Array.from({ length: bulbCount }, (_, index) => (
          <span
            key={index}
            className={cn(
              'wall-bulb h-3 w-3 rounded-full shadow-[0_0_12px_rgba(255,236,170,0.9)]',
              BULB_COLORS[index % BULB_COLORS.length],
            )}
            style={{ animationDelay: `${(index % 6) * 0.3}s` }}
          />
        ))}
      </div>

      {ORNAMENTS.map((ornament) => (
        <div
          key={ornament.left}
          className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: ornament.left }}
        >
          <span className={cn('w-px bg-gold/80', ornament.length)} />
          <span className={cn('h-6 w-6 rounded-full shadow-lg ring-2 ring-gold/60', ornament.color)} />
        </div>
      ))}

      <div className="absolute bottom-0 left-4 flex items-end gap-1">
        <span className="h-16 w-20 rounded-t-md bg-christmas shadow-md">
          <span className="mx-auto block h-full w-3 bg-gold" />
        </span>
        <span className="h-10 w-14 rounded-t-md bg-gold shadow-md">
          <span className="mx-auto block h-full w-2.5 bg-christmas" />
        </span>
      </div>
      <div className="absolute bottom-0 right-4 flex items-end gap-1">
        <span className="h-12 w-14 rounded-t-md bg-emerald-700 shadow-md">
          <span className="mx-auto block h-full w-2.5 bg-gold" />
        </span>
        <span className="h-20 w-24 rounded-t-md bg-gold shadow-md">
          <span className="mx-auto block h-full w-3 bg-christmas" />
        </span>
      </div>
    </div>
  );
}
