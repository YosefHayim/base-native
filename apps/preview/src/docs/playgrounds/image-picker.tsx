import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'

import { createPlayground } from '../playground-section/playground'

export const imagePickerPlayground = createPlayground({
  control: ImagePicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/image-picker': { ImagePicker } },
  start: <ImagePicker labels={copy.labels} />,
})
