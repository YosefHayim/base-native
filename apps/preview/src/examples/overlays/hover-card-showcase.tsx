import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'

import copy from '@/copy/hover-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function HoverCardShowcase() {
  const [isFollowing, setIsFollowing] = useState(false)

  function handleFollowPress() {
    setIsFollowing(isFollowing == false)
  }

  let followWords = copy.showcase.follow

  if (isFollowing) {
    followWords = copy.showcase.following
  }

  return (
    <ShowcaseSheet>
      <View style={styles.comment}>
        <Text style={styles.body}>{copy.showcase.comment}</Text>

        <HoverCard entrance="none">
          <HoverCardTrigger>
            <Text style={styles.name}>{copy.showcase.name}</Text>
          </HoverCardTrigger>

          <HoverCardContent align="start" side="top">
            <View style={styles.person}>
              <View style={styles.words}>
                <Text style={styles.personName}>{copy.showcase.name}</Text>
                <Text style={styles.line}>{copy.showcase.role}</Text>
              </View>

              <Button
                entrance="none"
                label={followWords}
                variant="outline"
                onPress={handleFollowPress}
              />
            </View>
          </HoverCardContent>
        </HoverCard>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  comment: {
    gap: 8,
  },
  body: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  name: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  person: {
    gap: 12,
  },
  words: {
    gap: 4,
  },
  personName: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
