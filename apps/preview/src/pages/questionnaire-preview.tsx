import { design } from 'base-native/design'
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from 'base-native/questionnaire'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/questionnaire.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ChoiceCopy {
  choice: string
  detail: string
  label: string
}

const STEP_ONE_CHOICES: readonly ChoiceCopy[] = [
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

function showStepOneChoice(choiceCopy: ChoiceCopy) {
  return (
    <QuestionnaireChoice key={choiceCopy.choice} value={choiceCopy.choice}>
      {choiceCopy.label}
      <QuestionnaireChoiceDescription>
        {choiceCopy.detail}
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
  )
}

export function QuestionnairePreview() {
  const [typedNote, setTypedNote] = useState('')

  function handleNoteChange(typed: string) {
    setTypedNote(typed)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <SampleCase api={copy.stepsApi} name={copy.stepsName} span="full">
          <Questionnaire style={looks.sheet}>
            <QuestionnaireProgress>
              {copy.progressPattern}
            </QuestionnaireProgress>

            <QuestionnaireItem>
              <QuestionnaireTitle>{copy.stepOneTitle}</QuestionnaireTitle>

              <QuestionnaireDescription>
                {copy.stepOneDescription}
              </QuestionnaireDescription>

              <QuestionnaireChoices>
                {STEP_ONE_CHOICES.map(showStepOneChoice)}
              </QuestionnaireChoices>

              <QuestionnaireError />
            </QuestionnaireItem>

            <QuestionnaireItem>
              <QuestionnaireTitle>{copy.stepTwoTitle}</QuestionnaireTitle>

              <QuestionnaireDescription>
                {copy.stepTwoDescription}
              </QuestionnaireDescription>

              <QuestionnaireInput
                placeholder={copy.answerPlaceholder}
                value={typedNote}
                onChangeText={handleNoteChange}
              />
            </QuestionnaireItem>

            <QuestionnaireActions>
              <QuestionnairePrevious>{copy.previous}</QuestionnairePrevious>
              <View style={looks.laterActions}>
                <QuestionnaireSkip>{copy.skip}</QuestionnaireSkip>
                <QuestionnaireNext>{copy.next}</QuestionnaireNext>
                <QuestionnaireSubmit>{copy.submit}</QuestionnaireSubmit>
              </View>
            </QuestionnaireActions>
          </Questionnaire>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  laterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
})
