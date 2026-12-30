import { flushSync } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';

import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

export function ThemeToggle({ sx, ...other }) {
  const { mode, setMode } = useColorScheme();
  const { onUpdateField } = useSettingsContext();

  const isDark = mode === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const applyNextMode = () => {
    const nextMode = isDark ? 'light' : 'dark';
    setMode(nextMode);
    onUpdateField('colorScheme', nextMode);
  };

  const handleToggle = async (event) => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || isReduced) {
      applyNextMode();
      return;
    }

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => flushSync(applyNextMode));

    try {
      await transition.ready;
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    } catch {
      transition.skipTransition();
    }
  };

  return (
    <IconButton aria-label={label} onClick={handleToggle} sx={{ width: 40, height: 40, ...sx }} {...other}>
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={isDark ? 'sun' : 'moon'}
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{ display: 'inline-flex' }}
        >
          <Iconify icon={isDark ? 'solar:sun-bold-duotone' : 'solar:moon-bold-duotone'} width={24} sx={{ ...(isDark && { color: 'warning.main' }) }} />
        </m.span>
      </AnimatePresence>
    </IconButton>
  );
}
