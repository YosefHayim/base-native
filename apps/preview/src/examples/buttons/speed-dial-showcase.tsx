import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SpeedDial, type SpeedDialButton } from 'touchmade/speed-dial'

import copy from '@/copy/speed-dial.json'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { docsColors } from '@/docs/theme/docs-colors'

export function SpeedDialShowcase() {
  const [groceries, setGroceries] = useState([
    copy.showcaseTomatoes,
    copy.showcaseBasil,
    copy.showcaseCheese,
  ])

  function handleAddBread() {
    addGrocery(copy.showcaseBread)
  }

  function handleAddEggs() {
    addGrocery(copy.showcaseEggs)
  }

  function handleClear() {
    setGroceries([])
  }

  function addGrocery(grocery: string) {
    if (groceries.includes(grocery)) {
      return
    }

    setGroceries([...groceries, grocery])
  }

  const buttons: readonly SpeedDialButton[] = [
    {
      id: 'bread',
      icon: 'plus',
      label: copy.showcaseAddBread,
      onPress: handleAddBread,
    },
    {
      id: 'eggs',
      icon: 'plus',
      label: copy.showcaseAddEggs,
      onPress: handleAddEggs,
    },
    {
      id: 'clear',
      icon: 'close',
      label: copy.showcaseClear,
      onPress: handleClear,
    },
  ]

  return (
    <View style={styles.screen}>
      <View style={styles.list}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

        {groceries.map(function showGrocery(grocery) {
          return (
            <Text key={grocery} style={styles.grocery}>
              {grocery}
            </Text>
          )
        })}
      </View>

      <View style={styles.dial}>
        <SpeedDial
          buttons={buttons}
          entrance="none"
          openLabel={copy.openLabel}
          closeLabel={copy.shutLabel}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 340,
    height: 300,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  list: {
    gap: 12,
    padding: 24,
  },
  grocery: {
    color: design.foreground,
    fontSize: 15,
  },
  dial: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
  },
})
