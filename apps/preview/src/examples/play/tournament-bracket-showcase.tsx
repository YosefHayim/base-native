import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TournamentBracket } from 'touchmade/tournament-bracket'

import copy from '@/copy/tournament-bracket.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { canBePlayed, playMatch, summerCup } from './tournament-bracket-example'

export function TournamentBracketShowcase() {
  const [rounds, setRounds] = useState(summerCup)

  function handleMatchPress(matchId: string) {
    if (canBePlayed(rounds, matchId)) {
      setRounds(playMatch(rounds, matchId))
    }
  }

  function startAgain() {
    setRounds(summerCup)
  }

  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <TournamentBracket
        entrance="none"
        label={copy.showcaseTitle}
        rounds={rounds}
        onMatchPress={handleMatchPress}
      />

      <Button
        disabled={rounds == summerCup}
        entrance="none"
        label={copy.startAgain}
        variant="outline"
        onPress={startAgain}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
