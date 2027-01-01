import { StyleSheet, View } from 'react-native'
import { TournamentBracket } from 'touchmade/tournament-bracket'
import { finishedCup } from './example'
import copy from './words.json'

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
