import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from 'touchmade/questionnaire'

import copy from '@/copy/questionnaire.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const questionnairePlayground = createPlayground({
  control: Questionnaire,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/questionnaire': {
      Questionnaire,
      QuestionnaireActions,
      QuestionnaireChoice,
      QuestionnaireChoiceDescription,
      QuestionnaireChoices,
      QuestionnaireInput,
      QuestionnaireItem,
      QuestionnaireNext,
      QuestionnairePrevious,
      QuestionnaireProgress,
      QuestionnaireSubmit,
      QuestionnaireTitle,
    },
  },
  start: (
    <Questionnaire>
      <QuestionnaireProgress>{copy.progressPattern}</QuestionnaireProgress>
      <QuestionnaireItem>
        <QuestionnaireTitle>{copy.stepOneTitle}</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value={copy.choiceWeekly}>
            {copy.choiceWeeklyLabel}
            <QuestionnaireChoiceDescription>
              {copy.choiceWeeklyDetail}
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value={copy.choiceMonthly}>
            {copy.choiceMonthlyLabel}
            <QuestionnaireChoiceDescription>
              {copy.choiceMonthlyDetail}
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireActions>
          <QuestionnaireNext>{copy.next}</QuestionnaireNext>
        </QuestionnaireActions>
      </QuestionnaireItem>
      <QuestionnaireItem>
        <QuestionnaireTitle>{copy.stepTwoTitle}</QuestionnaireTitle>
        <QuestionnaireInput placeholder={copy.answerPlaceholder} />
        <QuestionnaireActions>
          <QuestionnairePrevious>{copy.previous}</QuestionnairePrevious>
          <QuestionnaireSubmit>{copy.submit}</QuestionnaireSubmit>
        </QuestionnaireActions>
      </QuestionnaireItem>
    </Questionnaire>
  ),
  alsoTries: ['QuestionnaireInput placeholder'],
  isWide: true,
})
