// How an alert works. How it looks is in alert.tsx.
import { createContext, type ReactNode, useContext } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'

export type AlertVariant = 'default' | 'destructive'

export interface AlertProps {
  children: ReactNode
  // Buttons of a floating alert or a banner. Both labels are needed.
  confirmLabel?: string | null
  closeLabel?: string | null
  layout?: 'stacked' | 'floating' | 'banner'
  onConfirm?: (() => void) | null
  onClose?: (() => void) | null
  style?: StyleProp<ViewStyle>
  variant?: AlertVariant
  entrance?: EntrancePreset
}

interface AlertBoxProps {
  variant: AlertVariant
  entrance: EntrancePreset | undefined
  place: StyleProp<ViewStyle>
  children: ReactNode
}

interface AlertSurfaceProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// A View does not pass color down to its text.
const SharedAlertVariant = createContext<AlertVariant>('default')

export function AlertBox({
  variant,
  entrance,
  place,
  children,
}: AlertBoxProps) {
  return (
    <Entrance preset={entrance} style={place}>
      <SharedAlertVariant value={variant}>{children}</SharedAlertVariant>
    </Entrance>
  )
}

export function AlertSurface({ style, children }: AlertSurfaceProps) {
  return (
    <View accessibilityRole="alert" style={style}>
      {children}
    </View>
  )
}

// Which kind the alert around a title or description is.
export function useAlertVariant() {
  return useContext(SharedAlertVariant)
}
