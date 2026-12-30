import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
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
} from 'touchmade/questionnaire'

import copy from '@/copy/questionnaire.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <View style={styles.thanks}>
          <ShowcaseTitle>{copy.showcaseSentTitle}</ShowcaseTitle>
          <Text style={styles.thanksLine}>{copy.showcaseSentLine}</Text>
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

const styles = StyleSheet.create({
  thanks: {
    gap: 4,
  },
  thanksLine: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
