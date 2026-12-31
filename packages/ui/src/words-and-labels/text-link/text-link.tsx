import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../text/text'
import { LinkText, type TextLinkProps } from './parts'

export function TextLink({ children, ...settings }: TextLinkProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let arrow = '↗'

  if (isRightToLeft) {
    arrow = '↖'
  }

  return (
    <LinkText
      {...settings}
      spoken={children}
      linkStyle={styles.link}
      pressedStyle={styles.pressed}
    >
      {function showLink(isOutside) {
        return (
          <>
            <Text style={styles.words}>{children}</Text>
            {isOutside && `${SPACE_THAT_HOLDS}${arrow}${AS_PLAIN_TEXT}`}
          </>
        )
      }}
    </LinkText>
  )
}

// A space that never breaks, so the arrow stays with the last word. The last
// sign asks for a plain arrow where a phone would draw an emoji.
const SPACE_THAT_HOLDS = '\u00A0'
const AS_PLAIN_TEXT = '\uFE0E'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    link: {
      color: design.primaryInk,
    },
    pressed: {
      color: design.mutedForeground,
    },
    words: {
      textDecorationLine: 'underline',
    },
  })

  return styles
}

prepareStyles(createStyles)
