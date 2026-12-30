import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Stepper } from '../navigation/stepper'
import { Text } from '../words-and-labels/text'

interface GuestRowProps {
  name: string
  // The ages, or the reason why a button is off.
  note: string
  count: number
  least: number
  most: number
  removeWords: string
  addWords: string
  disabled: boolean
  onCountChange: (count: number) => void
}

interface GuestLineProps {
  name: string
  note?: string
  disabled: boolean
  children: ReactNode
}

export function GuestRow({
  name,
  note,
  count,
  least,
  most,
  removeWords,
  addWords,
  disabled,
  onCountChange,
}: GuestRowProps) {
  return (
    <GuestLine disabled={disabled} name={name} note={note}>
      <Stepper
        disabled={disabled}
        entrance="none"
        max={most}
        min={least}
        value={count}
        words={{ amount: name, decrease: removeWords, increase: addWords }}
        onValueChange={onCountChange}
      />
    </GuestLine>
  )
}

// The name at the start and its control at the end, so all of them line up.
export function GuestLine({ name, note, disabled, children }: GuestLineProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.line}>
      <View style={[looks.words, disabled && looks.disabled]}>
        <Text style={[looks.name, note == null && looks.quietName]}>
          {name}
        </Text>
        {note != null && <Text style={looks.note}>{note}</Text>}
      </View>

      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    name: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    quietName: {
      fontSize: design.labelSize,
      fontWeight: '400',
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
