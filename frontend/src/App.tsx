import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { Loading } from './components/PageMessage';
import { useReturnAfterSignIn } from './lib/sign-in';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProblemListPage } from './pages/ProblemListPage';

// The editor and the Markdown renderer are most of the app's code, and only this page needs them, so the
// problem list loads without waiting for them.
const ProblemPage = lazy(() =>
  import('./pages/problem/ProblemPage').then((module) => ({
    default: module.ProblemPage,
  })),
);

export function App() {
  useReturnAfterSignIn();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProblemListPage />} />
        <Route
          path="problems/:slug"
          element={
            <Suspense fallback={<Loading>Loading the problem…</Loading>}>
              <ProblemPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
