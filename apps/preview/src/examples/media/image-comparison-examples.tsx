import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ImageComparison } from 'touchmade/image-comparison'

import copy from '@/copy/image-comparison.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { RoomDrawing } from './room-drawing'

export function ImageComparisonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <ExampleCase api={copy.drawingApi} name={copy.drawingName} span="half">
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            afterLabel={copy.afterLabel}
            before={<RoomDrawing wall="bare" />}
            beforeLabel={copy.beforeLabel}
            entrance="none"
            label={copy.drawingLabel}
          />
        </ExampleCase>

        <ExampleCase api={copy.startApi} name={copy.startName} span="half">
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            before={<RoomDrawing wall="bare" />}
            defaultValue={25}
            entrance="none"
            label={copy.drawingLabel}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.heldApi} name={copy.heldName} span="half">
          <HeldComparison />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <ImageComparison
            after={<RoomDrawing wall="painted" />}
            before={<RoomDrawing wall="bare" />}
            disabled
            entrance="none"
            label={copy.drawingLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
    <View style={styles.held}>
      <ImageComparison
        after={<RoomDrawing wall="painted" />}
        before={<RoomDrawing wall="bare" />}
        entrance="none"
        label={copy.drawingLabel}
        onValueChange={setPercentBefore}
        value={percentBefore}
      />

      <View style={styles.actions}>
        <Button
          entrance="none"
          label={copy.heldBefore}
          onPress={showBefore}
          size="sm"
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.heldAfter}
          onPress={showAfter}
          size="sm"
          variant="outline"
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  held: {
    width: '100%',
    gap: design.dialogGap,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: design.actionGap,
  },
})
