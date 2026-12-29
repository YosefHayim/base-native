import { usePathname } from 'expo-router'

import { useIsInDevice } from '@/docs/window/device-page'

import { ArrivingOffer } from './arriving-offer'
import { isOfferOn, saveOfferEmail } from './save-email'

export function WebsiteOffer() {
  const pathname = usePathname()
  const isInDevice = useIsInDevice()

  if (isOfferOn == false || isInDevice) {
    return null
  }

  return <ArrivingOffer pathname={pathname} saveEmail={saveOfferEmail} />
}
