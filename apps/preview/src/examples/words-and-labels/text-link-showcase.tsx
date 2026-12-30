import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Text as KitText } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function TextLinkShowcase() {
  const [openedPage, setOpenedPage] = useState('')

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <KitText style={styles.words}>
        {copy.showcaseRulesBefore}
        <TextLink href="/terms" onOpenInApp={setOpenedPage}>
          {copy.showcaseRulesLink}
        </TextLink>
        {copy.showcaseRulesAfter}
      </KitText>

      <KitText style={styles.words}>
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

      <Text aria-live="polite" style={styles.news}>
        {openedPage != '' && `${copy.openedPage}${openedPage}`}
      </Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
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
