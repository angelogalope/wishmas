import { Link } from 'react-router-dom';
import { ListChecks, PartyPopper, Shuffle, Sparkles, Users } from 'lucide-react';
import { buttonVariants } from '../components/ui/button';
import { Card } from '../components/ui/card';

const STEPS = [
  {
    icon: Users,
    title: 'Create or join a room',
    text: 'Start a room for your party, or type the room code your organizer shared.',
  },
  {
    icon: ListChecks,
    title: 'Share your wishlist',
    text: 'Add the gifts you dream of, with photos, prices and links. Everyone can browse the wall.',
  },
  {
    icon: Shuffle,
    title: 'Discover your Secret Santa',
    text: 'Once the room is full, the organizer starts the draw. Only you learn who you are gifting.',
  },
];

export function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:pt-24">
        <div className="animate-fade-up mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-christmas shadow-sm">
          <Sparkles size={14} /> A festive wish wall for your crew
        </div>
        <h1 className="animate-fade-up font-display text-5xl font-bold leading-[1.1] text-forest sm:text-6xl">
          Share your wishes. <span className="text-christmas">Discover your match.</span>{' '}
          <span className="text-gold">Spread the Christmas magic.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-forest/75 sm:text-lg">
          Wishmas is a cosy room for your gift exchange. Post your wishlist, browse everyone else's, and let
          the draw quietly match you with the person you'll surprise. No accounts, no passwords.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/create" className={buttonVariants({ variant: 'christmas', size: 'lg' })}>
            <PartyPopper size={18} /> Create a room
          </Link>
          <Link to="/join" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            <Users size={18} /> Join a room
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Card key={step.title} className="animate-fade-up relative p-7" style={{ animationDelay: `${index * 120}ms` }}>
              <span className="absolute right-6 top-5 font-display text-5xl font-bold text-forest/[0.07]">
                {index + 1}
              </span>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-christmas">
                <step.icon size={22} />
              </div>
              <h2 className="font-display text-xl font-semibold text-forest">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-forest/70">{step.text}</p>
            </Card>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-forest/60">
          No account needed. All you need is a room code and a name or codename.
        </p>
      </section>
    </div>
  );
}
