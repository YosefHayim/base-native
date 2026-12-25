import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/dropdown-menu.json'

import { StillMenu, StillRow } from './still-parts'

export function DropdownMenuSample() {
  return (
    <View style={looks.stack}>
      <Button
        entrance="none"
        label={copy.trigger}
        size="small"
        variant="outline"
      />
      <View style={looks.menu}>
        <StillMenu>
          <StillRow isHighlighted label={rename} />
          <StillRow label={duplicate} />
          <StillRow isDestructive label={remove} />
        </StillMenu>
      </View>
    </View>
  )
}

const rename = 'Rename'
const duplicate = 'Duplicate'
const remove = 'Delete'
const menuWidth = 180

const looks = StyleSheet.create({
  stack: {
    alignItems: 'center',
    gap: theme.captionGap,
  },
  menu: {
    width: menuWidth,
  },
})
