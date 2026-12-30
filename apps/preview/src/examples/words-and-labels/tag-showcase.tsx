import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Tag } from 'touchmade/tag'

import copy from '@/copy/tag.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        onRemove={function removeGuest() {
          setRemovedGuests([...removedGuests, guest])
        }}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>
          {invitedGuests.length} {copy.showcaseCountLine}
        </Text>
      </View>

      <View style={styles.guests}>{invitedGuests.map(showGuest)}</View>

      <View style={styles.restore}>
        {removedGuests.length > 0 && (
          <Button
            entrance="none"
            label={copy.showcaseRestore}
            onPress={inviteEveryone}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  restore: {
    minHeight: design.controlHeightSmall,
  },
  guests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
