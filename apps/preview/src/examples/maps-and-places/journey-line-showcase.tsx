import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { JourneyLine, type JourneyStop } from 'touchmade/journey-line'

import copy from '@/copy/journey-line.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const FIRST_NOW = 878
const DELAY_STEP = 12

function readExpected(stop: JourneyStop) {
  if (stop.expected == null) {
    return stop.planned
  }

  return stop.expected
}

export function JourneyLineShowcase() {
  const [stops, setStops] = useState<JourneyStop[]>(copy.showcaseStops)
  const [now, setNow] = useState(FIRST_NOW)

  const stopsAhead = stops.filter(function isAhead(stop) {
    return stop.skipped != true && readExpected(stop) > now
  })

  function delayStopsAhead() {
    const laterStops = stops.map(function delayIfAhead(stop) {
      if (readExpected(stop) <= now) {
        return stop
      }

      return { ...stop, expected: readExpected(stop) + DELAY_STEP }
    })

    setStops(laterStops)
  }

  function travelOn() {
    const [reached, following] = stopsAhead

    if (reached == null) {
      return
    }

    if (following == null) {
      setNow(readExpected(reached))
      return
    }

    const halfLeg = (readExpected(following) - readExpected(reached)) / 2

    setNow(readExpected(reached) + halfLeg)
  }

  function startAgain() {
    setStops(copy.showcaseStops)
    setNow(FIRST_NOW)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.date}>{copy.showcaseDate}</Text>
      </View>

      <JourneyLine label={copy.showcaseTitle} now={now} stops={stops} />

      <CrossFade name={String(stopsAhead.length == 0)}>
        {stopsAhead.length == 0 && (
          <Button
            entrance="none"
            label={copy.showcaseRestart}
            onPress={startAgain}
          />
        )}

        {stopsAhead.length > 0 && (
          <View style={styles.buttons}>
            <View style={styles.button}>
              <Button
                entrance="none"
                label={copy.showcaseDelay}
                onPress={delayStopsAhead}
                variant="outline"
              />
            </View>
            <View style={styles.button}>
              <Button
                entrance="none"
                label={copy.showcaseNext}
                onPress={travelOn}
              />
            </View>
          </View>
        )}
      </CrossFade>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  date: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flexGrow: 1,
  },
})
