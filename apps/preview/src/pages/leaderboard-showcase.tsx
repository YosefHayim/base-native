import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Leaderboard } from 'base-native/leaderboard'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/leaderboard.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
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
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
