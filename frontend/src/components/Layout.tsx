import { Outlet, useLocation } from 'react-router';
import { ErrorBoundary } from './ErrorBoundary';
import { Masthead } from './Masthead';

export function Layout() {
  const location = useLocation();

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main" className="main" tabIndex={-1}>
        {/* Keyed by path, so going to another page clears an error from the last one. */}
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
