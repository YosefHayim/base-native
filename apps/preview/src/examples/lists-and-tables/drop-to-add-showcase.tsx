import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DropToAdd, type NewItemPlace } from 'touchmade/drop-to-add'

import copy from '@/copy/drop-to-add.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type Plan = (typeof copy.showcase.start)[number]

export function DropToAddShowcase() {
  const [plans, setPlans] = useState(copy.showcase.start)

  function startAgain() {
    setPlans(copy.showcase.start)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcase.heading}</Text>
        <Text style={styles.line}>{copy.showcase.line}</Text>
      </View>

      <DropToAdd
        createItem={pickNextIdea}
        hint={copy.showcase.hint}
        items={plans}
        label={copy.showcase.listLabel}
        onItemsChange={setPlans}
      />

      <Button
        disabled={plans == copy.showcase.start}
        entrance="none"
        label={copy.showcase.again}
        onPress={startAgain}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

// After the last idea the first one comes again.
function pickNextIdea({ items }: NewItemPlace<Plan>): Plan {
  const addedCount = items.length - copy.showcase.start.length
  const nextIdea = copy.showcase.ideas[addedCount % copy.showcase.ideas.length]

  return {
    id: `idea-${addedCount}`,
    label: nextIdea?.label ?? copy.newRow,
    description: nextIdea?.description ?? '',
  }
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
