import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'

export function TextLinkCardPicture() {
  return (
    <Text style={styles.words}>
      {copy.outsideBefore}
      <TextLink href="https://example.com">{copy.outsideLink}</TextLink>
      {copy.outsideAfter}
    </Text>
  )
}

const styles = StyleSheet.create({
  words: {
    width: 200,
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 25,
  },
})
