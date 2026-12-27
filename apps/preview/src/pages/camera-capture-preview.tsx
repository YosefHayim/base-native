import { CameraCapture } from 'base-native/camera-capture'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

import copy from '@/copy/camera-capture.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { CameraCaptureScene } from '@/pages/camera-capture-scene'
import { readCloseness } from '@/pages/camera-capture-zoom'

const PICTURES_ONLY = [{ id: 'picture', label: copy.photoMode }]

export function CameraCapturePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <CameraCapture
            holdToFilm={false}
            modes={PICTURES_ONLY}
            style={looks.camera}
          >
            <CameraCaptureScene side="land" zoom={1} />
          </CameraCapture>
        </SampleCase>

        <SampleCase api={copy.gridApi} name={copy.gridName} span="half">
          <CameraWithZoom />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.filmNote} title={copy.filmTitle}>
        <SampleCase api={copy.filmApi} name={copy.filmName} span="half">
          <CameraCapture
            defaultMode="video"
            maxSeconds={15}
            style={looks.camera}
          >
            <CameraCaptureScene side="sea" zoom={1.4} />
          </CameraCapture>
        </SampleCase>

        <SampleCase api={copy.modesApi} name={copy.modesName} span="half">
          <CameraCapture
            defaultMode="picture"
            modes={copy.ownModes}
            style={looks.camera}
          >
            <CameraCaptureScene side="land" zoom={1.6} />
          </CameraCapture>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function CameraWithZoom() {
  const [zoom, setZoom] = useState(0)

  return (
    <CameraCapture
      defaultGrid
      onZoomChange={setZoom}
      style={looks.camera}
      zoom={zoom}
      zoomSteps={copy.zoomSteps}
    >
      <CameraCaptureScene side="sea" zoom={readCloseness(zoom)} />
    </CameraCapture>
  )
}

const looks = StyleSheet.create({
  camera: {
    maxWidth: 240,
  },
})
