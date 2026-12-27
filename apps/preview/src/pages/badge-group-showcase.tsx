import { BadgeGroup } from 'base-native/badge-group'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/badge-group.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Notice {
  headline: string
  detail: string
}

function showNotice(notice: Notice) {
  return <NoticeRow key={notice.headline} notice={notice} />
}

export function BadgeGroupShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>
      {copy.showcaseNotices.map(showNotice)}
    </ShowcaseSheet>
  )
}

function NoticeRow({ notice }: { notice: Notice }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRead, setIsRead] = useState(false)

  function toggleDetail() {
    setIsOpen(isOpen == false)
    setIsRead(true)
  }

  return (
    <View>
      <BadgeGroup
        badge={pickBadgeWord(isRead)}
        entrance="none"
        label={notice.headline}
        onPress={toggleDetail}
      />
      <CrossFade name={String(isOpen)}>
        {isOpen && <Text style={looks.detail}>{notice.detail}</Text>}
      </CrossFade>
    </View>
  )
}

function pickBadgeWord(isRead: boolean) {
  if (isRead) {
    return copy.showcaseRead
  }

  return copy.showcaseNew
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  detail: {
    paddingTop: 8,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
