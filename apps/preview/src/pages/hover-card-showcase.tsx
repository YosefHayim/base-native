import { Button } from 'base-native/button'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/hover-card.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.comment}>
        <Text style={looks.body}>{copy.showcase.comment}</Text>

        <HoverCard entrance="none">
          <HoverCardTrigger>
            <Text style={looks.name}>{copy.showcase.name}</Text>
          </HoverCardTrigger>

          <HoverCardContent align="start" side="top">
            <View style={looks.person}>
              <View style={looks.words}>
                <Text style={looks.personName}>{copy.showcase.name}</Text>
                <Text style={looks.line}>{copy.showcase.role}</Text>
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

const looks = StyleSheet.create({
  comment: {
    gap: 8,
  },
  body: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  name: {
    color: theme.mutedForeground,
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
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
