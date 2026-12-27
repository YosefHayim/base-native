import { design } from 'base-native/design'
import { ImagePicker } from 'base-native/image-picker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/image-picker.json'

import { ClippedSample, clippedSampleWidth } from './clipped-sample'

export function ImagePickerSample() {
  return (
    <ClippedSample>
      <View style={looks.centred}>
        <ImagePicker entrance="none" labels={copy.labels} />
      </View>
    </ClippedSample>
  )
}

// The picker is wider than the thumbnail and its buttons sit under the picture.
const centringOffset = (clippedSampleWidth - design.dialogMaxWidth) / 2
const hiddenPictureTop = -100

const looks = StyleSheet.create({
  centred: {
    width: design.dialogMaxWidth,
    marginStart: centringOffset,
    marginTop: hiddenPictureTop,
  },
})
