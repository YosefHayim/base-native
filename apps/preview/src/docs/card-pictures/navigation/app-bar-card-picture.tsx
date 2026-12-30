import { StyleSheet, View } from 'react-native'
import { AppBar, type AppBarCommand } from 'touchmade/app-bar'
import { design } from 'touchmade/design'

import copy from '@/copy/app-bar.json'

export function AppBarCardPicture() {
  return (
    <View style={styles.plate}>
      <AppBar
        commands={inboxCommands}
        entrance="none"
        title={copy.inboxTitle}
      />
    </View>
  )
}

const appBarCardPictureWidth = 224

const styles = StyleSheet.create({
  plate: {
    width: appBarCardPictureWidth,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
})

const inboxCommands: readonly AppBarCommand[] = [
  {
    icon: 'search',
    disabled: false,
    label: copy.search,
    name: 'search',
    onPress: null,
  },
  {
    icon: 'plus',
    disabled: false,
    label: copy.add,
    name: 'add',
    onPress: null,
  },
  {
    icon: 'ellipsis',
    disabled: false,
    label: copy.more,
    name: 'more',
    onPress: null,
  },
]
