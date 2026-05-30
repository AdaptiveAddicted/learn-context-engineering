// ============================================================================
// Context Forge — Design System
// ----------------------------------------------------------------------------
// Theme for "Advanced Context Engineering" (advanced / senior-engineer audience).
// A technical, modern dark theme: deep slate canvas, indigo→cyan→emerald
// gradient system, strong glassmorphism, and high-readability code blocks.
//
// This is the single source of truth consumed by the React app. The matching
// CSS custom properties live in ./design-tokens.css (imported once in main).
// Keep the two files in sync — JS tokens drive Framer Motion + JS logic, CSS
// custom properties drive styling.
// ============================================================================

export const theme = {
  name: 'Context Forge',
  mode: 'dark',

  // --------------------------------------------------------------------------
  // Color tokens (mirror of :root custom properties in design-tokens.css)
  // --------------------------------------------------------------------------
  colors: {
    bg: '#070b15',
    surface: '#111726',
    surfaceHover: '#1a2236',
    surfaceRaised: '#161d30',

    primary: '#6366f1',       // indigo — actions, active states
    primaryHover: '#818cf8',
    accent: '#22d3ee',        // cyan — secondary highlights, progress
    accentAlt: '#34d399',     // emerald — success / completion

    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    info: '#38bdf8',

    text: '#e6edf6',
    textSecondary: '#9aa7bd',
    textMuted: '#64748b',

    border: '#1e2638',
    borderStrong: '#2a3450',
    codeBg: '#0b1020',

    // RGB triplets for alpha compositing in CSS/inline styles
    surfaceRgb: '17,23,38',
    bgRgb: '7,11,21',
    primaryRgb: '99,102,241',
    accentRgb: '34,211,238',
    successRgb: '52,211,153',
  },

  // --------------------------------------------------------------------------
  // Gradient system
  // --------------------------------------------------------------------------
  gradients: {
    hero: 'linear-gradient(135deg, #6366f1 0%, #22d3ee 50%, #34d399 100%)',
    heroSoft: 'linear-gradient(135deg, #818cf8 0%, #38bdf8 100%)',
    surface: 'linear-gradient(180deg, rgba(99,102,241,0.06) 0%, transparent 100%)',
    card: 'linear-gradient(135deg, rgba(99,102,241,0.10) 0%, rgba(34,211,238,0.04) 100%)',
    cardHover: 'linear-gradient(135deg, rgba(99,102,241,0.16) 0%, rgba(34,211,238,0.07) 100%)',
    mesh:
      'radial-gradient(ellipse at 18% 30%, rgba(99,102,241,0.16) 0%, transparent 52%),' +
      'radial-gradient(ellipse at 82% 18%, rgba(34,211,238,0.11) 0%, transparent 50%),' +
      'radial-gradient(ellipse at 50% 88%, rgba(52,211,153,0.08) 0%, transparent 55%)',
  },

  // --------------------------------------------------------------------------
  // Glassmorphism
  // --------------------------------------------------------------------------
  glass: {
    bg: 'rgba(17,23,38,0.72)',
    bgSolid: '#111726', // fallback when backdrop-filter unsupported
    blur: '18px',
    border: 'rgba(255,255,255,0.08)',
  },

  // --------------------------------------------------------------------------
  // Glow
  // --------------------------------------------------------------------------
  glow: {
    primary: '0 0 24px rgba(99,102,241,0.32)',
    accent: '0 0 22px rgba(34,211,238,0.24)',
    success: '0 0 22px rgba(52,211,153,0.26)',
  },

  // --------------------------------------------------------------------------
  // Shadow scale
  // --------------------------------------------------------------------------
  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.35)',
    md: '0 4px 14px rgba(0,0,0,0.40)',
    lg: '0 8px 30px rgba(0,0,0,0.45)',
    xl: '0 16px 50px rgba(0,0,0,0.50)',
  },

  // --------------------------------------------------------------------------
  // Spacing scale (rem), 0.5rem base
  // --------------------------------------------------------------------------
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
    '4xl': '6rem',
  },

  radii: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    full: '9999px',
  },

  // --------------------------------------------------------------------------
  // Framer Motion variants & interaction tokens
  // --------------------------------------------------------------------------
  animations: {
    // Page route / lesson transition
    pageTransition: {
      initial: { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -12 },
      transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
    },

    // Staggered scroll reveal for content sections / lists
    stagger: {
      container: {
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: { staggerChildren: 0.08, delayChildren: 0.05 },
        },
      },
      item: {
        hidden: { opacity: 0, y: 18 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        },
      },
    },

    // Hover/tap interaction presets (use with whileHover / whileTap)
    hover: {
      card: {
        whileHover: { y: -2, transition: { type: 'spring', stiffness: 400, damping: 25 } },
        whileTap: { scale: 0.98 },
      },
      navItem: {
        whileHover: { x: 4, transition: { duration: 0.15, ease: 'easeOut' } },
      },
      button: {
        whileHover: { scale: 1.02 },
        whileTap: { scale: 0.97 },
      },
    },

    // Quiz feedback
    feedback: {
      correct: {
        animate: { boxShadow: ['0 0 0 rgba(52,211,153,0)', '0 0 24px rgba(52,211,153,0.5)', '0 0 14px rgba(52,211,153,0.25)'] },
        transition: { duration: 0.6 },
      },
      incorrect: {
        animate: { x: [0, -3, 3, -3, 3, 0] },
        transition: { duration: 0.3 },
      },
    },

    // Celebration
    celebration: {
      confetti: true,
      particleCount: 40,
      spread: 70,
      colors: ['#6366f1', '#22d3ee', '#34d399', '#818cf8'],
    },

    // Spring presets reused across components
    spring: {
      soft: { type: 'spring', stiffness: 300, damping: 30 },
      snappy: { type: 'spring', stiffness: 400, damping: 25 },
    },

    durations: { fast: 0.15, base: 0.25, slow: 0.4, celebrate: 0.6 },
    easing: [0.22, 1, 0.36, 1],
  },

  // --------------------------------------------------------------------------
  // Scroll animation conventions (for IntersectionObserver-driven reveals)
  // --------------------------------------------------------------------------
  scroll: {
    revealThreshold: 0.15,     // % of element visible before reveal fires
    revealRootMargin: '0px 0px -10% 0px',
    staggerDelayMs: 80,        // per-item delay in a staggered group
    once: true,                // reveal once, don't re-hide on scroll up
  },

  // --------------------------------------------------------------------------
  // Audio player spec
  // --------------------------------------------------------------------------
  audio: {
    miniPlayerHeight: 64,        // px (desktop)
    miniPlayerHeightMobile: 72,  // px (mobile, larger touch targets)
    miniPlayerPosition: 'bottom',
    expandedMaxWidth: 500,
    listenModeSwipe: true,
    playButtonSize: 80,          // px (listen mode hero button)
    miniPlayButtonSize: 40,      // px (mini-player)
    expandedPlayButtonSize: 56,  // px (expanded sheet)
    seekBarHeight: 8,            // px (expanded / listen mode)
    miniProgressHeight: 2,       // px (thin bar atop mini-player)
    skipSeconds: 15,             // ±skip amount
    speedOptions: [0.75, 1, 1.25, 1.5, 2],
    defaultSpeed: 1,
    sectionMarkers: true,        // render section dots on the scrubber
    progressFill: 'var(--gradient-hero)',
    playButtonBg: 'var(--gradient-hero)',
    pulseWhilePlaying: true,     // disabled under prefers-reduced-motion
  },

  // --------------------------------------------------------------------------
  // Typography
  // --------------------------------------------------------------------------
  typography: {
    fontDisplay: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'IBM Plex Sans', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace",
    headingGradient: true,
    bodyLineHeight: 1.75,
    bodyFontSize: '1.0625rem', // 17px — comfortable for long technical reading
    measure: '68ch',           // optimal line length for body content
    codeTheme: 'prism-tomorrow',
    scale: {
      hero: '3rem',      // 48px
      h1: '2.25rem',     // 36px
      h2: '1.75rem',     // 28px
      h3: '1.375rem',    // 22px
      h4: '1.125rem',    // 18px
      body: '1.0625rem', // 17px
      small: '0.9375rem',// 15px
      caption: '0.8125rem', // 13px
      code: '0.9375rem', // 15px
    },
    weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  },

  // --------------------------------------------------------------------------
  // Layout
  // --------------------------------------------------------------------------
  layout: {
    sidebar: { width: 288, floating: true, glass: true, margin: 12, radius: 18 },
    content: { maxWidth: 760, centered: true, paddingX: 32 },
    topBar: { height: 64, sticky: true, glass: true },
    breakpoints: { mobile: 640, tablet: 1024, desktop: 1280 },
  },

  // --------------------------------------------------------------------------
  // Component specs — declarative reference for the react-developer.
  // Styling pulls from CSS custom properties; these document intent + states.
  // --------------------------------------------------------------------------
  components: {
    sidebar: {
      style: 'floating-glass',
      activeItem: { leftBorder: '3px solid var(--primary)', glow: 'var(--glow-accent)' },
      completedItem: { icon: 'Check', color: 'var(--success)', animation: 'draw-on' },
      hover: 'translateX(4px) + surface-hover bg',
      mobile: 'full-screen drawer with backdrop',
      sections: ['progressRing', 'moduleList', 'settings'],
    },

    lessonContent: {
      maxWidth: 760,
      headingGradient: true,
      sectionReveal: 'staggered fade-up (IntersectionObserver)',
      paragraphSpacing: '1.5rem',
      blocks: ['prose', 'codeBlock', 'callout', 'diagram', 'objectivesCard', 'takeaways'],
    },

    codeBlock: {
      frame: 'glass, rounded-xl',
      topBar: { left: 'language badge', center: 'filename (optional)', right: 'copy button' },
      lineNumbers: true,
      lineNumberColor: 'var(--text-muted)',
      hover: 'box-shadow: var(--glow-primary)',
      copyFeedback: 'Copy → Check icon, reset 2s',
      tabs: true, // multi-file examples (OSS vs Microsoft variants)
      theme: 'prism-tomorrow',
    },

    callout: {
      // Color-coded informational blocks. Each: tinted bg, left accent bar, icon.
      variants: {
        note: { color: 'var(--info)', icon: 'Info' },
        tip: { color: 'var(--accent)', icon: 'Lightbulb' },
        warning: { color: 'var(--warning)', icon: 'AlertCircle' },
        important: { color: 'var(--primary)', icon: 'Sparkles' },
        pitfall: { color: 'var(--error)', icon: 'AlertCircle' },
        microsoft: { color: '#38bdf8', icon: 'Cloud', label: 'Microsoft stack' },
        oss: { color: 'var(--success)', icon: 'Package', label: 'Open source' },
      },
      style: 'glass tint + 3px left accent bar + rounded-lg',
    },

    objectivesCard: {
      style: 'gradient-card glass, rounded-2xl',
      bullets: 'Target icon, accent color',
    },

    quiz: {
      container: 'glass + gradient-card, rounded-2xl',
      option: {
        idle: 'glass card, border var(--border)',
        hover: 'translateY(-2px) + glow + border var(--primary)',
        selected: 'border var(--primary) + primary tint',
        correct: 'border var(--success) + check draw-on + particle burst + explanation slide-down',
        incorrect: 'shake 3px/300ms + red border flash + encouragement',
      },
      scoreReveal: 'animated counter + grade ring',
      codingChallenge: 'mono editor block + run/check, glass-framed',
    },

    progress: {
      overallRing: {
        svg: true,
        stroke: 'var(--gradient-hero)',
        animation: 'stroke-dashoffset 800ms ease-out + number counter',
      },
      moduleBar: {
        fill: 'var(--gradient-hero)',
        animation: 'width 600ms ease-out + shine sweep',
      },
      lessonDot: 'draw-on check (done) | pulsing dot (in-progress)',
      celebration: 'confetti burst + badge fly-in',
    },

    moduleHero: {
      style: 'gradient-card + glass overlay, rounded-2xl',
      decorativeIcon: 'floating top-right, subtle',
      hover: 'lift 4px + glow',
      completed: 'success border + shimmer',
    },

    topBar: {
      style: 'sticky glass',
      contents: ['breadcrumb', 'integratedProgressBar', 'audioToggle', 'themeToggle'],
      audioToggle: { icon: 'Headphones', activeState: 'gentle pulse', availableBadge: 'dot' },
    },

    audioMiniPlayer: {
      style: 'fixed bottom, full-width glass',
      zones: ['lessonInfo (left)', 'transport controls (center)', 'speed + expand (right)'],
      topProgress: '2px gradient bar',
      enter: 'slide up 300ms spring',
      exit: 'slide down 200ms ease-out',
    },

    audioExpanded: {
      style: 'glass sheet, max-width 500px, centered',
      controls: ['large seek bar (8px, gradient)', 'play/pause 56px', '±15s skip', 'volume', 'speed pills'],
      sectionIndicator: 'current section name, crossfade on change',
      seekBar: { markers: 'section dots', thumbGrowOnHover: true },
    },

    listenMode: {
      style: 'full-screen, solid bg + mesh (no glass)',
      hero: 'gradient album card + lesson icon',
      playButton: '80px gradient circle',
      stack: ['title', 'module', 'progress', 'controls', 'keyTakeaways'],
      swipe: 'left/right prev/next (drag gesture)',
    },
  },

  // --------------------------------------------------------------------------
  // Accessibility — WCAG 2.1 AA
  // --------------------------------------------------------------------------
  a11y: {
    minContrastBody: 4.5,
    minContrastLarge: 3,
    focusRing: '2px solid var(--primary)',
    focusRingOffset: '2px',
    keyboardNav: true,
    skipLinks: true,
    ariaLabels: 'required on all interactive components',
    glassSolidFallback: true, // solid bg fallback to preserve text contrast
    reducedMotion: {
      honorPreference: true,
      disable: ['confetti', 'playButtonPulse', 'shineSweep', 'meshAnimation', 'shake'],
      replaceWith: 'instant or simple opacity fade',
    },
    audioControls: 'full keyboard control + ARIA for transport, seek, speed',
  },
};

// Convenience named exports
export const { colors, gradients, glass, glow, animations, audio, typography, layout } = theme;

export default theme;
