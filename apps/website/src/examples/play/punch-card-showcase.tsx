import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PunchCard } from 'touchmade/punch-card'
import { Text } from 'touchmade/text'

import copy from '@/copy/punch-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const HOLES = 10
const PUNCHES_SO_FAR = 6

export function PunchCardShowcase() {
  const [punches, setPunches] = useState(PUNCHES_SO_FAR)
  const isFull = punches == HOLES

  function startNewCard() {
    setPunches(0)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <PunchCard
        onValueChange={setPunches}
        reward={copy.showcaseReward}
        title={copy.showcaseCard}
        total={HOLES}
        value={punches}
      />

      <Button
        disabled={isFull == false}
        entrance="none"
        label={copy.showcaseNew}
        onPress={startNewCard}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
