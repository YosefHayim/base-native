import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { PunchCard } from 'touchmade/punch-card'

import copy from '@/copy/punch-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PunchCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.whoNote} title={copy.whoTitle}>
        <SampleCase api={copy.scanApi} name={copy.scanName} span="half">
          <CardFromTheTill />
        </SampleCase>

        <SampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <PunchCard
            reward={copy.fullReward}
            title={copy.fullCard}
            total={8}
            value={8}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <SampleCase api={copy.heartApi} name={copy.heartName} span="half">
          <PunchCard
            defaultValue={2}
            hole="heart"
            reward={copy.heartReward}
            title={copy.heartCard}
            total={5}
          />
        </SampleCase>

        <SampleCase api={copy.starApi} name={copy.starName} span="half">
          <PunchCard
            defaultValue={11}
            hole="star"
            reward={copy.starReward}
            title={copy.starCard}
            total={20}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={looks.cardWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <PunchCard
                defaultValue={3}
                labels={hebrewWords}
                reward={copy.hebrewReward}
                title={copy.hebrewCard}
                total={7}
              />
            </DirectionProvider>
          </View>
        </SampleCase>

        <SampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <PunchCard
            defaultValue={4}
            disabled={true}
            reward={copy.pausedReward}
            title={copy.pausedCard}
            total={6}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.till}>
      <PunchCard
        reward={copy.scanReward}
        title={copy.scanCard}
        total={9}
        value={punches}
      />

      <View style={looks.buttons}>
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

const looks = StyleSheet.create({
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
