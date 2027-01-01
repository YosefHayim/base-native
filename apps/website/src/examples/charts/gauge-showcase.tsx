import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Gauge } from 'touchmade/gauge'

import copy from '@/copy/gauge.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const STALE_AIR = 1340
const FRESH_AIR = 610

export function GaugeShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  let air = STALE_AIR
  let buttonLabel = copy.showcaseOpen

  if (isOpen) {
    air = FRESH_AIR
    buttonLabel = copy.showcaseClose
  }

  function toggleWindow() {
    setIsOpen(isOpen == false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <Gauge
        areas={copy.airAreas}
        entrance="none"
        formatTick={writeWhole}
        formatValue={writeWhole}
        label={copy.sampleLabel}
        mark={copy.outside}
        max={2000}
        size="lg"
        value={air}
        variant="needle"
      />

      <Button
        entrance="none"
        label={buttonLabel}
        onPress={toggleWindow}
        size="lg"
        variant="secondary"
      />
    </ShowcaseSheet>
  )
}

export function writeWhole(amount: number) {
  return amount.toLocaleString('en-GB')
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
})
