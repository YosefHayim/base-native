import { Button } from 'base-native/button'
import { Tag } from 'base-native/tag'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tag.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TagShowcase() {
  const [removedGuests, setRemovedGuests] = useState<string[]>([])

  const invitedGuests = copy.showcaseGuests.filter(function isInvited(guest) {
    return removedGuests.includes(guest) == false
  })

  function inviteEveryone() {
    setRemovedGuests([])
  }

  function showGuest(guest: string) {
    return (
      <Tag
        key={guest}
        entrance="none"
        label={guest}
        onClose={function removeGuest() {
          setRemovedGuests([...removedGuests, guest])
        }}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {invitedGuests.length} {copy.showcaseCountLine}
        </Text>
      </View>

      <View style={looks.guests}>{invitedGuests.map(showGuest)}</View>

      <View style={looks.restore}>
        {removedGuests.length > 0 && (
          <Button
            entrance="none"
            label={copy.showcaseRestore}
            onPress={inviteEveryone}
            size="small"
            variant="outline"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  restore: {
    minHeight: theme.controlHeightSmall,
  },
  guests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
