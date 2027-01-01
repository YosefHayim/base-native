import { LegalScreen } from 'touchmade/legal-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import copy from './words.json'

export function LegalScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <LegalScreen {...copy.terms} defaultVersion="short" />
    </ScreenCardPicture>
  )
}
