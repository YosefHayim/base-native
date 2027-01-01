import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { CameraCapture } from 'touchmade/camera-capture'

import copy from '@/copy/camera-capture.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { CameraCaptureScene } from '@/examples/media/camera-capture-scene'
import { readCloseness } from '@/examples/media/camera-capture-zoom'

const PICTURES_ONLY = [{ id: 'picture', label: copy.photoMode }]

export function CameraCaptureExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <CameraCapture
            holdToFilm={false}
            modes={PICTURES_ONLY}
            style={styles.camera}
          >
            <CameraCaptureScene side="land" zoom={1} />
          </CameraCapture>
        </ExampleCase>

        <ExampleCase api={copy.gridApi} name={copy.gridName} span="half">
          <CameraWithZoom />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.filmNote} title={copy.filmTitle}>
        <ExampleCase api={copy.filmApi} name={copy.filmName} span="half">
          <CameraCapture
            defaultMode="video"
            maxSeconds={15}
            style={styles.camera}
          >
            <CameraCaptureScene side="sea" zoom={1.4} />
          </CameraCapture>
        </ExampleCase>

        <ExampleCase api={copy.modesApi} name={copy.modesName} span="half">
          <CameraCapture
            defaultMode="picture"
            modes={copy.ownModes}
            style={styles.camera}
          >
            <CameraCaptureScene side="land" zoom={1.6} />
          </CameraCapture>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CameraWithZoom() {
  const [zoom, setZoom] = useState(0)

  return (
    <CameraCapture
      defaultGrid
      onZoomChange={setZoom}
      style={styles.camera}
      zoom={zoom}
      zoomSteps={copy.zoomSteps}
    >
      <CameraCaptureScene side="sea" zoom={readCloseness(zoom)} />
    </CameraCapture>
  )
}

const styles = StyleSheet.create({
  camera: {
    maxWidth: 240,
  },
})
