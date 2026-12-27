import { AppBar, type AppBarCommand } from 'base-native/app-bar'
import { design } from 'base-native/design'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/app-bar.json'

export function AppBarSample() {
  return (
    <View style={looks.plate}>
      <AppBar
        commands={inboxCommands}
        entrance="none"
        title={copy.inboxTitle}
      />
    </View>
  )
}

const appBarSampleWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: appBarSampleWidth,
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
