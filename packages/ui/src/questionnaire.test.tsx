import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from './questionnaire'

function renderQuestionnaire(onSubmit: () => void) {
  return render(
    <Questionnaire>
      <QuestionnaireProgress>
        {'Step {current} of {count}'}
      </QuestionnaireProgress>

      <QuestionnaireItem>
        <QuestionnaireTitle>First question</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="yes">Yes</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireActions>
          <QuestionnaireNext>Next</QuestionnaireNext>
        </QuestionnaireActions>
      </QuestionnaireItem>

      <QuestionnaireItem>
        <QuestionnaireTitle>Last question</QuestionnaireTitle>
        <QuestionnaireActions>
          <QuestionnaireSubmit onPress={onSubmit}>Done</QuestionnaireSubmit>
        </QuestionnaireActions>
      </QuestionnaireItem>
    </Questionnaire>,
  )
}

async function showsOnlyTheFirstStep() {
  const view = await renderQuestionnaire(vi.fn())

  expect(view.getByText('Step 1 of 2')).toBeTruthy()
  expect(view.getByText('First question')).toBeTruthy()
  expect(view.queryByText('Last question')).toBeNull()
  expect(view.queryByText('Done')).toBeNull()
}

async function movesToTheLastStep() {
  const onSubmit = vi.fn()
  const view = await renderQuestionnaire(onSubmit)

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Step 2 of 2')).toBeTruthy()
  expect(view.queryByText('First question')).toBeNull()
  expect(view.getByText('Last question')).toBeTruthy()
  expect(view.getByText('Done')).toBeTruthy()
}

describe('Questionnaire', function describeQuestionnaire() {
  test('shows only the first step', showsOnlyTheFirstStep)
  test('moves to the last step', movesToTheLastStep)
})
