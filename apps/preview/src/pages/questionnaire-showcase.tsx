import { Button } from 'base-native/button'
import { design } from 'base-native/design'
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
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from 'base-native/questionnaire'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/questionnaire.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface DogChoice {
  value: string
  label: string
  detail: string
}

export function QuestionnaireShowcase() {
  const [houseNote, setHouseNote] = useState('')
  const [isSent, setIsSent] = useState(false)

  function handleSubmit() {
    setIsSent(true)
  }

  function handleRestartPress() {
    setHouseNote('')
    setIsSent(false)
  }

  if (isSent) {
    return (
      <ShowcaseSheet>
        <View style={looks.thanks}>
          <Text style={looks.thanksTitle}>{copy.showcaseSentTitle}</Text>
          <Text style={looks.thanksLine}>{copy.showcaseSentLine}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcaseRestart}
          onPress={handleRestartPress}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <Questionnaire>
        <QuestionnaireProgress>{copy.progressPattern}</QuestionnaireProgress>

        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.showcasePullTitle}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {copy.showcasePullChoices.map(showDogChoice)}
          </QuestionnaireChoices>
        </QuestionnaireItem>

        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.showcasePaceTitle}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {copy.showcasePaceChoices.map(showDogChoice)}
          </QuestionnaireChoices>
        </QuestionnaireItem>

        <QuestionnaireItem>
          <QuestionnaireTitle>{copy.showcaseNoteTitle}</QuestionnaireTitle>
          <QuestionnaireDescription>
            {copy.showcaseNoteLine}
          </QuestionnaireDescription>
          <QuestionnaireInput
            onChangeText={setHouseNote}
            placeholder={copy.showcaseNotePlaceholder}
            value={houseNote}
          />
        </QuestionnaireItem>

        <QuestionnaireActions>
          <QuestionnairePrevious>{copy.previous}</QuestionnairePrevious>
          <QuestionnaireNext>{copy.next}</QuestionnaireNext>
          <QuestionnaireSubmit onPress={handleSubmit}>
            {copy.showcaseSend}
          </QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </ShowcaseSheet>
  )
}

function showDogChoice(choice: DogChoice) {
  return (
    <QuestionnaireChoice key={choice.value} value={choice.value}>
      {choice.label}
      <QuestionnaireChoiceDescription>
        {choice.detail}
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
  )
}

const looks = StyleSheet.create({
  thanks: {
    gap: 4,
  },
  thanksTitle: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  thanksLine: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
