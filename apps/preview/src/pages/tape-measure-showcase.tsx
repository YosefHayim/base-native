import { design } from 'base-native/design'
import { TapeMeasure } from 'base-native/tape-measure'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tape-measure.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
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
        onValueChange={setUnit}
        style={looks.units}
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

const looks = StyleSheet.create({
  heading: {
    gap: 4,
    alignItems: 'center',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  units: {
    alignSelf: 'center',
  },
})
