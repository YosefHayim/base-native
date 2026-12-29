import { QrCode } from 'touchmade/qr-code'

import copy from '@/copy/qr-code.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const qrCodePlayground = createPlayground({
  control: QrCode,
  apiRows: copy.api,
  importsByPath: { 'touchmade/qr-code': { QrCode } },
  start: <QrCode text={copy.sample} size="lg" />,
})
