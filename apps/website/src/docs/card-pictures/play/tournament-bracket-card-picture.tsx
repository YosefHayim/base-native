import { StyleSheet, View } from 'react-native'
import { TournamentBracket } from 'touchmade/tournament-bracket'

import copy from '@/copy/tournament-bracket.json'
import { finishedCup } from '@/examples/play/tournament-bracket-example'

export function TournamentBracketCardPicture() {
  return (
    <View style={styles.plate}>
      <TournamentBracket
        defaultRound={1}
        entrance="none"
        followedTeamId="harbor"
        label={copy.showcaseTitle}
        rounds={finishedCup}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 300,
  },
})
