import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { LockIcon } from '../../icons/single/lock-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type { PrivacyPurpose } from '../privacy-choices-rules'
import { ScreenRow, ScreenRowArrow } from '../screen-row'
import type { PrivacyChoicesWords } from './words'

interface PurposeRowProps {
  purpose: PrivacyPurpose
  accepted: boolean
  disabled: boolean
  words: PrivacyChoicesWords
  onSwitch: (purposeId: string) => void
}

export function PurposeRow({
  purpose,
  accepted,
  disabled,
  words,
  onSwitch,
}: PurposeRowProps) {
  const { id, title, line, necessaryBecause } = purpose

  if (necessaryBecause != null) {
    return (
      <View>
        <ScreenRow
          end={<LockedSign label={words.alwaysOn} />}
          line={`${line}. ${necessaryBecause}`}
          title={title}
        />
        <PurposeDetails purpose={purpose} words={words} />
      </View>
    )
  }

  return (
    <View>
      <ScreenRow
        checked={accepted}
        disabled={disabled}
        line={line}
        title={title}
        onPress={function switchThis() {
          onSwitch(id)
        }}
      />
      <PurposeDetails purpose={purpose} words={words} />
    </View>
  )
}

interface LockedSignProps {
  label: string
}

// Stands where the switches of the others are, so nobody tries to press it.
function LockedSign({ label }: LockedSignProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible={true}
      style={styles.locked}
    >
      <LockIcon color={design.mutedForeground} height={20} width={20} />
    </View>
  )
}

interface PurposeDetailsProps {
  purpose: PrivacyPurpose
  words: PrivacyChoicesWords
}

function PurposeDetails({ purpose, words }: PurposeDetailsProps) {
  const styles = useStyles(createStyles)
  const [isOpen, setIsOpen] = useState(false)
  const { title, keeps = [], keptFor, sharedWith = [] } = purpose

  if (keeps.length == 0 && keptFor == null && sharedWith.length == 0) {
    return null
  }

  let receivers = words.staysHere

  if (sharedWith.length > 0) {
    receivers = sharedWith.join(', ')
  }

  function pickTriggerLook({ pressed }: PressableStateCallbackType) {
    return [styles.trigger, pressed && styles.pressed]
  }

  return (
    <View>
      <Pressable
        accessibilityLabel={`${words.details}: ${title}`}
        accessibilityRole="button"
        aria-expanded={isOpen}
        style={pickTriggerLook}
        onPress={function toggleDetails() {
          setIsOpen(isOpen == false)
        }}
      >
        <Text style={styles.triggerWords}>{words.details}</Text>
        <ScreenRowArrow open={isOpen} />
      </Pressable>

      {isOpen && (
        <Entrance preset="fade" style={styles.facts}>
          {keeps.length > 0 && (
            <PurposeFact label={words.keeps} value={keeps.join(', ')} />
          )}
          {keptFor != null && (
            <PurposeFact label={words.keptFor} value={keptFor} />
          )}
          <PurposeFact label={words.goesTo} value={receivers} />
        </Entrance>
      )}
    </View>
  )
}

interface PurposeFactProps {
  label: string
  value: string
}

function PurposeFact({ label, value }: PurposeFactProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessible={true} style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  )
}

const SWITCH_WIDTH = 48

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    locked: {
      width: SWITCH_WIDTH,
      alignItems: 'center',
    },
    trigger: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      // The row above ends with the same room, and one of them is enough.
      marginTop: -10,
      paddingEnd: 12,
    },
    pressed: {
      opacity: 0.6,
    },
    triggerWords: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 19,
    },
    facts: {
      gap: 10,
      marginBottom: 16,
      paddingStart: 14,
      borderStartWidth: 2,
      borderColor: design.border,
    },
    fact: {
      gap: 1,
    },
    factLabel: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    factValue: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
