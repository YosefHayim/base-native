import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { AppBar, type AppBarCommand } from 'touchmade/app-bar'
import { design } from 'touchmade/design'

import copy from '@/copy/app-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function AppBarShowcase() {
  const [itemCount, setItemCount] = useState(3)

  function addItem() {
    setItemCount(itemCount + 1)
  }

  function removeLastItem() {
    setItemCount(itemCount - 1)
  }

  const items = copy.showcaseItems.slice(0, itemCount)

  const commands: readonly AppBarCommand[] = [
    {
      icon: 'minus',
      disabled: itemCount == 0,
      label: copy.showcaseRemove,
      name: 'remove',
      onPress: removeLastItem,
    },
    {
      icon: 'plus',
      disabled: itemCount == copy.showcaseItems.length,
      label: copy.showcaseAdd,
      name: 'add',
      onPress: addItem,
    },
  ]

  return (
    <ShowcaseSheet>
      <View style={looks.barClip}>
        <View style={looks.bar}>
          <AppBar
            commands={commands}
            entrance="none"
            title={copy.showcaseTitle}
          />
        </View>
      </View>

      <View>{items.map(showItem)}</View>
    </ShowcaseSheet>
  )
}

function showItem(item: string, position: number) {
  const hasLineAbove = position > 0

  return (
    <Text key={item} style={[looks.item, hasLineAbove && looks.lineAbove]}>
      {item}
    </Text>
  )
}

const looks = StyleSheet.create({
  // Reaches the sheet's edges and keeps the bar inside its rounded corners.
  barClip: {
    marginTop: -24,
    marginHorizontal: -24,
    overflow: 'hidden',
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  // Slides the bar's own line out of view; the clip draws it full width.
  // The bar pads 12, so 12 more puts its title on the sheet's 24 px line.
  bar: {
    marginBottom: -1,
    paddingHorizontal: 12,
  },
  item: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 20,
    paddingVertical: 8,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
