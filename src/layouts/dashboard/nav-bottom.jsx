import { m, AnimatePresence, useReducedMotion } from 'framer-motion';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';

import { useActiveLink } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { varAlpha, stylesMode } from 'src/theme/styles';

import { EASE } from 'src/components/animate/ease';
import { Iconify } from 'src/components/iconify';

const MAX_ITEMS = 5;

const fadeInto = (channel) => `linear-gradient(to top, ${varAlpha(channel, 1)} 30%, ${varAlpha(channel, 0)})`;

/** Phone navigation. Only the current page shows its name. With more pages than fit, the last slot opens the full menu. */
export function NavBottom({ data, onOpenMenu }) {
  const items = data.flatMap((group) => group.items);
  const hasMore = items.length > MAX_ITEMS;
  const visibleItems = hasMore ? items.slice(0, MAX_ITEMS - 1) : items;

  return (
    <Box
      sx={{
        left: 0,
        right: 0,
        bottom: 0,
        px: 1.5,
        pt: 3,
        position: 'fixed',
        zIndex: 'appBar',
        pointerEvents: 'none',
        display: { xs: 'block', sm: 'none' },
        pb: 'calc(12px + env(safe-area-inset-bottom))',
        background: (theme) => fadeInto(theme.vars.palette.background.neutralChannel),
        [stylesMode.dark]: { background: (theme) => fadeInto(theme.vars.palette.background.defaultChannel) },
      }}
    >
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          p: 0.75,
          mx: 'auto',
          maxWidth: 400,
          display: 'flex',
          borderRadius: 3.5,
          pointerEvents: 'auto',
          justifyContent: 'space-between',
          bgcolor: 'background.paper',
          border: (theme) => `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)}`,
          boxShadow: (theme) => theme.customShadows.z12,
        }}
      >
        {visibleItems.map((item) => (
          <NavBottomLink key={item.path} item={item} />
        ))}
        {hasMore && <NavBottomButton title="More" icon={<Iconify icon="solar:hamburger-menu-linear" />} onClick={onOpenMenu} />}
      </Box>
    </Box>
  );
}

function NavBottomLink({ item }) {
  const isActive = useActiveLink(item.path, !!item.deepMatch);
  const icon = item.barIcon ? <Iconify icon={`${item.barIcon}-${isActive ? 'bold' : 'linear'}`} /> : item.icon;

  return <NavBottomButton component={RouterLink} href={item.path} title={item.title} icon={icon} isActive={isActive} />;
}

function NavBottomButton({ title, icon, isActive = false, ...other }) {
  const reduceMotion = useReducedMotion();

  return (
    <ButtonBase
      disableRipple
      aria-label={title}
      aria-current={isActive ? 'page' : undefined}
      sx={{
        height: 44,
        flexShrink: 0,
        borderRadius: 2.75,
        px: 'clamp(9px, 2.9vw, 14px)',
        color: 'text.secondary',
        transition: (theme) => theme.transitions.create(['color', 'background-color', 'transform'], { duration: 240 }),
        '& > svg, & > .component-iconify': { width: 22, height: 22, flexShrink: 0 },
        '&:active': { transform: 'scale(0.94)' },
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
        ...(isActive && {
          color: 'primary.main',
          bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.1),
          [stylesMode.dark]: { color: 'primary.light', bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.24) },
        }),
      }}
      {...other}
    >
      {icon}
      <AnimatePresence initial={false}>
        {isActive && (
          <Box
            component={m.span}
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
            sx={{ overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 12.5, fontWeight: 700, lineHeight: '20px' }}
          >
            <Box component="span" sx={{ pl: 0.75 }}>
              {title}
            </Box>
          </Box>
        )}
      </AnimatePresence>
    </ButtonBase>
  );
}
