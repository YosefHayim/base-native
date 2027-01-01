import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { MatchScore, type MatchSide } from 'touchmade/match-score'

import copy from '@/copy/match-score.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { liveMatch } from './match-score-example'

export function MatchScoreShowcase() {
  const [goals, setGoals] = useState<readonly MatchSide[]>(['home', 'away'])
  const [isOver, setIsOver] = useState(false)

  const homeGoals = goals.filter(function isForHome(side) {
    return side == 'home'
  })
  const score = {
    home: homeGoals.length,
    away: goals.length - homeGoals.length,
  }

  function scoreForHome() {
    setGoals([...goals, 'home'])
  }

  function scoreForAway() {
    setGoals([...goals, 'away'])
  }

  function takeBack() {
    setGoals(goals.slice(0, -1))
  }

  function endMatch() {
    setIsOver(true)
  }

  function playAgain() {
    setGoals([])
    setIsOver(false)
  }

  return (
    <ShowcaseSheet>
      {isOver == false && (
        <MatchScore
          entrance="none"
          match={{ ...liveMatch, score }}
          title={copy.showcaseTitle}
        />
      )}

      {isOver && (
        <MatchScore
          entrance="none"
          match={{ ...liveMatch, score, status: 'finished' }}
          title={copy.showcaseTitle}
        />
      )}

      {isOver == false && (
        <View style={styles.buttons}>
          <Button
            entrance="none"
            label={copy.homeGoal}
            onPress={scoreForHome}
          />
          <Button
            entrance="none"
            label={copy.awayGoal}
            onPress={scoreForAway}
          />
          <Button
            disabled={goals.length == 0}
            entrance="none"
            label={copy.takeBack}
            variant="outline"
            onPress={takeBack}
          />
          <Button
            entrance="none"
            label={copy.endMatch}
            variant="outline"
            onPress={endMatch}
          />
        </View>
      )}

      {isOver && (
        <Button
          entrance="none"
          label={copy.playAgain}
          variant="outline"
          onPress={playAgain}
        />
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
