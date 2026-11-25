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

const imagePreviewSide = 240
const imageAdjustmentCount = 7
const imagePickerSectionCount = 4
const imageAdjustmentGapCount = imageAdjustmentCount - 1
const imagePickerGapCount = imagePickerSectionCount - 1
const adjustmentNameLine = theme.labelSize
const imageAdjustmentHeight =
  adjustmentNameLine + theme.captionGap + theme.switchThumb
const imageAdjustmentsHeight =
  imageAdjustmentCount * imageAdjustmentHeight +
  imageAdjustmentGapCount * theme.actionGap
const imagePickerSampleWidth = theme.dialogMaxWidth
const imagePickerSampleHeight =
  imagePreviewSide +
  theme.controlHeight +
  theme.controlHeightSmall +
  imageAdjustmentsHeight +
  imagePickerGapCount * theme.dialogGap
