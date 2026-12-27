import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'
import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/activity-feed.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ApprovalProps {
  isApproved: boolean
}

export function ActivityFeedShowcase() {
  const [isApproved, setIsApproved] = useState(false)

  function toggleApproval() {
    setIsApproved(isApproved == false)
  }

  const actionLabel = readActionLabel(isApproved)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <CrossFade name={String(isApproved)}>
        <ActivityFeed entrance="none" layout="connected">
          <ActivityFeedItem
            action={copy.showcaseFloristAction}
            fileName={copy.showcaseFloristFile}
            personName={copy.showcaseFlorist}
            timeLabel={copy.showcaseFloristTime}
            unreadLabel={copy.unreadLabel}
          />
          <ActivityFeedItem
            action={copy.showcaseCoupleAction}
            unread
            message={copy.showcaseCoupleNote}
            personName={copy.showcaseCouple}
            timeLabel={copy.showcaseCoupleTime}
            unreadLabel={copy.unreadLabel}
          />
          {showApproval({ isApproved })}
        </ActivityFeed>
      </CrossFade>

      <Button
        entrance="none"
        label={actionLabel}
        onPress={toggleApproval}
        variant="secondary"
      />
    </ShowcaseSheet>
  )
}

// A function, not a component: the feed gives each direct child its connector.
function showApproval({ isApproved }: ApprovalProps) {
  if (isApproved == false) {
    return null
  }

  return (
    <ActivityFeedItem
      action={copy.showcaseYouAction}
      personName={copy.showcaseYou}
      timeLabel={copy.showcaseYouTime}
      unreadLabel={copy.unreadLabel}
    />
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
})

function readActionLabel(isApproved: boolean): string {
  if (isApproved) {
    return copy.showcaseUndo
  }

  return copy.showcaseApprove
}
