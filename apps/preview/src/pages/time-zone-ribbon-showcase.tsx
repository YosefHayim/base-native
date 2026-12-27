import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { listCitiesOffWork, TimeZoneRibbon } from 'base-native/time-zone-ribbon'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/time-zone-ribbon.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TimeZoneRibbonShowcase() {
  const [minutes, setMinutes] = useState(FIRST_IDEA)
  const [isSent, setIsSent] = useState(false)

  const citiesOffWork = listCitiesOffWork(copy.showcaseCities, minutes)
  const suitsEveryone = citiesOffWork.length == 0
  const time = writeClockTime(minutes)

  function describeAnswer() {
    if (isSent) {
      return `${copy.showcaseSent} ${time}`
    }

    if (suitsEveryone) {
      return `${time} ${copy.showcaseSuits}`
    }

    const cityNames = citiesOffWork.map(function readName(city) {
      return city.name
    })

    return `${copy.showcaseOffWork} ${cityNames.join(', ')}`
  }

  function send() {
    setIsSent(true)
  }

  function changeTime() {
    setIsSent(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.date}>{copy.showcaseDate}</Text>
      </View>

      <TimeZoneRibbon
        cities={copy.showcaseCities}
        disabled={isSent}
        label={copy.showcaseLabel}
        nextDayLabel={copy.friday}
        onValueChange={setMinutes}
        previousDayLabel={copy.wednesday}
        value={minutes}
      />

      <View style={looks.footer}>
        <View accessibilityLiveRegion="polite">
          <CrossFade name={String(isSent)}>
            <View style={looks.answerPlace}>
              <Text style={[looks.answer, suitsEveryone && looks.goodAnswer]}>
                {describeAnswer()}
              </Text>
            </View>
          </CrossFade>
        </View>

        <CrossFade name={String(isSent)}>
          {isSent == false && (
            <Button
              disabled={suitsEveryone == false}
              entrance="none"
              label={copy.showcaseSend}
              onPress={send}
            />
          )}

          {isSent && (
            <Button
              entrance="none"
              label={copy.showcaseChange}
              onPress={changeTime}
              variant="outline"
            />
          )}
        </CrossFade>
      </View>
    </ShowcaseSheet>
  )
}

const FIRST_IDEA = 870

function writeClockTime(minutes: number) {
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0')
  const minute = String(minutes % 60).padStart(2, '0')

  return `${hour}:${minute}`
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  date: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  footer: {
    gap: 14,
  },
  answerPlace: {
    height: 40,
    justifyContent: 'center',
  },
  answer: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  goodAnswer: {
    color: design.foreground,
    fontWeight: '600',
  },
})
