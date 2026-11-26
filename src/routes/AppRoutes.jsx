import { Link, Route, Routes } from 'react-router-dom';
import { useSupabaseSession } from '../hooks/useSupabaseSession';
import { getErrorMessage } from '../lib/errors';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { Alert } from '../components/ui/alert';
import { buttonVariants } from '../components/ui/button';
import { HomePage } from '../pages/HomePage';
import { CreateRoomPage } from '../pages/CreateRoomPage';
import { JoinRoomPage } from '../pages/JoinRoomPage';
import { RoomLobbyPage } from '../pages/RoomLobbyPage';
import { WishlistPage } from '../pages/WishlistPage';
import { WishWallPage } from '../pages/WishWallPage';
import { OrganizerDashboardPage } from '../pages/OrganizerDashboardPage';
import { SecretSantaPage } from '../pages/SecretSantaPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-christmas">404</p>
      <h1 className="mt-3 font-display text-2xl font-semibold text-forest">This page went missing</h1>
      <p className="mt-2 text-sm text-forest/70">Maybe Santa has it. Let's get you back on track.</p>
      <div className="mt-6">
        <Link to="/" className={buttonVariants({ variant: 'default' })}>
          Back home
        </Link>
      </div>
    </div>
  );
}

export function AppRoutes() {
  const { ready, error } = useSupabaseSession();

  if (!ready) return <LoadingScreen fullScreen message="Warming up the workshop…" />;

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24">
        <Alert tone="error">
          {getErrorMessage(error, 'We could not start a secure guest session. Please refresh the page.')}
        </Alert>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="create" element={<CreateRoomPage />} />
        <Route path="join" element={<JoinRoomPage />} />
        <Route path="room/:roomId" element={<RoomLobbyPage />} />
        <Route path="room/:roomId/wall" element={<WishWallPage />} />
        <Route path="room/:roomId/wishlist/new" element={<WishlistPage />} />
        <Route path="room/:roomId/wishlist/:itemId/edit" element={<WishlistPage />} />
        <Route path="room/:roomId/organizer" element={<OrganizerDashboardPage />} />
        <Route path="room/:roomId/secret-santa" element={<SecretSantaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
