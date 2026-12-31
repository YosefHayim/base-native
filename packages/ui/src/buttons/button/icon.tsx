import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useDesign } from '../../design/design-provider'
import { LockSign } from '../lock-sign'
import type { ButtonPlate } from '../press-movements/press-movement'

interface ButtonIconProps {
  icon: ReactNode
  plate: ButtonPlate
  // The color has run out of the plate under it.
  isDrained: boolean
  // A lock takes its place, on a button that says why it is disabled.
  saysWhyDisabled: boolean
  // For an icon that was made for a colored plate.
  isOnColoredPlate: boolean
}

// The icon before the label. The color of an icon can't change with the plate,
// so on a drained button it gets paler, or a lock stands in for it.
export function ButtonIcon({
  icon,
  plate,
  isDrained,
  saysWhyDisabled,
  isOnColoredPlate,
}: ButtonIconProps) {
  const { disabledOpacity, mutedForeground } = useDesign()

  // An icon made for the colored plate can't be seen on the empty one.
  if (saysWhyDisabled || (isDrained && isOnColoredPlate)) {
    let lockColor = plate.labelColor

    if (isDrained) {
      lockColor = mutedForeground
    }

    return (
      <View>
        <View style={styles.hiddenIcon}>{icon}</View>
        <View style={styles.lock}>
          <LockSign color={lockColor} buttonHeight={plate.height} />
        </View>
      </View>
    )
  }

  if (isDrained) {
    return <View style={{ opacity: disabledOpacity }}>{icon}</View>
  }

  return icon
}

const styles = StyleSheet.create({
  hiddenIcon: {
    opacity: 0,
  },
  lock: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
