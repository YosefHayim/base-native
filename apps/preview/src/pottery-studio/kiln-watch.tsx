import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { Card, CardDescription, CardHeader, CardTitle } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { Progress } from 'base-native/progress'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { Text } from 'base-native/text'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

import { ControlRow } from './control-row'

export function KilnWatch() {
  const looks = useLooks(describeLooks)
  const [topTemperatures, setTopTemperatures] = useState<readonly number[]>([
    1220,
  ])
  const [isToldWhenCool, setIsToldWhenCool] = useState(true)
  const [isNightOnly, setIsNightOnly] = useState(false)

  return (
    <Card entrance="none">
      <CardHeader>
        <CardTitle>{copy.kilnTitle}</CardTitle>
        <CardDescription>{copy.kilnLine}</CardDescription>
      </CardHeader>

      <Progress entrance="none" value={copy.kilnAmount} />

      <Alert entrance="none">
        <AlertTitle>{copy.kilnWarningTitle}</AlertTitle>
        <AlertDescription>{copy.kilnWarning}</AlertDescription>
      </Alert>

      <View style={looks.temperature}>
        <ControlRow label={copy.kilnTop}>
          <Text style={looks.degrees}>
            {`${topTemperatures[0]} ${copy.kilnUnit}`}
          </Text>
        </ControlRow>
        <Slider
          describeValue={function sayDegrees(degrees) {
            return `${degrees} ${copy.kilnUnit}`
          }}
          entrance="none"
          label={copy.kilnTop}
          max={1300}
          min={900}
          step={10}
          value={topTemperatures}
          onValueChange={setTopTemperatures}
        />
      </View>

      <ControlRow label={copy.kilnCoolLabel}>
        <Switch
          entrance="none"
          label={copy.kilnCoolLabel}
          checked={isToldWhenCool}
          onCheckedChange={setIsToldWhenCool}
        />
      </ControlRow>

      <ControlRow label={copy.kilnNightLabel}>
        <Switch
          entrance="none"
          label={copy.kilnNightLabel}
          checked={isNightOnly}
          onCheckedChange={setIsNightOnly}
        />
      </ControlRow>
    </Card>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    temperature: {
      gap: design.fieldPaddingHorizontal,
    },
    degrees: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
