import { createHashRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routes';

/**
 * Hash URLs (#/garden) so every screen can be opened directly from any static
 * host, with no server rewrites.
 */
const router = createHashRouter(routes);

export function App() {
  return <RouterProvider router={router} />;
}
