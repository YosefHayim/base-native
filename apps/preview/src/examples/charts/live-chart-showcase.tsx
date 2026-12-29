import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { readWatts, useLiveFeed } from './live-chart-feed'

export function LiveChartShowcase() {
  const [isConnected, setIsConnected] = useState(true)
  const { picture, points } = useLiveFeed({
    readValue: readWatts,
    milliseconds: 250,
    startCount: 480,
    isConnected,
  })
  let buttonLabel = copy.showcaseLose

  if (isConnected == false) {
    buttonLabel = copy.showcaseReconnect
  }

  function toggleConnection() {
    setIsConnected(isConnected == false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <View ref={picture}>
        <LiveChart
          connected={isConnected}
          entrance="none"
          formatValue={writeWatts}
          label={copy.sampleLabel}
          points={points}
        />
      </View>

      <Button
        entrance="none"
        label={buttonLabel}
        onPress={toggleConnection}
        size="lg"
        variant="secondary"
      />
    </ShowcaseSheet>
  )
}

export function writeWatts(amount: number) {
  return copy.watts.replace('{amount}', String(amount))
}

const looks = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  subtitle: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
