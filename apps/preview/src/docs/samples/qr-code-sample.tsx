import { QrCode } from 'touchmade/qr-code'

import copy from '@/copy/qr-code.json'

export function QrCodeSample() {
  return <QrCode entrance="none" text={copy.hello} />
}
