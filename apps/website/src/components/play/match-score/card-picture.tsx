import { StyleSheet, View } from 'react-native'
import { MatchScore } from 'touchmade/match-score'

import { liveMatch } from './example'

export function MatchScoreCardPicture() {
  return (
    <View style={styles.plate}>
      <MatchScore entrance="none" match={liveMatch} />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 300,
  },
})
