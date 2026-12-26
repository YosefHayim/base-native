import { QrCode } from 'base-native/qr-code'

import copy from '@/copy/qr-code.json'

import { createPlayground } from '../playground-section/playground'

export const qrCodePlayground = createPlayground({
  control: QrCode,
  apiRows: copy.api,
  importsByPath: { 'base-native/qr-code': { QrCode } },
  start: <QrCode text={copy.sample} size="lg" />,
})
