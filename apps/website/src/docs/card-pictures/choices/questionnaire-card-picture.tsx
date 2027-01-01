import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from 'touchmade/questionnaire'

import copy from '@/copy/questionnaire.json'

import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'

interface CadenceCopy {
  choice: string
  detail: string
  label: string
}

export function QuestionnaireCardPicture() {
  return (
    <ClippedCardPicture>
      <Questionnaire>
        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.stepOneTitle}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {cadenceChoices.map(showCadenceChoice)}
          </QuestionnaireChoices>
        </QuestionnaireItem>
      </Questionnaire>
    </ClippedCardPicture>
  )
}

function showCadenceChoice(cadence: CadenceCopy) {
  return (
    <QuestionnaireChoice key={cadence.choice} value={cadence.choice}>
      {cadence.label}
      <QuestionnaireChoiceDescription>
        {cadence.detail}
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
  )
}

const cadenceChoices: readonly CadenceCopy[] = [
  {
    choice: copy.choiceWeekly,
    detail: copy.choiceWeeklyDetail,
    label: copy.choiceWeeklyLabel,
  },
  {
    choice: copy.choiceMonthly,
    detail: copy.choiceMonthlyDetail,
    label: copy.choiceMonthlyLabel,
  },
]
