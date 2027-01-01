import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect } from 'storybook/test'
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
} from 'touchmade/questionnaire'

import copy from '@/copy/questionnaire.json'
import { QuestionnaireExamples } from '@/examples/choices/questionnaire-examples'

const words = {
  red: 'Red',
  blue: 'Blue',
  small: 'Small',
  large: 'Large',
  back: 'Back',
  next: 'Next',
}

function QuestionsOfAnApp() {
  const [colorAnswer, setColorAnswer] = useState('nothing yet')
  const [sizeAnswer, setSizeAnswer] = useState('nothing yet')

  return (
    <Questionnaire>
      <QuestionnaireItem>
        <QuestionnaireChoices onValueChange={setColorAnswer}>
          <QuestionnaireChoice value="red">{words.red}</QuestionnaireChoice>
          <QuestionnaireChoice value="blue">{words.blue}</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem>
        <QuestionnaireChoices
          defaultValue="small"
          onValueChange={setSizeAnswer}
        >
          <QuestionnaireChoice value="small">{words.small}</QuestionnaireChoice>
          <QuestionnaireChoice value="large">{words.large}</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnairePrevious>{words.back}</QuestionnairePrevious>
      <QuestionnaireNext>{words.next}</QuestionnaireNext>
      <Text>
        The app heard {colorAnswer} and {sizeAnswer}
      </Text>
    </Questionnaire>
  )
}

function AnswerOfTheApp() {
  return (
    <Questionnaire>
      <QuestionnaireItem>
        <QuestionnaireChoices value="red">
          <QuestionnaireChoice value="red">{words.red}</QuestionnaireChoice>
          <QuestionnaireChoice value="blue">{words.blue}</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
    </Questionnaire>
  )
}

const meta = {
  title: 'Questionnaire',
  component: QuestionnaireExamples,
} satisfies Meta<typeof QuestionnaireExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheFirstStep({ canvas }: PlayStep) {
  await expect(canvas.getByText('Question 1 of 2')).toBeVisible()

  await expect(canvas.getByRole('button', { name: copy.next })).toBeVisible()
}

async function hearEveryAnswer({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: words.blue }))
  await expect(
    canvas.getByText('The app heard blue and nothing yet'),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: words.next }))
  await expect(canvas.getByRole('radio', { name: words.small })).toBeChecked()

  await userEvent.click(canvas.getByRole('radio', { name: words.large }))
  await expect(canvas.getByRole('radio', { name: words.large })).toBeChecked()
  await expect(canvas.getByText('The app heard blue and large')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: words.back }))
  await expect(canvas.getByRole('radio', { name: words.blue })).toBeChecked()
}

async function keepTheAnswerOfTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: words.blue }))
  await expect(canvas.getByRole('radio', { name: words.red })).toBeChecked()
  await expect(
    canvas.getByRole('radio', { name: words.blue }),
  ).not.toBeChecked()
}

export const TheAppHearsEveryAnswer: Story = {
  render: QuestionsOfAnApp,
  play: hearEveryAnswer,
}

export const TheAppDecidesTheAnswer: Story = {
  render: AnswerOfTheApp,
  play: keepTheAnswerOfTheApp,
}

export const Steps: Story = {
  play: showTheFirstStep,
}
