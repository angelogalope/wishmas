import { Link, Outlet } from 'react-router-dom';
import { Logo } from './Logo';
import { Snowfall } from './Snowfall';
import { buttonVariants } from '../ui/button';

export function AppLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <Snowfall />

      <header className="sticky top-0 z-30 border-b border-forest/10 bg-cream/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="Wishmas home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/join" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              Join a room
            </Link>
            <Link to="/create" className={buttonVariants({ variant: 'default', size: 'sm' })}>
              Create a room
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        <Outlet />
      </main>

      <footer className="relative z-10 py-8 text-center text-xs text-forest/60">
        Wishmas · Share wishes, spread the magic 🎄 <br/>
        Made by Angelo Galope
      </footer>
    </div>
  );
}
