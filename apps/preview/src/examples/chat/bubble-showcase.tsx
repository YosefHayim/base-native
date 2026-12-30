import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent, BubbleGroup } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'

import copy from '@/copy/bubble.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function BubbleShowcase() {
  const [chosenTime, setChosenTime] = useState('')

  function handleMorning() {
    setChosenTime(copy.showcaseMorning)
  }

  function handleAfternoon() {
    setChosenTime(copy.showcaseAfternoon)
  }

  function handleChange() {
    setChosenTime('')
  }

  return (
    <ShowcaseSheet>
      <BubbleGroup>
        <Bubble entrance="none" variant="secondary">
          <BubbleContent>{copy.showcaseQuestion}</BubbleContent>
        </Bubble>

        <CrossFade name={chosenTime}>
          <Answer
            chosenTime={chosenTime}
            onAfternoon={handleAfternoon}
            onChange={handleChange}
            onMorning={handleMorning}
          />
        </CrossFade>
      </BubbleGroup>
    </ShowcaseSheet>
  )
}

interface AnswerProps {
  chosenTime: string
  onMorning: () => void
  onAfternoon: () => void
  onChange: () => void
}

function Answer({ chosenTime, onMorning, onAfternoon, onChange }: AnswerProps) {
  if (chosenTime == '') {
    return (
      <View style={styles.choices}>
        <Button
          label={copy.showcaseMorning}
          variant="outline"
          onPress={onMorning}
        />
        <Button
          label={copy.showcaseAfternoon}
          variant="outline"
          onPress={onAfternoon}
        />
      </View>
    )
  }

  return (
    <BubbleGroup>
      <Bubble align="end" entrance="fade">
        <BubbleContent>{chosenTime}</BubbleContent>
      </Bubble>

      <Bubble entrance="fade" variant="secondary">
        <BubbleContent>{copy.showcaseConfirmed}</BubbleContent>
      </Bubble>

      <View style={styles.choices}>
        <Button
          label={copy.showcaseChange}
          size="sm"
          variant="ghost"
          onPress={onChange}
        />
      </View>
    </BubbleGroup>
  )
}

const styles = StyleSheet.create({
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
  },
})
