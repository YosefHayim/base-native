import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'
import { type PhoneAngle, TiltCard, TiltLayer } from 'touchmade/tilt-card'

import copy from '@/copy/tilt-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  NightHarbour,
  RecordGrooves,
} from '@/examples/motion/tilt-card-pictures'

export function TiltCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layersNote} title={copy.layersTitle}>
        <ExampleCase api={copy.posterApi} name={copy.posterName} span="third">
          <TiltCard style={styles.poster}>
            <NightHarbour />
            <TiltLayer depth={60} style={styles.posterWords}>
              <Text style={styles.posterTitle}>{copy.posterTitle}</Text>
              <Text style={styles.posterLine}>{copy.posterLine}</Text>
            </TiltLayer>
          </TiltCard>
        </ExampleCase>

        <ExampleCase api={copy.strongApi} name={copy.strongName} span="third">
          <TiltCard degrees={16} style={styles.poster}>
            <RecordGrooves />
            <TiltLayer depth={40} style={styles.posterWords}>
              <Text style={styles.cardTitle}>{copy.strongTitle}</Text>
              <Text style={styles.cardLine}>{copy.strongLine}</Text>
            </TiltLayer>
          </TiltCard>
        </ExampleCase>

        <ExampleCase api={copy.quietApi} name={copy.quietName} span="third">
          <TiltCard degrees={4} light={false} style={styles.poster}>
            <View style={styles.quietCard}>
              <Text style={styles.cardLine}>{copy.quietHotel}</Text>
              <View>
                <Text style={styles.roomNumber}>{copy.quietTitle}</Text>
                <Text style={styles.cardLine}>{copy.quietLine}</Text>
              </View>
            </View>
          </TiltCard>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.phoneNote} title={copy.phoneTitle}>
        <ExampleCase api={copy.phoneApi} name={copy.phoneName} span="full">
          <CardInHand />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CardInHand() {
  const [sensor] = useState(createSensor)

  function turnPhone([across = 0]: readonly number[]) {
    sensor.turnTo({ across, down: 40 })
  }

  return (
    <View style={styles.hand}>
      <TiltCard listenToPhone={sensor.listen} style={styles.giftCard}>
        <View style={styles.gift}>
          <TiltLayer depth={50}>
            <Text style={styles.giftTitle}>{copy.phoneCardTitle}</Text>
          </TiltLayer>
          <TiltLayer depth={25}>
            <Text style={styles.giftLine}>{copy.phoneCardLine}</Text>
          </TiltLayer>
        </View>
      </TiltCard>

      <Slider
        defaultValue={[0]}
        describeValue={describeTurn}
        entrance="none"
        label={copy.phoneSlider}
        max={30}
        min={-30}
        onValueChange={turnPhone}
      />
      <Text style={styles.cardLine}>{copy.phoneStand}</Text>
    </View>
  )
}

function describeTurn(degrees: number): string {
  return `${degrees}°`
}

// Stands in for the phone's sensor: whoever listens hears every new angle.
function createSensor() {
  const listeners = new Set<(angle: PhoneAngle) => void>()

  return {
    listen(tellAngle: (angle: PhoneAngle) => void) {
      listeners.add(tellAngle)
      tellAngle({ across: 0, down: 40 })

      return function stopListening() {
        listeners.delete(tellAngle)
      }
    },
    turnTo(angle: PhoneAngle) {
      for (const tellAngle of listeners) {
        tellAngle(angle)
      }
    },
  }
}

const styles = StyleSheet.create({
  poster: {
    width: '100%',
    maxWidth: 220,
    height: 250,
  },
  posterWords: {
    position: 'absolute',
    bottom: 18,
    start: 18,
    end: 18,
    gap: 2,
  },
  posterTitle: {
    color: design.viewerInk,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  posterLine: {
    color: design.viewerInk,
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.8,
  },
  cardTitle: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  },
  cardLine: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  quietCard: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 18,
  },
  roomNumber: {
    color: design.foreground,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1,
    lineHeight: 42,
  },
  hand: {
    width: '100%',
    maxWidth: 280,
    alignItems: 'center',
    gap: 20,
  },
  giftCard: {
    width: '100%',
    height: 168,
  },
  gift: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: design.primary,
  },
  giftTitle: {
    color: design.primaryForeground,
    fontSize: 48,
    fontWeight: '600',
    letterSpacing: -1.5,
    lineHeight: 56,
  },
  giftLine: {
    color: design.primaryForeground,
    fontSize: 15,
  },
})
