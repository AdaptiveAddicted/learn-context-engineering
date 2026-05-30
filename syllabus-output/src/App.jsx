import { Component, lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext.jsx';
import { AudioProvider } from './context/AudioContext.jsx';
import Layout from './components/layout/Layout.jsx';

// Route-level code splitting: each page is fetched on demand so the initial
// bundle stays small. Home is the landing route, the rest load as needed.
const Home = lazy(() => import('./pages/Home.jsx'));
const Module = lazy(() => import('./pages/Module.jsx'));
const Lesson = lazy(() => import('./pages/Lesson.jsx'));
const Quiz = lazy(() => import('./pages/Quiz.jsx'));
const Progress = lazy(() => import('./pages/Progress.jsx'));

/** Lightweight fallback shown while a lazily-loaded route chunk arrives. */
function RouteFallback() {
  return (
    <div className="p-8 text-center text-body-muted" role="status" aria-live="polite">
      Loading…
    </div>
  );
}

/** Catches render errors so a single bad data file can't blank the whole app. */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto mt-20 max-w-md px-6 text-center">
          <h1 className="font-display text-2xl font-bold text-body">Something went wrong</h1>
          <p className="mt-3 text-body-secondary">
            An unexpected error occurred while rendering this page.
          </p>
          <button
            onClick={() => {
              this.setState({ error: null });
              window.location.assign('/');
            }}
            className="mt-6 inline-flex rounded-xl px-5 py-2.5 font-medium text-white"
            style={{ background: 'var(--gradient-hero)' }}
          >
            Back to start
          </button>
          <pre className="mt-6 overflow-auto rounded-lg p-3 text-left text-xs text-body-muted" style={{ background: 'var(--code-bg)' }}>
            {String(this.state.error?.message ?? this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <AudioProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="module/:moduleId" element={<Module />} />
                <Route path="lesson/:lessonId" element={<Lesson />} />
                <Route path="quiz/:moduleId" element={<Quiz />} />
                <Route path="progress" element={<Progress />} />
                <Route path="*" element={<Home />} />
              </Route>
            </Routes>
          </Suspense>
        </AudioProvider>
      </ProgressProvider>
    </ErrorBoundary>
  );
}
