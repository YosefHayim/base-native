import { SignedInDevices } from 'touchmade/signed-in-devices'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  devicesNow,
  laptop,
  phone,
} from '@/examples/lists-and-tables/signed-in-devices-list'

export function SignedInDevicesCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={250} cardPictureWidth={300}>
      <SignedInDevices
        devices={[phone, laptop]}
        entrance="none"
        now={devicesNow}
        thisDeviceId={phone.id}
      />
    </FittedCardPicture>
  )
}
