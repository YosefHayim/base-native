import { StyleSheet } from 'react-native'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  MenuButtonBox,
  type MenuButtonItemProps,
  type MenuButtonProps,
  MenuButtonRow,
} from './menu-button-parts'

// Three lines that are one thread. A press pulls it out: its loop becomes the
// edge of the menu, and its two ends cross in the button.
export function MenuButton(settings: MenuButtonProps) {
  const design = useDesign()

  return (
    <MenuButtonBox
      {...settings}
      buttonStyle={styles.button}
      threadColor={design.foreground}
    />
  )
}

// One row of the menu. Anything else can stand between the rows too.
export function MenuButtonItem({
  label,
  note,
  href,
  onPress,
  style,
}: MenuButtonItemProps) {
  const rowLooks = useStyles(describeRowLooks)

  return (
    <MenuButtonRow
      href={href}
      onPress={onPress}
      style={rowLooks.row}
      pressedStyle={rowLooks.rowPressed}
      ownStyle={style}
    >
      <Text style={rowLooks.name}>{label}</Text>
      {note != null && <Text style={rowLooks.note}>{note}</Text>}
    </MenuButtonRow>
  )
}

const LEAST_ROW_HEIGHT = 54

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
  },
})

function describeRowLooks(design: Design) {
  const rowLooks = StyleSheet.create({
    row: {
      minHeight: LEAST_ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      paddingVertical: 8,
    },
    rowPressed: {
      opacity: 0.5,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 22,
      fontWeight: '500',
      letterSpacing: -0.4,
    },
    note: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return rowLooks
}

prepareStyles(describeRowLooks)
