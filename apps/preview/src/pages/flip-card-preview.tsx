import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { FlipCard } from 'base-native/flip-card'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/flip-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface CardWordsProps {
  words: string
}

interface CardWithButtonProps {
  words: string
  buttonLabel: string
  onPress: () => void
}

export function FlipCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.directionNote} title={copy.directionTitle}>
        <SampleCase
          api={copy.horizontalApi}
          name={copy.horizontalName}
          span="half"
        >
          <FlipCard
            back={<CardWords words={copy.horizontalBack} />}
            front={<CardWords words={copy.horizontalFront} />}
          />
        </SampleCase>

        <SampleCase api={copy.verticalApi} name={copy.verticalName} span="half">
          <FlipCard
            back={<CardWords words={copy.verticalBack} />}
            direction="vertical"
            front={<CardWords words={copy.verticalFront} />}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.controlNote} title={copy.controlTitle}>
        <SampleCase
          api={copy.backFirstApi}
          name={copy.backFirstName}
          span="half"
        >
          <FlipCard
            back={<CardWords words={copy.backFirstBack} />}
            defaultFlipped
            front={<CardWords words={copy.backFirstFront} />}
          />
        </SampleCase>

        <SampleCase api={copy.appApi} name={copy.appName} span="half">
          <BookingCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function BookingCard() {
  const [isFlipped, setIsFlipped] = useState(false)

  function showDetails() {
    setIsFlipped(true)
  }

  function hideDetails() {
    setIsFlipped(false)
  }

  return (
    <FlipCard
      back={
        <CardWithButton
          buttonLabel={copy.appHide}
          onPress={hideDetails}
          words={copy.appBack}
        />
      }
      flipped={isFlipped}
      front={
        <CardWithButton
          buttonLabel={copy.appShow}
          onPress={showDetails}
          words={copy.appFront}
        />
      }
      pressable={false}
    />
  )
}

function CardWords({ words }: CardWordsProps) {
  return <Text style={looks.words}>{words}</Text>
}

function CardWithButton({ words, buttonLabel, onPress }: CardWithButtonProps) {
  return (
    <View style={looks.withButton}>
      <Text style={looks.words}>{words}</Text>
      <Button
        entrance="none"
        label={buttonLabel}
        onPress={onPress}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  words: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: -0.2,
    lineHeight: 25,
    textAlign: 'center',
  },
  withButton: {
    alignItems: 'center',
    gap: 14,
  },
})
