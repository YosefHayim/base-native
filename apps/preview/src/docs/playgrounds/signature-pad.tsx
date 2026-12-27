import { SignaturePad } from 'base-native/signature-pad'

import copy from '@/copy/signature-pad.json'

import { createPlayground } from '../playground-section/playground'

const looks = {
  pad: { width: 320, maxWidth: '100%' },
} as const

export const signaturePadPlayground = createPlayground({
  control: SignaturePad,
  apiRows: copy.api,
  importsByPath: { 'base-native/signature-pad': { SignaturePad } },
  start: <SignaturePad label={copy.label} style={looks.pad} />,
})
