import { design } from 'base-native/design'
import { FunnelChart } from 'base-native/funnel-chart'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/funnel-chart.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseLine}</Text>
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

const looks = StyleSheet.create({
  heading: {
    gap: 14,
  },
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
