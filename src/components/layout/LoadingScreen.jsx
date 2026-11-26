import { Loader2 } from 'lucide-react';
import { Logo } from './Logo';

export function LoadingScreen({ message = 'Loading…', fullScreen = false }) {
  return (
    <div
      className={
        fullScreen
          ? 'flex min-h-dvh flex-col items-center justify-center gap-4'
          : 'flex flex-col items-center justify-center gap-3 py-24'
      }
    >
      {fullScreen && <Logo />}
      <Loader2 className="animate-spin text-christmas" size={32} />
      <p className="text-sm font-medium text-forest/70">{message}</p>
    </div>
  );
}
