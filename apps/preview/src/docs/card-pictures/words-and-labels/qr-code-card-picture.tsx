import { QrCode } from 'touchmade/qr-code'

import copy from '@/copy/qr-code.json'

export function QrCodeCardPicture() {
  return <QrCode entrance="none" text={copy.hello} />
}
