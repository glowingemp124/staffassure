import { setFont, pxToRem, responsiveFontSizes } from '../styles/utils';

// ----------------------------------------------------------------------

export const defaultFont = 'Manrope';

export const primaryFont = setFont(defaultFont);

export const secondaryFont = primaryFont;

// ----------------------------------------------------------------------

const onPhone = (size) => ({ '@media (max-width: 599.95px)': { fontSize: pxToRem(size) } });

export const typography = {
  fontFamily: primaryFont,
  fontSecondaryFamily: secondaryFont,
  fontWeightLight: '300',
  fontWeightRegular: '400',
  fontWeightMedium: '500',
  fontWeightSemiBold: '600',
  fontWeightBold: '700',
  h1: {
    fontWeight: 800,
    letterSpacing: '-0.03em',
    lineHeight: 80 / 64,
    fontSize: pxToRem(40),
    fontFamily: secondaryFont,
    ...responsiveFontSizes({ sm: 52, md: 58, lg: 64 }),
    ...onPhone(32),
  },
  h2: {
    fontWeight: 800,
    letterSpacing: '-0.025em',
    lineHeight: 64 / 48,
    fontSize: pxToRem(32),
    fontFamily: secondaryFont,
    ...responsiveFontSizes({ sm: 40, md: 44, lg: 48 }),
    ...onPhone(26),
  },
  h3: {
    fontWeight: 700,
    letterSpacing: '-0.02em',
    lineHeight: 1.5,
    fontSize: pxToRem(24),
    fontFamily: secondaryFont,
    ...responsiveFontSizes({ sm: 26, md: 30, lg: 32 }),
    ...onPhone(20),
  },
  h4: {
    fontWeight: 700,
    letterSpacing: '-0.015em',
    lineHeight: 1.5,
    fontSize: pxToRem(20),
    ...responsiveFontSizes({ sm: 20, md: 24, lg: 24 }),
    ...onPhone(18),
  },
  h5: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(18),
    ...responsiveFontSizes({ sm: 19, md: 20, lg: 20 }),
    ...onPhone(16),
  },
  h6: {
    fontWeight: 600,
    lineHeight: 28 / 18,
    fontSize: pxToRem(17),
    ...responsiveFontSizes({ sm: 18, md: 18, lg: 18 }),
    ...onPhone(15),
  },
  subtitle1: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
    ...onPhone(14),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
    ...onPhone(13),
  },
  body1: {
    lineHeight: 1.5,
    fontSize: pxToRem(16),
    ...onPhone(14),
  },
  body2: {
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
    ...onPhone(13),
  },
  caption: {
    lineHeight: 1.5,
    fontSize: pxToRem(12),
    ...onPhone(11.5),
  },
  overline: {
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: pxToRem(12),
    textTransform: 'uppercase',
    ...onPhone(11),
  },
  button: {
    fontWeight: 700,
    lineHeight: 24 / 14,
    fontSize: pxToRem(14),
    textTransform: 'unset',
    ...onPhone(13),
  },
};
