import { QrCode } from 'touchmade/qr-code'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const qrCodePlayground = createPlayground({
  control: QrCode,
  apiRows: copy.api,
  importsByPath: { 'touchmade/qr-code': { QrCode } },
  start: <QrCode text={copy.sample} size="lg" />,
})
