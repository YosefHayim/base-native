import { theme } from './theme'

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'ghost'
  | 'link'

interface BadgeColors {
  backgroundColor: string
  borderColor: string
  color: string
  textDecorationLine: 'none' | 'underline'
}

export function pickBadgeColors(variant: BadgeVariant): BadgeColors {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: theme.primary,
        borderColor: theme.transparent,
        color: theme.primaryForeground,
        textDecorationLine: 'none',
      }

    case 'secondary':
      return {
        backgroundColor: theme.secondary,
        borderColor: theme.transparent,
        color: theme.secondaryForeground,
        textDecorationLine: 'none',
      }

    case 'destructive':
      return {
        backgroundColor: theme.destructive,
        borderColor: theme.transparent,
        color: theme.destructiveForeground,
        textDecorationLine: 'none',
      }

    case 'outline':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.border,
        color: theme.foreground,
        textDecorationLine: 'none',
      }

    case 'ghost':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.transparent,
        color: theme.foreground,
        textDecorationLine: 'none',
      }

    case 'link':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.transparent,
        color: theme.primary,
        textDecorationLine: 'underline',
      }
  }
}
