import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import { HoverLink } from '@/docs/shell/hover-link'
import type { Menu, pricingWord } from './menus'

interface MenuWordProps {
  word: Menu | typeof pricingWord
  isCurrent: boolean
}

// The word of a menu still leads to its page.
export function MenuWord({ word, isCurrent }: MenuWordProps) {
  return (
    <HoverLink
      href={word.href}
      hoveredStyle={null}
      isCurrent={isCurrent}
      style={looks.word}
    >
      <Text style={[looks.label, isCurrent && looks.currentLabel]}>
        {word.label}
      </Text>
    </HoverLink>
  )
}

const looks = StyleSheet.create({
  word: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  currentLabel: {
    color: design.foreground,
  },
})
