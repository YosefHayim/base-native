import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ChipGroup } from 'touchmade/chip-group'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { design } from 'touchmade/design'
import { NumberField } from 'touchmade/number-field'
import { Switch } from 'touchmade/switch'

import { PhoneStage } from '@/docs/stages/phone-stage'

import words from './words.json'

const { screen } = words.first

// The screen the visitor builds. A part is in it once its name is chosen.
export function FirstScreenPhone({ chosenParts }: { chosenParts: string[] }) {
  const [size, setSize] = useState('medium')
  const [cups, setCups] = useState<number | null>(1)
  const [isOat, setIsOat] = useState(true)
  const [isPaid, setIsPaid] = useState(false)

  function handlePay() {
    setIsPaid(true)
  }

  return (
    <PhoneStage device="iphone" width={300}>
      <View style={styles.screen}>
        <Text style={styles.title}>{screen.title}</Text>
        <Text style={styles.line}>{screen.line}</Text>

        {chosenParts.length == 0 && (
          <Text style={styles.empty}>{screen.empty}</Text>
        )}

        {chosenParts.includes('chip-group') && (
          <ChipGroup
            chips={screen.sizes}
            label={screen.sizeLabel}
            type="single"
            value={size}
            onValueChange={setSize}
          />
        )}

        {chosenParts.includes('number-field') && (
          <NumberField
            label={screen.cups}
            max={9}
            min={1}
            value={cups}
            onValueChange={setCups}
          />
        )}

        {chosenParts.includes('switch') && (
          <View style={styles.row}>
            <Text style={styles.rowName}>{screen.oat}</Text>
            <Switch
              checked={isOat}
              label={screen.oat}
              onCheckedChange={setIsOat}
            />
          </View>
        )}

        {chosenParts.includes('confirm-slider') && (
          <ConfirmSlider
            confirmed={isPaid}
            confirmedLabel={screen.paid}
            label={screen.pay}
            style={styles.pay}
            onConfirm={handlePay}
          />
        )}
      </View>
    </PhoneStage>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 24,
    padding: 24,
    backgroundColor: design.background,
  },
  title: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  line: {
    marginTop: -18,
    color: design.mutedForeground,
    fontSize: 16,
  },
  empty: {
    marginVertical: 'auto',
    color: design.mutedForeground,
    fontSize: 16,
    textAlign: 'center',
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowName: {
    color: design.foreground,
    fontSize: 16,
  },
  pay: {
    marginTop: 'auto',
  },
})
