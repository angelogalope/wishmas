import { BrowserRouter } from 'react-router-dom';
import { SessionProvider } from './hooks/useSupabaseSession';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <AppRoutes />
      </SessionProvider>
    </BrowserRouter>
  );
}
