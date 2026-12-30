import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BadgeLink } from 'touchmade/badge-link'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'

import copy from '@/copy/badge-link.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Notice {
  headline: string
  detail: string
}

function showNotice(notice: Notice) {
  return <NoticeRow key={notice.headline} notice={notice} />
}

export function BadgeLinkShowcase() {
  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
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
      <BadgeLink
        badge={pickBadgeWord(isRead)}
        entrance="none"
        label={notice.headline}
        onPress={toggleDetail}
      />
      <CrossFade name={String(isOpen)}>
        {isOpen && <Text style={styles.detail}>{notice.detail}</Text>}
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

const styles = StyleSheet.create({
  detail: {
    paddingTop: 8,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
