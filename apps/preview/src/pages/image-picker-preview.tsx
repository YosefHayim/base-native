import { ImagePicker } from 'base-native/image-picker'

import copy from '@/copy/image-picker.json'

export function ImagePickerPreview() {
  return <ImagePicker labels={copy.labels} />
}
