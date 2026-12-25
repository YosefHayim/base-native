import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from 'base-native/questionnaire'

import copy from '@/copy/questionnaire.json'

import { ClippedSample } from './clipped-sample'

interface CadenceCopy {
  choice: string
  detail: string
  label: string
}

export function QuestionnaireSample() {
  return (
    <ClippedSample>
      <Questionnaire>
        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.stepOneTitle}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {cadenceChoices.map(showCadenceChoice)}
          </QuestionnaireChoices>
        </QuestionnaireItem>
      </Questionnaire>
    </ClippedSample>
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
