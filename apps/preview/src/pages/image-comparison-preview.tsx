import { Button } from 'base-native/button'
import { ImageComparison } from 'base-native/image-comparison'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/image-comparison.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { RoomDrawing } from './room-drawing'

export function ImageComparisonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <SampleCase api={copy.drawingApi} name={copy.drawingName} span="half">
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            afterLabel={copy.afterLabel}
            before={<RoomDrawing wall="bare" />}
            beforeLabel={copy.beforeLabel}
            entrance="none"
            label={copy.drawingLabel}
          />
        </SampleCase>

        <SampleCase api={copy.startApi} name={copy.startName} span="half">
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            before={<RoomDrawing wall="bare" />}
            defaultValue={25}
            entrance="none"
            label={copy.drawingLabel}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.heldApi} name={copy.heldName} span="half">
          <HeldComparison />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            before={<RoomDrawing wall="bare" />}
            disabled
            entrance="none"
            label={copy.drawingLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function HeldComparison() {
  const [percentBefore, setPercentBefore] = useState(65)

  function showBefore() {
    setPercentBefore(100)
  }

  function showAfter() {
    setPercentBefore(0)
  }

  return (
    <View style={looks.held}>
      <ImageComparison
        after={<RoomDrawing wall="painted" />}
        before={<RoomDrawing wall="bare" />}
        entrance="none"
        label={copy.drawingLabel}
        onValueChange={setPercentBefore}
        value={percentBefore}
      />

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={copy.heldBefore}
          onPress={showBefore}
          size="small"
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.heldAfter}
          onPress={showAfter}
          size="small"
          variant="outline"
        />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  held: {
    width: '100%',
    gap: theme.dialogGap,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
})
