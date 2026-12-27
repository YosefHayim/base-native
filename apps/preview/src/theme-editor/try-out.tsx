import { Button } from 'base-native/button'
import { Calendar } from 'base-native/calendar'
import { CopyButton } from 'base-native/copy-button'
import { Metric } from 'base-native/metric'
import { Switch } from 'base-native/switch'
import { Text } from 'base-native/text'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import type { Feeling } from 'base-native/vibration'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/theme-editor.json'

export interface FeltMoment {
  feeling: Feeling
  count: number
}

interface TryOutProps {
  felt: FeltMoment | null
}

const FIRST_AMOUNT = 1240
const CLASS_PRICE = 85

// Five controls that show every setting in one look: one to press, one to
// switch, a number that changes, and two that speak a language.
export function TryOut({ felt }: TryOutProps) {
  const looks = useLooks(describeLooks)
  const [paidToday, setPaidToday] = useState(FIRST_AMOUNT)
  const [isReminding, setIsReminding] = useState(true)
  const [chosenDay, setChosenDay] = useState<Date | null>(null)

  function takePayment() {
    setPaidToday(paidToday + CLASS_PRICE)
  }

  return (
    <View aria-label={copy.tryOut} role="group" style={looks.card}>
      <View style={looks.column}>
        <Metric
          change={null}
          figure={`$${paidToday.toLocaleString('en-US')}`}
          label={copy.paidToday}
          line={null}
          mark={null}
          menu={null}
        />

        <Button label={copy.takePayment} onPress={takePayment} />

        <View style={looks.row}>
          <Text style={looks.label}>{copy.reminders}</Text>
          <Switch checked={isReminding} onCheckedChange={setIsReminding} />
        </View>

        <View style={looks.row}>
          <Text style={looks.label}>{copy.bookingLine}</Text>
          <CopyButton size="sm" text={copy.bookingNumber} />
        </View>

        {felt != null && (
          <Text accessibilityLiveRegion="polite" style={looks.felt}>
            {copy.felt
              .replace('{feeling}', felt.feeling)
              .replace('{count}', String(felt.count))}
          </Text>
        )}
      </View>

      <View style={looks.panel}>
        <Calendar showToday value={chosenDay} onValueChange={setChosenDay} />
      </View>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    card: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: theme.dialogPadding,
      padding: theme.dialogPadding,
    },
    column: {
      flexBasis: 240,
      flexGrow: 1,
      maxWidth: 320,
      gap: theme.dialogGap,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    felt: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    // A floating panel, so the shadow of the theme shows.
    panel: {
      padding: theme.dialogGap,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      backgroundColor: theme.card,
      boxShadow: theme.panelShadow,
    },
  })

  return looks
}

prepareLooks(describeLooks)
