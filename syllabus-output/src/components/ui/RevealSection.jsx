import { motion } from 'framer-motion';
import useScrollReveal from '../../hooks/useScrollReveal.js';

/**
 * Fades + lifts its children into view on scroll. `index` drives an 80ms
 * stagger between sibling sections (per the design spec).
 */
export default function RevealSection({ children, index = 0, className }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
