import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';
import AudioMiniPlayer from '../audio/AudioMiniPlayer.jsx';
import AudioPlayer from '../audio/AudioPlayer.jsx';
import ListenMode from '../audio/ListenMode.jsx';
import { useAudio } from '../../context/AudioContext.jsx';

/** Global keyboard shortcuts for the audio player. */
function useAudioShortcuts(audio) {
  useEffect(() => {
    const onKey = (e) => {
      const el = e.target;
      const typing =
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.isContentEditable);
      if (typing || !audio.currentLessonId) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          audio.toggle();
          break;
        case 'ArrowLeft':
          if (!audio.usingFallback) {
            e.preventDefault();
            audio.skipBackward();
          }
          break;
        case 'ArrowRight':
          if (!audio.usingFallback) {
            e.preventDefault();
            audio.skipForward();
          }
          break;
        case '[':
        case ']':
          audio.cyclePlaybackRate();
          break;
        case 'm':
        case 'M':
          audio.toggleMute();
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [audio]);
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const audio = useAudio();
  useAudioShortcuts(audio);

  // Close the mobile drawer and move focus to content on route change.
  useEffect(() => {
    setMobileOpen(false);
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname]);

  const audioActive = Boolean(audio.currentLessonId);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop sidebar (floating, 12px margin) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[var(--sidebar-width)] p-3 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[var(--sidebar-width)] max-w-[85vw] p-3 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="lg:pl-[var(--sidebar-width)]">
        <div className="mx-auto max-w-5xl px-3 pb-24 pt-3 sm:px-5">
          <TopBar onMenuClick={() => setMobileOpen(true)} />
          <main
            id="main-content"
            tabIndex={-1}
            className={audioActive ? 'content-area--audio-active pt-6 outline-none' : 'pt-6 outline-none'}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Audio surfaces (persist across navigation) */}
      <AudioMiniPlayer />
      <AudioPlayer />
      <ListenMode />
    </div>
  );
}
