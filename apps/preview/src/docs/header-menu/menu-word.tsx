import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import { HoverLink } from '../hover-link'
import type { Menu } from './menus'

interface MenuWordProps {
  menu: Menu
  isCurrent: boolean
}

// The word itself still leads to its page.
export function MenuWord({ menu, isCurrent }: MenuWordProps) {
  return (
    <HoverLink
      href={menu.href}
      hoveredStyle={null}
      isCurrent={isCurrent}
      style={looks.word}
    >
      <Text style={[looks.label, isCurrent && looks.currentLabel]}>
        {menu.label}
      </Text>
    </HoverLink>
  )
}

const looks = StyleSheet.create({
  word: {
    height: 44,
    justifyContent: 'center',
    paddingStart: 12,
    paddingEnd: 4,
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
