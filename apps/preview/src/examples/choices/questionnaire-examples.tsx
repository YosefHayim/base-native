import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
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
} from 'touchmade/questionnaire'
import copy from '@/copy/questionnaire.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function QuestionnaireExamples() {
  const [typedNote, setTypedNote] = useState('')

  function handleNoteChange(typed: string) {
    setTypedNote(typed)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <ExampleCase api={copy.stepsApi} name={copy.stepsName} span="full">
          <Questionnaire style={styles.sheet}>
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
              <View style={styles.laterActions}>
                <QuestionnaireSkip>{copy.skip}</QuestionnaireSkip>
                <QuestionnaireNext>{copy.next}</QuestionnaireNext>
                <QuestionnaireSubmit>{copy.submit}</QuestionnaireSubmit>
              </View>
            </QuestionnaireActions>
          </Questionnaire>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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
