import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { PunchCard } from 'touchmade/punch-card'

import copy from '@/copy/punch-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PunchCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.whoNote} title={copy.whoTitle}>
        <ExampleCase api={copy.scanApi} name={copy.scanName} span="half">
          <CardFromTheTill />
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <PunchCard
            reward={copy.fullReward}
            title={copy.fullCard}
            total={8}
            value={8}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <ExampleCase api={copy.heartApi} name={copy.heartName} span="half">
          <PunchCard
            defaultValue={2}
            hole="heart"
            reward={copy.heartReward}
            title={copy.heartCard}
            total={5}
          />
        </ExampleCase>

        <ExampleCase api={copy.starApi} name={copy.starName} span="half">
          <PunchCard
            defaultValue={11}
            hole="star"
            reward={copy.starReward}
            title={copy.starCard}
            total={20}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.cardWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <PunchCard
                defaultValue={3}
                words={hebrewWords}
                reward={copy.hebrewReward}
                title={copy.hebrewCard}
                total={7}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <PunchCard
            defaultValue={4}
            disabled={true}
            reward={copy.pausedReward}
            title={copy.pausedCard}
            total={6}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CardFromTheTill() {
  const [punches, setPunches] = useState(3)

  function buyThree() {
    setPunches(punches + 3)
  }

  function startAgain() {
    setPunches(3)
  }

  return (
    <View style={styles.till}>
      <PunchCard
        reward={copy.scanReward}
        title={copy.scanCard}
        total={9}
        value={punches}
      />

      <View style={styles.buttons}>
        <Button
          disabled={punches >= 9}
          label={copy.scanBuy}
          onPress={buyThree}
          size="sm"
          variant="outline"
        />
        <Button
          label={copy.scanAgain}
          onPress={startAgain}
          size="sm"
          variant="ghost"
        />
      </View>
    </View>
  )
}

const hebrewWords = {
  punchesLeft(count: number) {
    return `עוד ${count}`
  },
  cardFull: 'הכרטיס מלא',
  punchesOf(count: number, total: number) {
    return `${count} מתוך ${total} נוקבו`
  },
  howToPunch: 'מנקב את החור הבא',
}

const styles = StyleSheet.create({
  till: {
    width: '100%',
    maxWidth: 380,
    gap: 16,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardWidth: {
    width: '100%',
    maxWidth: 380,
  },
})
