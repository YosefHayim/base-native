import { isValidElement, type ReactNode } from 'react'
import { type ImageProps, Platform, StyleSheet, View } from 'react-native'
import { useDesign } from '../../design/design-provider'
import type { ButtonPlate } from '../press-movements/press-movement'

interface LockSignProps {
  color: string
  buttonHeight: number
}

type LabelProps = Pick<ImageProps, 'aria-label' | 'accessibilityLabel' | 'alt'>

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

// A browser reads the drawing of an app aloud as an image without a name. The
// words of the button say it all, so there the icon is passed over, unless the
// app gave it a label. A phone reads only the words anyway.
export function UnreadIcon({ children }: { children: ReactNode }) {
  if (Platform.OS != 'web' || hasLabel(children)) {
    return children
  }

  return (
    <View aria-hidden={true} style={styles.withoutBox}>
      {children}
    </View>
  )
}

function hasLabel(icon: ReactNode): boolean {
  if (isValidElement<LabelProps>(icon) == false) {
    return false
  }

  const { 'aria-label': label, accessibilityLabel, alt } = icon.props

  return label != null || accessibilityLabel != null || alt != null
}

// Drawn from plain views, so a button needs no drawing library for it.
function LockSign({ color, buttonHeight }: LockSignProps) {
  const side = Math.max(Math.round(buttonHeight * 0.41), 14)
  const unit = side / 18
  const line = 1.5 * unit

  return (
    <View aria-hidden={true} style={{ width: side, height: side }}>
      <View
        style={[
          styles.lockHoop,
          {
            top: 2 * unit,
            left: 5.25 * unit,
            width: 7.5 * unit,
            height: 7 * unit,
            borderColor: color,
            borderWidth: line,
            borderTopLeftRadius: 3.75 * unit,
            borderTopRightRadius: 3.75 * unit,
          },
        ]}
      />
      <View
        style={[
          styles.lockBody,
          {
            top: 7.25 * unit,
            left: 3 * unit,
            width: 12 * unit,
            height: 8.5 * unit,
            borderColor: color,
            borderWidth: line,
            borderRadius: 2.5 * unit,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  // The icon stands as if this view weren't there.
  withoutBox: {
    display: 'contents',
  },
  hiddenIcon: {
    opacity: 0,
  },
  lock: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockHoop: {
    position: 'absolute',
    borderBottomWidth: 0,
  },
  lockBody: {
    position: 'absolute',
  },
})
