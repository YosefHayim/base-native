import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TapeMeasure } from 'touchmade/tape-measure'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/tape-measure.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const CENTIMETRES_PER_INCH = 2.54

function writeFeetAndInches(inches: number) {
  const feet = Math.floor(inches / 12)

  return `${feet}′ ${inches % 12}″`
}

function writeFeet(inches: number) {
  return `${inches / 12}′`
}

export function TapeMeasureShowcase() {
  const [centimetres, setCentimetres] = useState(172)
  const [unit, setUnit] = useState('cm')

  function keepInches(inches: number) {
    setCentimetres(Math.round(inches * CENTIMETRES_PER_INCH))
  }

  // A press on the chosen unit chooses none, and the tape would be gone.
  function changeUnit(pressedUnit: string) {
    if (pressedUnit != '') {
      setUnit(pressedUnit)
    }
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
      </View>

      {unit == 'cm' && (
        <TapeMeasure
          label={copy.showcaseLabel}
          max={230}
          min={100}
          numberEffect="bounce"
          onValueChange={setCentimetres}
          unitLabel={copy.centimetres}
          value={centimetres}
        />
      )}

      {unit == 'ft' && (
        <TapeMeasure
          formatTick={writeFeet}
          formatValue={writeFeetAndInches}
          label={copy.showcaseLabel}
          majorEvery={12}
          max={90}
          min={40}
          numberEffect="bounce"
          onValueChange={keepInches}
          value={Math.round(centimetres / CENTIMETRES_PER_INCH)}
        />
      )}

      <ToggleGroup
        entrance="none"
        onValueChange={changeUnit}
        style={styles.units}
        type="single"
        value={unit}
        variant="outline"
      >
        <ToggleGroupItem value="cm">{copy.centimetres}</ToggleGroupItem>
        <ToggleGroupItem value="ft">{copy.feet}</ToggleGroupItem>
      </ToggleGroup>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
    alignItems: 'center',
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  units: {
    alignSelf: 'center',
  },
})
