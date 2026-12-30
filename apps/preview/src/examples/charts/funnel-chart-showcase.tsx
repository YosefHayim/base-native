import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { FunnelChart } from 'touchmade/funnel-chart'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/funnel-chart.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const devices = copy.showcaseDevices

export function FunnelChartShowcase() {
  const [deviceName, setDeviceName] = useState(copy.showcaseStart)
  const shownDevice = devices.find(function isShown(device) {
    return device.name == deviceName
  })

  function chooseDevice(nextName: string) {
    // A second press on the same device sends an empty name.
    if (nextName != '') {
      setDeviceName(nextName)
    }
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <View style={styles.words}>
          <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
          <Text style={styles.line}>{copy.showcaseLine}</Text>
        </View>

        <ToggleGroup
          entrance="none"
          onValueChange={chooseDevice}
          size="sm"
          type="single"
          value={deviceName}
          variant="outline"
        >
          {devices.map(function showDevice(device) {
            return (
              <ToggleGroupItem key={device.name} value={device.name}>
                {device.name}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </View>

      <FunnelChart
        entrance="none"
        formatValue={writeAmount}
        label={copy.showcaseLabel}
        steps={shownDevice?.steps ?? []}
      />
    </ShowcaseSheet>
  )
}

export function writeAmount(amount: number) {
  return amount.toLocaleString('en')
}

const styles = StyleSheet.create({
  heading: {
    gap: 14,
  },
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
