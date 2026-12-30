import { StyleSheet, View } from 'react-native'
import { MatchScore } from 'touchmade/match-score'

import { liveMatch } from '@/examples/play/match-score-example'

export function MatchScoreCardPicture() {
  return (
    <View style={looks.plate}>
      <MatchScore entrance="none" match={liveMatch} />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    width: 300,
  },
})
