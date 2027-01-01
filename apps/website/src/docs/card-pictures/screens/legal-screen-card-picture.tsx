import { LegalScreen } from 'touchmade/legal-screen'

import copy from '@/copy/legal-screen.json'

import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'

export function LegalScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <LegalScreen {...copy.terms} defaultVersion="short" />
    </ScreenCardPicture>
  )
}
