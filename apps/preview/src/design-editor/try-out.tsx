import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Calendar } from 'touchmade/calendar'
import { CopyButton } from 'touchmade/copy-button'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Metric } from 'touchmade/metric'
import { Switch } from 'touchmade/switch'
import { Text } from 'touchmade/text'
import type { Feeling } from 'touchmade/vibration'

import copy from '@/copy/design-editor.json'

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
          <Switch
            checked={isReminding}
            label={copy.reminders}
            onCheckedChange={setIsReminding}
          />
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: design.dialogPadding,
      padding: design.dialogPadding,
    },
    column: {
      flexBasis: 240,
      flexGrow: 1,
      maxWidth: 320,
      gap: design.dialogGap,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    felt: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    // A floating panel, so the shadow of the design shows.
    panel: {
      padding: design.dialogGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
  })

  return looks
}

prepareLooks(describeLooks)
