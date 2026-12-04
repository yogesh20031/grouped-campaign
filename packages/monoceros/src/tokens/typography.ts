/**
 * Design System Typography Tokens
 *
 * This file contains all the typography definitions for the design system.
 * To update typography styles, simply modify the values here and they will
 * automatically propagate throughout the entire application.
 *
 * Based on Tailwind CSS v4 typography system with enhancements for design consistency.
 */

/**
 * Font Families
 * Define your primary typefaces here
 */
export const fontFamilies = {
  // Sans-serif fonts - for UI and body text (Poppins as primary)
  sans: [
    '"Poppins"',
    "ui-sans-serif",
    "system-ui",
    "sans-serif",
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Segoe UI Symbol"',
    '"Noto Color Emoji"',
  ],

  // Serif fonts - for headings or body text when needed
  serif: [
    "ui-serif",
    "Georgia",
    "Cambria",
    '"Times New Roman"',
    "Times",
    "serif",
  ],

  // Monospace fonts - for code and technical content
  mono: [
    "ui-monospace",
    "SFMono-Regular",
    '"SF Mono"',
    "Consolas",
    '"Liberation Mono"',
    "Menlo",
    "monospace",
  ],

  // Default font family for the design system (now Poppins)
  DEFAULT: '"Poppins", ui-sans-serif, system-ui, sans-serif',
} as const;

/**
 * Font Sizes
 * Based on Tailwind's type scale with additional options
 */
export const fontSizes = {
  xs: {
    fontSize: "0.75rem", // 12px
    lineHeight: "1rem", // 16px
  },
  sm: {
    fontSize: "0.875rem", // 14px
    lineHeight: "1.25rem", // 20px
  },
  base: {
    fontSize: "1rem", // 16px
    lineHeight: "1.5rem", // 24px
  },
  lg: {
    fontSize: "1.125rem", // 18px
    lineHeight: "1.75rem", // 28px
  },
  xl: {
    fontSize: "1.25rem", // 20px
    lineHeight: "1.75rem", // 28px
  },
  "2xl": {
    fontSize: "1.5rem", // 24px
    lineHeight: "2rem", // 32px
  },
  "3xl": {
    fontSize: "1.875rem", // 30px
    lineHeight: "2.25rem", // 36px
  },
  "4xl": {
    fontSize: "2.25rem", // 36px
    lineHeight: "2.5rem", // 40px
  },
  "5xl": {
    fontSize: "3rem", // 48px
    lineHeight: "1", // tight
  },
  "6xl": {
    fontSize: "3.75rem", // 60px
    lineHeight: "1", // tight
  },
  "7xl": {
    fontSize: "4.5rem", // 72px
    lineHeight: "1", // tight
  },
  "8xl": {
    fontSize: "6rem", // 96px
    lineHeight: "1", // tight
  },
  "9xl": {
    fontSize: "8rem", // 128px
    lineHeight: "1", // tight
  },
} as const;

/**
 * Font Weights
 * Standard font weight scale
 */
export const fontWeights = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
  DEFAULT: "400", // normal
} as const;

/**
 * Line Heights
 * For fine-tuning text spacing
 */
export const lineHeights = {
  none: "1",
  tight: "1.25",
  snug: "1.375",
  normal: "1.5",
  relaxed: "1.625",
  loose: "2",
  3: ".75rem", // 12px
  4: "1rem", // 16px
  5: "1.25rem", // 20px
  6: "1.5rem", // 24px
  7: "1.75rem", // 28px
  8: "2rem", // 32px
  9: "2.25rem", // 36px
  10: "2.5rem", // 40px
} as const;

/**
 * Letter Spacing
 * For adjusting character spacing
 */
export const letterSpacing = {
  tighter: "-0.05em",
  tight: "-0.025em",
  normal: "0em",
  wide: "0.025em",
  wider: "0.05em",
  widest: "0.1em",
} as const;

/**
 * Heading Scale
 * Predefined heading styles for consistency
 */
export const headings = {
  h1: {
    fontSize: "2rem", // 32px - Custom size for h1
    lineHeight: "2.5rem", // 40px - Maintains good readability
    fontWeight: fontWeights.light, // 300 - Light weight
    letterSpacing: letterSpacing.tight,
  },
  h2: {
    fontSize: "1rem", // 16px - Custom size for h2
    lineHeight: "1.5rem", // 24px - Maintains good readability
    fontWeight: fontWeights.medium, // 500 - Medium weight
    letterSpacing: letterSpacing.tight,
  },
  h3: {
    fontSize: fontSizes["2xl"].fontSize,
    lineHeight: fontSizes["2xl"].lineHeight,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacing.tight,
  },
  h4: {
    fontSize: fontSizes.xl.fontSize,
    lineHeight: fontSizes.xl.lineHeight,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacing.normal,
  },
  h5: {
    fontSize: fontSizes.lg.fontSize,
    lineHeight: fontSizes.lg.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.normal,
  },
  h6: {
    fontSize: fontSizes.base.fontSize,
    lineHeight: fontSizes.base.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.normal,
  },
} as const;

/**
 * Body Text Scale
 * Predefined body text styles
 */
export const bodyText = {
  large: {
    fontSize: fontSizes.lg.fontSize,
    lineHeight: fontSizes.lg.lineHeight,
    fontWeight: fontWeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  default: {
    fontSize: "0.875rem", // 14px - Custom size for default p tag
    lineHeight: "1.25rem", // 20px - Maintains good readability
    fontWeight: fontWeights.normal, // 400 - Normal weight
    letterSpacing: letterSpacing.normal,
  },
  small: {
    fontSize: fontSizes.sm.fontSize,
    lineHeight: fontSizes.sm.lineHeight,
    fontWeight: fontWeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  xs: {
    fontSize: fontSizes.xs.fontSize,
    lineHeight: fontSizes.xs.lineHeight,
    fontWeight: fontWeights.normal,
    letterSpacing: letterSpacing.normal,
  },
} as const;

/**
 * Caption and Supporting Text
 * For labels, captions, and secondary text
 */
export const supportingText = {
  caption: {
    fontSize: fontSizes.xs.fontSize,
    lineHeight: fontSizes.xs.lineHeight,
    fontWeight: fontWeights.normal,
    letterSpacing: letterSpacing.wide,
  },
  overline: {
    fontSize: fontSizes.xs.fontSize,
    lineHeight: fontSizes.xs.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.widest,
    textTransform: "uppercase" as const,
  },
  label: {
    fontSize: fontSizes.sm.fontSize,
    lineHeight: fontSizes.sm.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.normal,
  },
} as const;

/**
 * Display Text
 * For large promotional or hero text
 */
export const displayText = {
  small: {
    fontSize: fontSizes["5xl"].fontSize,
    lineHeight: fontSizes["5xl"].lineHeight,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacing.tight,
  },
  medium: {
    fontSize: fontSizes["6xl"].fontSize,
    lineHeight: fontSizes["6xl"].lineHeight,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacing.tighter,
  },
  large: {
    fontSize: fontSizes["7xl"].fontSize,
    lineHeight: fontSizes["7xl"].lineHeight,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacing.tighter,
  },
  xl: {
    fontSize: fontSizes["8xl"].fontSize,
    lineHeight: fontSizes["8xl"].lineHeight,
    fontWeight: fontWeights.black,
    letterSpacing: letterSpacing.tighter,
  },
  "2xl": {
    fontSize: fontSizes["9xl"].fontSize,
    lineHeight: fontSizes["9xl"].lineHeight,
    fontWeight: fontWeights.black,
    letterSpacing: letterSpacing.tighter,
  },
} as const;

/**
 * Utility Text Styles
 * Common text patterns used throughout the design system
 */
export const textStyles = {
  // Navigation and menu items
  "nav-item": {
    fontSize: fontSizes.sm.fontSize,
    lineHeight: fontSizes.sm.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.normal,
  },

  // Button text
  button: {
    fontSize: fontSizes.sm.fontSize,
    lineHeight: fontSizes.sm.lineHeight,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacing.normal,
  },

  // Form inputs
  input: {
    fontSize: fontSizes.base.fontSize,
    lineHeight: fontSizes.base.lineHeight,
    fontWeight: fontWeights.normal,
    letterSpacing: letterSpacing.normal,
  },

  // Code and monospace
  code: {
    fontSize: fontSizes.sm.fontSize,
    lineHeight: fontSizes.sm.lineHeight,
    fontWeight: fontWeights.normal,
    fontFamily: fontFamilies.mono.join(", "),
    letterSpacing: letterSpacing.normal,
  },

  // Inline code
  "code-inline": {
    fontSize: "0.875em", // Relative to parent
    lineHeight: "inherit",
    fontWeight: fontWeights.medium,
    fontFamily: fontFamilies.mono.join(", "),
    letterSpacing: letterSpacing.normal,
  },
} as const;

/**
 * Export all typography tokens
 */
export const typographyTokens = {
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  letterSpacing,
  headings,
  bodyText,
  supportingText,
  displayText,
  textStyles,
} as const;

// Type exports for TypeScript
export type FontFamilies = typeof fontFamilies;
export type FontSizes = typeof fontSizes;
export type FontWeights = typeof fontWeights;
export type LineHeights = typeof lineHeights;
export type LetterSpacing = typeof letterSpacing;
export type Headings = typeof headings;
export type BodyText = typeof bodyText;
export type SupportingText = typeof supportingText;
export type DisplayText = typeof displayText;
export type TextStyles = typeof textStyles;
export type TypographyTokens = typeof typographyTokens;
