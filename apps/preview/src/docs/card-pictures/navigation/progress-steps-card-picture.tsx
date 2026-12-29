import { design } from 'touchmade/design'
import { ProgressSteps } from 'touchmade/progress-steps'

import copy from '@/copy/progress-steps.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ProgressStepsCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={progressCardPictureHeight}
      cardPictureWidth={design.dialogMaxWidth}
    >
      <ProgressSteps
        currentLead={copy.currentLead}
        entrance="none"
        layout="horizontal"
        defaultValue={copy.startingId}
        steps={copy.steps.slice(0, shownStepCount)}
      />
    </FittedCardPicture>
  )
}

const shownStepCount = 3
const progressCardPictureHeight = 90
