import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'
import { ScreenSwitchSign } from './screen-switch-sign'

interface ScreenRowGroupProps {
  title?: string | undefined
  // Stands under the rows and explains them.
  note?: string | undefined
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ScreenRowGroup({
  title,
  note,
  children,
  style,
}: ScreenRowGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.group, style]}>
      {title != null && (
        <Text accessibilityRole="header" style={styles.groupTitle}>
          {title}
        </Text>
      )}
      <View style={styles.rows}>{children}</View>
      {note != null && <Text style={styles.note}>{note}</Text>}
    </View>
  )
}

interface ScreenRowProps {
  title: string
  line?: string | undefined
  // What is chosen now, at the end of the row.
  value?: string | undefined
  // Stands before the words, such as an icon or a face.
  sign?: ReactNode
  // Stands at the end instead of the arrow.
  end?: ReactNode
  variant?: 'default' | 'destructive'
  // Makes the whole row a switch.
  checked?: boolean | undefined
  // Makes the row one choice out of a few.
  selected?: boolean | undefined
  // Makes the row open and close what stands right below it.
  open?: boolean | undefined
  // False for a row that does something right here, such as Sign out.
  hasArrow?: boolean
  disabled?: boolean
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function ScreenRow({
  title,
  line,
  value,
  sign,
  end,
  variant = 'default',
  checked,
  selected,
  open,
  hasArrow = variant == 'default',
  disabled = false,
  onPress,
  style,
}: ScreenRowProps) {
  const styles = useStyles(createStyles)

  const inside = (
    <>
      {sign != null && <View style={styles.sign}>{sign}</View>}

      <View style={styles.middle}>
        <View style={styles.words}>
          <Text
            style={[
              styles.title,
              variant == 'destructive' && styles.titleDanger,
            ]}
          >
            {title}
          </Text>
          {line != null && <Text style={styles.line}>{line}</Text>}
        </View>

        {value != null && (
          <Text numberOfLines={1} style={styles.value}>
            {value}
          </Text>
        )}

        <RowEnd
          end={end}
          selected={selected}
          checked={checked}
          open={open}
          hasArrow={onPress != null && hasArrow}
        />
      </View>
    </>
  )

  if (onPress == null) {
    return <View style={[styles.row, style]}>{inside}</View>
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.row,
      style,
      pressed && styles.pressed,
      disabled && styles.closed,
    ]
  }

  let label = title

  if (line != null) {
    label = `${label}, ${line}`
  }

  if (value != null) {
    label = `${label}, ${value}`
  }

  let role: 'button' | 'switch' | 'radio' = 'button'
  let isChecked: boolean | undefined

  if (checked != null) {
    role = 'switch'
    isChecked = checked
  } else if (selected != null) {
    role = 'radio'
    isChecked = selected
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole={role}
      aria-checked={isChecked}
      aria-disabled={disabled}
      aria-expanded={open}
      disabled={disabled}
      style={pickRowLook}
      onPress={onPress}
    >
      {inside}
    </Pressable>
  )
}

interface RowEndProps {
  end: ReactNode
  checked: boolean | undefined
  selected: boolean | undefined
  open: boolean | undefined
  hasArrow: boolean
}

function RowEnd({ end, checked, selected, open, hasArrow }: RowEndProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  if (end != null) {
    return end
  }

  if (checked != null) {
    return <ScreenSwitchSign isOn={checked} />
  }

  if (selected != null) {
    // The empty place stays, so the words never move when the choice does.
    return (
      <View style={styles.chosen}>
        {selected && (
          <CheckIcon
            color={design.foreground}
            height={22}
            strokeWidth={2}
            width={22}
          />
        )}
      </View>
    )
  }

  if (hasArrow) {
    return <ScreenRowArrow open={open} />
  }

  return null
}

interface ScreenRowArrowProps {
  open?: boolean | undefined
  style?: StyleProp<ViewStyle>
}

// Points to where the next screen comes from, or up and down when the row opens in place.
export function ScreenRowArrow({ open, style }: ScreenRowArrowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()

  let arrowName: IconName = 'chevron-right'

  if (isRightToLeft) {
    arrowName = 'chevron-left'
  }

  if (open == false) {
    arrowName = 'chevron-down'
  }

  if (open == true) {
    arrowName = 'chevron-up'
  }

  return (
    <View style={[styles.arrow, style]}>
      <Icon
        color={design.mutedForeground}
        height={18}
        name={arrowName}
        width={18}
      />
    </View>
  )
}

const ROW_HEIGHT = 56

const RING_ROOM = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      gap: 6,
    },
    groupTitle: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    // Every row draws a line at its top. The rows stand two points too high, so
    // the first line is cut off, even when rounding to pixels takes a part back.
    // It also leaves room for the ring beside the words.
    rows: {
      overflow: 'hidden',
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
    },
    note: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    row: {
      minHeight: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 14,
      top: -2,
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
      ...drawInsideRing(design.radiusLarge),
    },
    pressed: {
      opacity: 0.55,
    },
    closed: {
      opacity: design.disabledOpacity,
    },
    sign: {
      minWidth: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    middle: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    titleDanger: {
      color: design.destructiveInk,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    value: {
      maxWidth: '55%',
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    // The drawing has empty room at its side. Without it, the arrow ends where the line ends.
    arrow: {
      marginEnd: -4,
    },
    chosen: {
      width: 22,
      height: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
