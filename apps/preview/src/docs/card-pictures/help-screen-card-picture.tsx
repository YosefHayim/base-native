import { HelpScreen } from 'touchmade/help-screen'

import copy from '@/copy/help-screen.json'

import { ScreenCardPicture } from './screen-card-picture'

export function HelpScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <HelpScreen questions={copy.questions} />
    </ScreenCardPicture>
  )
}
