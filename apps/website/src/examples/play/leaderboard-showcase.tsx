import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Leaderboard } from 'touchmade/leaderboard'

import copy from '@/copy/leaderboard.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function LeaderboardShowcase() {
  const [rideCount, setRideCount] = useState(0)
  const nextRide = copy.showcaseRides[rideCount]
  const doneRides = copy.showcaseRides.slice(0, rideCount)

  let ownDistance = 0

  for (const ride of doneRides) {
    ownDistance += ride
  }

  const riders = copy.showcasePlayers.map(function addOwnRides(player) {
    if (player.id == copy.showcaseOwnId) {
      return { ...player, points: player.points + ownDistance }
    }

    return player
  })

  function addRide() {
    setRideCount(rideCount + 1)
  }

  function startAgain() {
    setRideCount(0)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
      </View>

      <Leaderboard
        label={copy.showcaseTitle}
        maxHeight={224}
        ownId={copy.showcaseOwnId}
        players={riders}
      />

      {nextRide != null && (
        <Button
          entrance="none"
          label={`${copy.showcaseAdd}, ${nextRide} km`}
          onPress={addRide}
        />
      )}

      {nextRide == null && (
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={startAgain}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
