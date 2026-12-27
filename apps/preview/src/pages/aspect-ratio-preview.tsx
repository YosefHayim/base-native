import { AspectRatio } from 'base-native/aspect-ratio'
import { design } from 'base-native/design'
import { StyleSheet } from 'react-native'
import copy from '@/copy/aspect-ratio.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function AspectRatioPreview() {
  const wideFrameRatio = 16 / 9

  return (
    <SampleBoard>
      <SampleGroup note={copy.ratioNote} title={copy.ratioTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <AspectRatio
            entrance="none"
            ratio={wideFrameRatio}
            style={looks.frame}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const frameWidth = 240

const looks = StyleSheet.create({
  frame: {
    width: frameWidth,
    backgroundColor: design.secondary,
    borderRadius: design.radiusMedium,
  },
})
