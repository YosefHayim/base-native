import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { LoadingCover } from 'base-native/loading-cover'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/loading-cover.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface FlightFactProps {
  label: string
  value: string
}

export function LoadingCoverShowcase() {
  const [isChanging, setIsChanging] = useState(false)
  const [isEvening, setIsEvening] = useState(false)

  useEffect(
    function answerAfterAMoment() {
      if (isChanging == false) {
        return
      }

      const answerTimer = setTimeout(function changeFlight() {
        setIsEvening(isEvening == false)
        setIsChanging(false)
      }, ANSWER_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [isChanging, isEvening],
  )

  function startChange() {
    setIsChanging(true)
  }

  let leaves = copy.showcaseMorningLeaves
  let lands = copy.showcaseMorningLands
  let buttonLabel = copy.showcaseTakeEvening

  if (isEvening) {
    leaves = copy.showcaseEveningLeaves
    lands = copy.showcaseEveningLands
    buttonLabel = copy.showcaseTakeMorning
  }

  return (
    <ShowcaseSheet>
      <LoadingCover busy={isChanging} label={copy.showcaseBusy}>
        <View style={looks.flight}>
          <View style={looks.words}>
            <Text style={looks.title}>{copy.showcaseRoute}</Text>
            <Text style={looks.line}>{copy.showcaseDay}</Text>
          </View>

          <View style={looks.facts}>
            <FlightFact label={copy.showcaseLeaves} value={leaves} />
            <FlightFact label={copy.showcaseLands} value={lands} />
            <FlightFact
              label={copy.showcaseSeat}
              value={copy.showcaseSeatValue}
            />
          </View>

          <Button
            entrance="none"
            label={buttonLabel}
            size="lg"
            variant="secondary"
            onPress={startChange}
          />
        </View>
      </LoadingCover>
    </ShowcaseSheet>
  )
}

function FlightFact({ label, value }: FlightFactProps) {
  return (
    <View style={looks.words}>
      <Text style={looks.line}>{label}</Text>
      <Text style={looks.value}>{value}</Text>
    </View>
  )
}

const ANSWER_MILLISECONDS = 2200

const looks = StyleSheet.create({
  flight: {
    gap: 22,
  },
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  facts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  value: {
    color: design.foreground,
    fontSize: 22,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
    letterSpacing: -0.4,
  },
})
