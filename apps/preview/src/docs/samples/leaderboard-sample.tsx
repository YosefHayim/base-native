import { Leaderboard } from 'base-native/leaderboard'
import { StyleSheet } from 'react-native'

import copy from '@/copy/leaderboard.json'

export function LeaderboardSample() {
  return (
    <Leaderboard
      label={copy.sampleLabel}
      players={copy.podiumPlayers}
      style={looks.board}
    />
  )
}

const looks = StyleSheet.create({
  board: {
    width: 220,
    alignSelf: 'center',
  },
})
