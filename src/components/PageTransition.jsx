import { useEffect } from 'react';
import { motion } from 'framer-motion';

const PAGE_VARIANTS = {
  initial: {
    opacity: 0,
    x: 36,
    scale: 0.988,
  },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    x: -28,
    scale: 0.992,
    transition: {
      duration: 0.22,
      ease: [0.4, 0, 1, 1],
    },
  },
};

export default function PageTransition({ title, description, children }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (title) {
      document.title = `${title} | CNS Portfolio`;
    }
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', description);
      }
    }
  }, [title, description]);

  return (
    <motion.main
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-[calc(100vh-4rem)] pt-20 pb-20 will-change-transform"
    >
      {children}
    </motion.main>
  );
}
