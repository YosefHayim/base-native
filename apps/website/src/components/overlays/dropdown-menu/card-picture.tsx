import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { StillMenu, StillRow } from '@/docs/card-pictures/still-parts'
import copy from './words.json'

export function DropdownMenuCardPicture() {
  return (
    <View style={styles.stack}>
      <Button
        entrance="none"
        label={copy.trigger}
        size="sm"
        variant="outline"
      />
      <View style={styles.menu}>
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

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
    gap: design.captionGap,
  },
  menu: {
    width: menuWidth,
  },
})
