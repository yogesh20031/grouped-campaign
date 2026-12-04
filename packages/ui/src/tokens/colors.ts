/**
 * Design System Color Tokens
 *
 * This file contains all the color definitions for the design system.
 * To update brand colors, simply replace the hex values here.
 * All colors use hex format for easy updating and readability.
 */

/**
 * Brand Colors
 * These are your primary brand colors that should be replaced when you get new brand guidelines
 */
export const brandColors = {
  // Primary brand color - main interactive elements
  primary: {
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e5e5e5",
    300: "#d4d4d4",
    400: "#a3a3a3",
    500: "#737373", // Lighter variant
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#1a1a1a", // Main brand color (DEFAULT)
    950: "#0a0a0a",
    DEFAULT: "#1a1a1a", // Main brand color
  },

  // Secondary brand color - supporting elements
  secondary: {
    50: "#fafafa",
    100: "#f5f5f5", // Main secondary (DEFAULT)
    200: "#e5e5e5",
    300: "#d4d4d4",
    400: "#a3a3a3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0a0a0a",
    DEFAULT: "#f5f5f5",
  },
} as const;

/**
 * Semantic Colors
 * These colors communicate meaning and status
 */
export const semanticColors = {
  // Success - positive actions, confirmations
  success: {
    50: "#f0fdf4",
    100: "#dcfce7",
    200: "#bbf7d0",
    300: "#86efac",
    400: "#4ade80",
    500: "#22c55e", // DEFAULT
    600: "#16a34a",
    700: "#15803d",
    800: "#166534",
    900: "#14532d",
    950: "#052e16",
    DEFAULT: "#22c55e",
    foreground: "#ffffff", // Text on success background
  },

  // Warning - caution, important notices
  warning: {
    50: "#fffbeb",
    100: "#fef3c7",
    200: "#fde68a",
    300: "#fcd34d",
    400: "#fbbf24",
    500: "#f59e0b", // DEFAULT
    600: "#d97706",
    700: "#b45309",
    800: "#92400e",
    900: "#78350f",
    950: "#451a03",
    DEFAULT: "#f59e0b",
    foreground: "#ffffff", // Text on warning background
  },

  // Error/Destructive - errors, dangerous actions
  error: {
    50: "#fef2f2",
    100: "#fee2e2",
    200: "#fecaca",
    300: "#fca5a5",
    400: "#f87171",
    500: "#ef4444", // DEFAULT
    600: "#dc2626",
    700: "#b91c1c",
    800: "#991b1b",
    900: "#7f1d1d",
    950: "#450a0a",
    DEFAULT: "#ef4444",
    foreground: "#ffffff", // Text on error background
  },

  // Info - informational messages
  info: {
    50: "#eff6ff",
    100: "#dbeafe",
    200: "#bfdbfe",
    300: "#93c5fd",
    400: "#60a5fa",
    500: "#3b82f6", // DEFAULT
    600: "#2563eb",
    700: "#1d4ed8",
    800: "#1e40af",
    900: "#1e3a8a",
    950: "#172554",
    DEFAULT: "#3b82f6",
    foreground: "#ffffff", // Text on info background
  },
} as const;

/**
 * Neutral Colors
 * Grayscale colors for backgrounds, borders, text
 */
export const neutralColors = {
  white: "#ffffff",
  black: "#000000",

  // Gray scale (50-950)
  gray: {
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e5e5e5",
    300: "#d4d4d4",
    400: "#a3a3a3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0a0a0a",
  },
} as const;

/**
 * UI Color Tokens
 * These map to actual UI elements and automatically support light/dark themes
 */
export const lightTheme = {
  background: neutralColors.white,
  foreground: neutralColors.gray[900],

  card: neutralColors.white,
  "card-foreground": neutralColors.gray[900],

  popover: neutralColors.white,
  "popover-foreground": neutralColors.gray[900],

  primary: brandColors.primary.DEFAULT,
  "primary-foreground": neutralColors.gray[50],

  secondary: neutralColors.gray[100],
  "secondary-foreground": brandColors.primary.DEFAULT,

  muted: neutralColors.gray[100],
  "muted-foreground": neutralColors.gray[500],

  accent: neutralColors.gray[100],
  "accent-foreground": brandColors.primary.DEFAULT,

  destructive: semanticColors.error.DEFAULT,
  "destructive-foreground": semanticColors.error.foreground,

  success: semanticColors.success.DEFAULT,
  "success-foreground": semanticColors.success.foreground,

  warning: semanticColors.warning.DEFAULT,
  "warning-foreground": semanticColors.warning.foreground,

  info: semanticColors.info.DEFAULT,
  "info-foreground": semanticColors.info.foreground,

  border: neutralColors.gray[200],
  input: neutralColors.gray[200],
  ring: neutralColors.gray[400],

  // Chart colors for data visualization
  "chart-1": "#f97316", // Orange
  "chart-2": "#14b8a6", // Teal
  "chart-3": "#6366f1", // Indigo
  "chart-4": "#84cc16", // Lime
  "chart-5": "#f43f5e", // Rose
} as const;

export const darkTheme = {
  background: neutralColors.gray[900],
  foreground: neutralColors.gray[50],

  card: "#1E1D30",
  "card-foreground": neutralColors.gray[50],

  popover: neutralColors.gray[800],
  "popover-foreground": neutralColors.gray[50],

  primary: neutralColors.gray[200],
  "primary-foreground": neutralColors.gray[800],

  secondary: neutralColors.gray[700],
  "secondary-foreground": neutralColors.gray[50],

  muted: neutralColors.gray[700],
  "muted-foreground": neutralColors.gray[400],

  accent: neutralColors.gray[700],
  "accent-foreground": neutralColors.gray[50],

  destructive: semanticColors.error[300],
  "destructive-foreground": neutralColors.gray[50],

  success: semanticColors.success.DEFAULT,
  "success-foreground": neutralColors.gray[900],

  warning: semanticColors.warning.DEFAULT,
  "warning-foreground": neutralColors.gray[900],

  info: semanticColors.info.DEFAULT,
  "info-foreground": neutralColors.gray[900],

  border: `${neutralColors.white}26`, // white with 15% opacity
  input: `${neutralColors.white}26`, // white with 15% opacity
  ring: neutralColors.gray[500],

  // Subtle surface / icon - Dark Theme
  "surface-subtle": "#171717",
  "icon-subtle": "#d9d9d9",
  "icon-subtle-foreground": "#171717",

  // Chart colors for data visualization (adjusted for dark mode)
  "chart-1": "#8b5cf6", // Purple
  "chart-2": "#10b981", // Emerald
  "chart-3": "#f59e0b", // Amber
  "chart-4": "#ec4899", // Pink
  "chart-5": "#f97316", // Orange
} as const;

/**
 * Sidebar specific colors
 */
export const sidebarLightTheme = {
  sidebar: neutralColors.gray[50],
  "sidebar-foreground": neutralColors.gray[900],
  "sidebar-primary": brandColors.primary.DEFAULT,
  "sidebar-primary-foreground": neutralColors.gray[50],
  "sidebar-accent": neutralColors.gray[100],
  "sidebar-accent-foreground": brandColors.primary.DEFAULT,
  "sidebar-border": neutralColors.gray[200],
  "sidebar-ring": neutralColors.gray[400],
} as const;

export const sidebarDarkTheme = {
  sidebar: neutralColors.gray[800],
  "sidebar-foreground": neutralColors.gray[50],
  "sidebar-primary": "#8b5cf6", // Purple for dark mode
  "sidebar-primary-foreground": neutralColors.gray[50],
  "sidebar-accent": neutralColors.gray[700],
  "sidebar-accent-foreground": neutralColors.gray[50],
  "sidebar-border": `${neutralColors.white}26`,
  "sidebar-ring": neutralColors.gray[500],
} as const;

/**
 * Export all color tokens
 */
export const colorTokens = {
  brand: brandColors,
  semantic: semanticColors,
  neutral: neutralColors,
  light: { ...lightTheme, ...sidebarLightTheme },
  dark: { ...darkTheme, ...sidebarDarkTheme },
} as const;

// Type exports for TypeScript
export type BrandColors = typeof brandColors;
export type SemanticColors = typeof semanticColors;
export type NeutralColors = typeof neutralColors;
export type LightTheme = typeof lightTheme;
export type DarkTheme = typeof darkTheme;
export type ColorTokens = typeof colorTokens;
