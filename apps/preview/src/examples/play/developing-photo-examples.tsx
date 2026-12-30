import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  DevelopingPhoto,
  type DevelopingPhotoState,
} from 'touchmade/developing-photo'
import { Slider } from 'touchmade/slider'

import copy from '@/copy/developing-photo.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { LighthousePicture } from '@/examples/play/developing-photo-lighthouse'

export function DevelopingPhotoExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <PrintOnItsOwnTime />
        </ExampleCase>

        <ExampleCase
          api={copy.progressApi}
          name={copy.progressName}
          span="half"
        >
          <PrintWithSlider />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <View style={styles.example}>
            <DevelopingPhoto
              caption={copy.loadingCaption}
              label={copy.pictureLabel}
              state="loading"
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <PrintThatFailed />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function PrintOnItsOwnTime() {
  const [printNumber, setPrintNumber] = useState(1)

  function developAgain() {
    setPrintNumber(printNumber + 1)
  }

  return (
    <View style={styles.example}>
      <DevelopingPhoto
        caption={copy.ownCaption}
        key={printNumber}
        label={copy.pictureLabel}
        seconds={5}
      >
        <LighthousePicture />
      </DevelopingPhoto>
      <Button
        entrance="none"
        label={copy.ownAgain}
        onPress={developAgain}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

function PrintWithSlider() {
  const [thumbs, setThumbs] = useState<readonly number[]>([45])
  const [percent = 0] = thumbs

  return (
    <View style={styles.example}>
      <DevelopingPhoto
        caption={copy.progressCaption}
        label={copy.pictureLabel}
        progress={percent / 100}
        seconds={1}
      >
        <LighthousePicture />
      </DevelopingPhoto>
      <View style={styles.slider}>
        <Slider
          entrance="none"
          label={copy.progressSlider}
          onValueChange={setThumbs}
          value={thumbs}
        />
      </View>
    </View>
  )
}

function PrintThatFailed() {
  const [state, setState] = useState<DevelopingPhotoState>('failed')

  function tryAgain() {
    setState('ready')
  }

  return (
    <View style={styles.example}>
      <DevelopingPhoto
        caption={copy.failedCaption}
        label={copy.pictureLabel}
        onRetry={tryAgain}
        state={state}
      >
        <LighthousePicture />
      </DevelopingPhoto>
    </View>
  )
}

const styles = StyleSheet.create({
  example: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  slider: {
    width: 240,
    maxWidth: '100%',
  },
})
