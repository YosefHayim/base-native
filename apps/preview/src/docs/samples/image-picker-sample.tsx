import { ImagePicker } from 'base-native/image-picker'
import { theme } from 'base-native/theme'

import copy from '@/copy/image-picker.json'

import { FittedSample } from './sample-frame'

export function ImagePickerSample() {
  return (
    <FittedSample
      sampleHeight={imagePickerSampleHeight}
      sampleWidth={imagePickerSampleWidth}
    >
      <ImagePicker entrance="none" labels={copy.labels} />
    </FittedSample>
  )
}

const imageAdjustmentGapCount = 7 - 1
const imagePickerGapCount = 4 - 1
const adjustmentNameLine = theme.labelSize
const imageAdjustmentHeight =
  adjustmentNameLine + theme.captionGap + theme.switchThumb
const imageAdjustmentsHeight =
  7 * imageAdjustmentHeight + imageAdjustmentGapCount * theme.actionGap
const imagePickerSampleWidth = theme.dialogMaxWidth
const imagePickerSampleHeight =
  240 +
  theme.controlHeight +
  theme.controlHeightSmall +
  imageAdjustmentsHeight +
  imagePickerGapCount * theme.dialogGap
