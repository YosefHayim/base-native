import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { movingReasons } from '@/docs/example-apps/weighing-scale-example'

const words = copy.showcase
const FIRST_REASONS = movingReasons.slice(0, 3)

export function WeighingScaleShowcase() {
  const [weights, setWeights] = useState(FIRST_REASONS)

  const waitingReasons = movingReasons.filter(function isWaiting(reason) {
    return weights.every(function isAnother({ id }) {
      return id != reason.id
    })
  })

  function addReason() {
    setWeights([...weights, ...waitingReasons.slice(0, 1)])
  }

  function takeAllOff() {
    setWeights([])
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{words.question}</Text>
        <Text style={styles.line}>{words.line}</Text>
      </View>

      <WeighingScale
        endLabel={words.go}
        label={words.question}
        onWeightsChange={setWeights}
        startLabel={words.stay}
        weights={weights}
      />

      {waitingReasons.length > 0 && (
        <Button
          entrance="none"
          icon={<Icon height={18} name="plus" width={18} />}
          label={words.add}
          onPress={addReason}
          variant="outline"
        />
      )}

      {waitingReasons.length == 0 && (
        <Button
          entrance="none"
          icon={<Icon height={18} name="delete" width={18} />}
          label={words.clear}
          onPress={takeAllOff}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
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
    lineHeight: 18,
  },
})
