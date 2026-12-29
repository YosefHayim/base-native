import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Text as KitText } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TextLinkShowcase() {
  const [openedPage, setOpenedPage] = useState('')

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <KitText style={looks.words}>
        {copy.showcaseRulesBefore}
        <TextLink href="/terms" onOpenInApp={setOpenedPage}>
          {copy.showcaseRulesLink}
        </TextLink>
        {copy.showcaseRulesAfter}
      </KitText>

      <KitText style={looks.words}>
        {copy.showcaseWayBefore}
        <TextLink href="https://example.com/route">
          {copy.showcaseWayLink}
        </TextLink>
        {copy.showcaseWayAfter}
        <TextLink href="mailto:hello@example.com">
          {copy.showcaseMailLink}
        </TextLink>
        {copy.showcaseMailAfter}
      </KitText>

      <Text aria-live="polite" style={looks.news}>
        {openedPage != '' && `${copy.openedPage}${openedPage}`}
      </Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  words: {
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 25,
  },
  news: {
    minHeight: 19,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
