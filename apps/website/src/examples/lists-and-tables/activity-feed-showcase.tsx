import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { ActivityFeed, type ActivityItem } from 'touchmade/activity-feed'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/activity-feed.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ActivityFeedShowcase() {
  const [isChosen, setIsChosen] = useState(false)

  function toggleChoice() {
    setIsChosen(isChosen == false)
  }

  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcaseTitle}</Text>

      <ActivityFeed entrance="none" items={listItems(isChosen)} />

      <Button
        entrance="none"
        label={pickChoiceLabel(isChosen)}
        onPress={toggleChoice}
        variant="secondary"
      />
    </ShowcaseSheet>
  )
}

function listItems(isChosen: boolean): readonly ActivityItem[] {
  if (isChosen == false) {
    return copy.items
  }

  return copy.items.map(function addChoice(item) {
    if (item.id == 'paint') {
      return { ...item, changes: [copy.chosen, ...item.changes] }
    }

    return item
  })
}

function pickChoiceLabel(isChosen: boolean) {
  if (isChosen) {
    return copy.showcaseTakeBack
  }

  return copy.showcaseChoose
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
})
