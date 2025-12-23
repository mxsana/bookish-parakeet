
import { ThemeColors, Theme } from './types';

export const THEMES: Record<Theme, ThemeColors> = {
  blue: {
    primary: 'bg-blue-600',
    secondary: 'text-blue-600',
    accent: 'border-blue-200',
    header: 'bg-blue-900',
  },
  green: {
    primary: 'bg-emerald-600',
    secondary: 'text-emerald-600',
    accent: 'border-emerald-200',
    header: 'bg-emerald-900',
  },
  orange: {
    primary: 'bg-orange-600',
    secondary: 'text-orange-600',
    accent: 'border-orange-200',
    header: 'bg-orange-900',
  },
  dark: {
    primary: 'bg-gray-800',
    secondary: 'text-gray-400',
    accent: 'border-gray-700',
    header: 'bg-black',
  },
};
