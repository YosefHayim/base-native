import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import type { useRadioKeys } from '../../hooks/use-radio-keys'
import { Icon, type IconName } from '../../icons/icon/icon'
import { EllipsisIcon } from '../../icons/single/ellipsis-glyph'
import { Badge } from '../../words-and-labels/badge'
import { Text } from '../../words-and-labels/text/text'
import { canSendTo, listWrittenLines, type SavedAddress } from './rules'

export interface AddressBookRowWords {
  defaultAddress: string
  edit: string
  makeDefault: string
  remove: string
  moreFor: (name: string) => string
}

type RadioParts = ReturnType<ReturnType<typeof useRadioKeys>>

interface AddressBookRowProps {
  address: SavedAddress
  words: AddressBookRowWords
  isDefault: boolean
  isChosen: boolean
  isUnfolded: boolean
  radioParts: RadioParts
  onChoose: () => void
  onUnfold: () => void
  // An action without its handler is not shown.
  onEdit: (() => void) | undefined
  onMakeDefault: (() => void) | undefined
  onRemove: (() => void) | undefined
}

interface AddressActionProps {
  label: string
  // Several addresses have the same buttons, so a screen reader hears which.
  spokenLabel: string
  sign: IconName
  isDangerous?: boolean
  onPress: () => void
}

export function AddressBookRow({
  address,
  words,
  isDefault,
  isChosen,
  isUnfolded,
  radioParts,
  onChoose,
  onUnfold,
  onEdit,
  onMakeDefault,
  onRemove,
}: AddressBookRowProps) {
  const styles = useStyles(createStyles)
  const { name, problem } = address
  const lines = listWrittenLines(address)
  const isBlocked = canSendTo(address) == false
  const hasActions = onEdit != null || onMakeDefault != null || onRemove != null
  const spokenParts = [name, ...lines]

  if (isDefault) {
    spokenParts.push(words.defaultAddress)
  }

  if (problem != null) {
    spokenParts.push(problem)
  }

  function pickChoiceLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.choice,
      hasActions && styles.choiceBeforeMore,
      pressed && styles.pressed,
    ]
  }

  function pickMoreLook({ pressed }: PressableStateCallbackType) {
    return [styles.more, (pressed || isUnfolded) && styles.pressed]
  }

  return (
    <View>
      <View style={styles.row}>
        <Pressable
          {...radioParts}
          accessibilityLabel={spokenParts.join(', ')}
          aria-checked={isChosen}
          aria-disabled={isBlocked}
          disabled={isBlocked}
          style={pickChoiceLook}
          onPress={onChoose}
        >
          <View
            style={[
              styles.ring,
              isChosen && styles.ringChosen,
              isBlocked && styles.ringBlocked,
            ]}
          >
            {isChosen && <View style={styles.dot} />}
          </View>

          <View style={styles.words}>
            <View style={styles.nameLine}>
              <Text style={[styles.name, isBlocked && styles.quietName]}>
                {name}
              </Text>
              {isDefault && (
                <Badge entrance="none" variant="secondary">
                  {words.defaultAddress}
                </Badge>
              )}
            </View>

            <Text style={styles.lines}>{lines.join('\n')}</Text>
            {isBlocked && <Text style={styles.problem}>{problem}</Text>}
          </View>
        </Pressable>

        {hasActions && (
          <Pressable
            accessibilityLabel={words.moreFor(name)}
            accessibilityRole="button"
            aria-expanded={isUnfolded}
            style={pickMoreLook}
            onPress={onUnfold}
          >
            <EllipsisIcon color="mutedForeground" height={20} width={20} />
          </Pressable>
        )}
      </View>

      {isUnfolded && (
        <View style={styles.actions}>
          {onEdit != null && (
            <AddressAction
              label={words.edit}
              sign="edit"
              spokenLabel={`${words.edit}: ${name}`}
              onPress={onEdit}
            />
          )}
          {onMakeDefault != null && (
            <AddressAction
              label={words.makeDefault}
              sign="home"
              spokenLabel={`${words.makeDefault}: ${name}`}
              onPress={onMakeDefault}
            />
          )}
          {onRemove != null && (
            <AddressAction
              isDangerous
              label={words.remove}
              sign="delete"
              spokenLabel={`${words.remove}: ${name}`}
              onPress={onRemove}
            />
          )}
        </View>
      )}
    </View>
  )
}

function AddressAction({
  label,
  spokenLabel,
  sign,
  isDangerous = false,
  onPress,
}: AddressActionProps) {
  const styles = useStyles(createStyles)
  let ink: 'foreground' | 'destructiveInk' = 'foreground'

  if (isDangerous) {
    ink = 'destructiveInk'
  }

  function pickActionLook({ pressed }: PressableStateCallbackType) {
    return [styles.action, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      style={pickActionLook}
      onPress={onPress}
    >
      <Icon color={ink} height={16} name={sign} width={16} />
      <Text style={[styles.actionLabel, isDangerous && styles.dangerousLabel]}>
        {label}
      </Text>
    </Pressable>
  )
}

const RING_SIDE = 20
const DOT_SIDE = 10
const ROW_PADDING = 12
const RING_GAP = 12
// As high as the label beside the name, so a row looks the same without it.
const NAME_LINE_HEIGHT = 26

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    choice: {
      flex: 1,
      flexDirection: 'row',
      gap: RING_GAP,
      padding: ROW_PADDING,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    choiceBeforeMore: {
      paddingEnd: 4,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    ring: {
      width: RING_SIDE,
      height: RING_SIDE,
      marginTop: (NAME_LINE_HEIGHT - RING_SIDE) / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: RING_SIDE / 2,
    },
    ringChosen: {
      borderColor: design.primaryInk,
    },
    ringBlocked: {
      opacity: design.disabledOpacity,
    },
    dot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.primaryInk,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    nameLine: {
      minHeight: NAME_LINE_HEIGHT,
      alignContent: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 8,
      rowGap: 2,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    quietName: {
      color: design.mutedForeground,
    },
    lines: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 19,
    },
    more: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      marginTop: ROW_PADDING + (NAME_LINE_HEIGHT - TOUCH_SIDE) / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    // Its first sign stands under the first letter of the address.
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingStart: ROW_PADDING + RING_SIDE + RING_GAP - ACTION_PADDING,
      paddingEnd: 4,
      paddingBottom: 4,
    },
    action: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: ACTION_PADDING,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    actionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    dangerousLabel: {
      color: design.destructiveInk,
    },
  })

  return styles
}

const ACTION_PADDING = 8

prepareStyles(createStyles)
