import { QrCode } from 'touchmade/qr-code'

import copy from './words.json'

export function QrCodeCardPicture() {
  return <QrCode entrance="none" text={copy.hello} />
}
