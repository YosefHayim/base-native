import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FlipCard } from 'touchmade/flip-card'

import copy from '@/copy/flip-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface CardWordsProps {
  words: string
}

interface CardWithButtonProps {
  words: string
  buttonLabel: string
  onPress: () => void
}

export function FlipCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.directionNote} title={copy.directionTitle}>
        <ExampleCase
          api={copy.horizontalApi}
          name={copy.horizontalName}
          span="half"
        >
          <FlipCard
            back={<CardWords words={copy.horizontalBack} />}
            front={<CardWords words={copy.horizontalFront} />}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.verticalApi}
          name={copy.verticalName}
          span="half"
        >
          <FlipCard
            back={<CardWords words={copy.verticalBack} />}
            direction="vertical"
            front={<CardWords words={copy.verticalFront} />}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.controlNote} title={copy.controlTitle}>
        <ExampleCase
          api={copy.backFirstApi}
          name={copy.backFirstName}
          span="half"
        >
          <FlipCard
            back={<CardWords words={copy.backFirstBack} />}
            defaultFlipped
            front={<CardWords words={copy.backFirstFront} />}
          />
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <BookingCard />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
  return <Text style={styles.words}>{words}</Text>
}

function CardWithButton({ words, buttonLabel, onPress }: CardWithButtonProps) {
  return (
    <View style={styles.withButton}>
      <Text style={styles.words}>{words}</Text>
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

const styles = StyleSheet.create({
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
