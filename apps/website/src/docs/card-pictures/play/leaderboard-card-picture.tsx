import { StyleSheet } from 'react-native'
import { Leaderboard } from 'touchmade/leaderboard'

import copy from '@/copy/leaderboard.json'

export function LeaderboardCardPicture() {
  return (
    <Leaderboard
      label={copy.sampleLabel}
      players={copy.podiumPlayers}
      style={styles.board}
    />
  )
}

const styles = StyleSheet.create({
  board: {
    width: 220,
    alignSelf: 'center',
  },
})
