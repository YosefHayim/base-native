import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon'
import { CloseIcon } from '../icons/single/close-glyph'
import { Text } from '../words-and-labels/text'
import {
  type SelectionBarAction,
  SelectionBarActions,
  SelectionBarBox,
  SelectionBarClear,
  SelectionBarCount,
  type SelectionBarProps,
} from './selection-bar-parts'

export type { SelectionBarAction } from './selection-bar-parts'
export { englishWords } from './selection-bar-words'

export function SelectionBar(settings: SelectionBarProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function showAction(action: SelectionBarAction) {
    let iconInk = design.foreground

    // Only the icon is red: small red words are hard to read on a dark tile.
    if (action.variant == 'destructive') {
      iconInk = design.destructiveInk
    }

    return (
      <>
        <Icon color={iconInk} height={20} name={action.icon} width={20} />
        <Text numberOfLines={1} style={styles.tileLabel}>
          {action.label}
        </Text>
      </>
    )
  }

  return (
    <SelectionBarBox
      {...settings}
      outsideStyle={styles.outside}
      windowStyle={styles.window}
      gutterStyle={styles.gutter}
    >
      <View style={styles.bar}>
        <View style={styles.heading}>
          <SelectionBarCount style={styles.count} />

          <SelectionBarClear style={styles.clear} pressedStyle={styles.pressed}>
            <CloseIcon color={design.foreground} height={16} width={16} />
          </SelectionBarClear>
        </View>

        <SelectionBarActions
          style={styles.actions}
          tileStyle={styles.tile}
          pressedStyle={styles.pressed}
          disabledStyle={styles.disabled}
        >
          {showAction}
        </SelectionBarActions>
      </View>
    </SelectionBarBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
      minWidth: 240,
    },
    window: {
      overflow: 'hidden',
    },
    gutter: {
      padding: 8,
    },
    bar: {
      gap: 10,
      padding: 10,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingStart: 6,
    },
    count: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
      fontVariant: ['tabular-nums'],
    },
    clear: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: design.secondary,
    },
    actions: {
      flexDirection: 'row',
      gap: 6,
    },
    tile: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      gap: 5,
      paddingTop: 10,
      paddingBottom: 8,
      paddingStart: 2,
      paddingEnd: 2,
      borderRadius: Math.max(design.radiusExtraLarge - 8, 0),
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    tileLabel: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
