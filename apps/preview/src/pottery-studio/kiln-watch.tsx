import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'
import { Card, CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Progress } from 'touchmade/progress'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

import { ControlRow } from './control-row'

export function KilnWatch() {
  const styles = useStyles(createStyles)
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

      <Progress entrance="none" label={copy.kilnLine} value={copy.kilnAmount} />

      <Alert entrance="none">
        <AlertTitle>{copy.kilnWarningTitle}</AlertTitle>
        <AlertDescription>{copy.kilnWarning}</AlertDescription>
      </Alert>

      <View style={styles.temperature}>
        <ControlRow label={copy.kilnTop}>
          <Text style={styles.degrees}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    temperature: {
      gap: design.fieldPaddingHorizontal,
    },
    degrees: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
