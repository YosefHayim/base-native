import { HelpScreen } from 'touchmade/help-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import copy from './words.json'

export function HelpScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <HelpScreen questions={copy.questions} />
    </ScreenCardPicture>
  )
}
