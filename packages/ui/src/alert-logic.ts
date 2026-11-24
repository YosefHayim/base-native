import { theme } from './theme'

export type AlertVariant = 'default' | 'destructive'

interface AlertColors {
  backgroundColor: string
  borderColor: string
  titleColor: string
  descriptionColor: string
}

export function pickAlertColors(variant: AlertVariant): AlertColors {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: theme.card,
        borderColor: theme.border,
        titleColor: theme.foreground,
        descriptionColor: theme.mutedForeground,
      }

    case 'destructive':
      return {
        backgroundColor: theme.card,
        borderColor: theme.border,
        titleColor: theme.destructive,
        descriptionColor: theme.destructive,
      }
  }
}
