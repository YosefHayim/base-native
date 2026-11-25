import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from 'base-native/questionnaire'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/questionnaire.json'

import { FittedSample } from './sample-frame'

interface CadenceCopy {
  choice: string
  detail: string
  label: string
}

export function QuestionnaireSample() {
  return (
    <FittedSample
      sampleHeight={questionnaireSampleHeight}
      sampleWidth={questionnaireSampleWidth}
    >
      <Questionnaire>
        <QuestionnaireProgress>{copy.progressPattern}</QuestionnaireProgress>

        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.stepOneTitle}</QuestionnaireTitle>
          <QuestionnaireDescription>
            {copy.stepOneDescription}
          </QuestionnaireDescription>
          <QuestionnaireChoices>
            {cadenceChoices.map(showCadenceChoice)}
          </QuestionnaireChoices>
        </QuestionnaireItem>

        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.stepTwoTitle}</QuestionnaireTitle>
          <QuestionnaireDescription>
            {copy.stepTwoDescription}
          </QuestionnaireDescription>
          <QuestionnaireInput placeholder={copy.answerPlaceholder} />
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
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  laterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
})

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

function readChoiceHeight(wordsHeight: number): number {
  const withChrome = wordsHeight + choiceVerticalChrome
  const isTallerThanMinimum = withChrome > theme.controlHeight

  if (isTallerThanMinimum) {
    return withChrome
  }

  return theme.controlHeight
}

function readWider(left: number, right: number): number {
  const isLeftWider = left > right

  if (isLeftWider) {
    return left
  }

  return right
}

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3

// A system-font glyph is about half the font size.
const labelAdvanceRatio = 0.5
const labelLineHeight = theme.labelSize + systemLineExtra
const titleLineHeight = theme.titleSize + systemLineExtra
const labelGlyphWidth = theme.labelSize * labelAdvanceRatio
const titleGlyphWidth = theme.titleSize * labelAdvanceRatio
const choiceBorderWidth = 1
const choiceVerticalChrome = theme.actionGap * 2 + choiceBorderWidth * 2
const choiceHorizontalChrome =
  choiceBorderWidth * 2 +
  theme.fieldPaddingHorizontal * 2 +
  theme.actionGap +
  theme.switchThumb
const choiceWordsHeight = labelLineHeight + theme.captionGap + labelLineHeight
const choiceCount = 2
const choiceGapCount = choiceCount - 1
const stepChildCount = 3
const stepGapCount = stepChildCount - 1
const rootChildCount = 3
const rootGapCount = rootChildCount - 1
const choiceHeight = readChoiceHeight(choiceWordsHeight)
const choicesHeight =
  choiceHeight * choiceCount + theme.actionGap * choiceGapCount
const stepHeight =
  titleLineHeight +
  labelLineHeight +
  choicesHeight +
  theme.dialogGap * stepGapCount
const questionnaireSampleHeight =
  labelLineHeight +
  stepHeight +
  theme.controlHeight +
  theme.dialogGap * rootGapCount
const titleWidth = copy.stepOneTitle.length * titleGlyphWidth
const descriptionWidth = copy.stepOneDescription.length * labelGlyphWidth
const weeklyChoiceWidth =
  copy.choiceWeeklyDetail.length * labelGlyphWidth + choiceHorizontalChrome
const monthlyChoiceWidth =
  copy.choiceMonthlyDetail.length * labelGlyphWidth + choiceHorizontalChrome
const previousWidth =
  copy.previous.length * labelGlyphWidth +
  theme.buttonPaddingHorizontal * 2 +
  choiceBorderWidth * 2
const skipWidth =
  copy.skip.length * labelGlyphWidth +
  theme.buttonPaddingHorizontal * 2 +
  choiceBorderWidth * 2
const nextWidth =
  copy.next.length * labelGlyphWidth +
  theme.buttonPaddingHorizontal * 2 +
  choiceBorderWidth * 2
const actionRowWidth = previousWidth + skipWidth + nextWidth + theme.actionGap
const widerChoice = readWider(weeklyChoiceWidth, monthlyChoiceWidth)
const widerHeading = readWider(titleWidth, descriptionWidth)
const widerBlock = readWider(widerChoice, widerHeading)
const questionnaireSampleWidth =
  readWider(widerBlock, actionRowWidth) + labelGlyphWidth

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
