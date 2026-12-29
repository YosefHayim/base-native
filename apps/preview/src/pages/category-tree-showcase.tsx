import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CategoryTree } from 'touchmade/category-tree'
import { design } from 'touchmade/design'

import copy from '@/copy/category-tree.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function CategoryTreeShowcase() {
  const [pickedIds, setPickedIds] = useState<readonly string[]>(
    copy.startPicked,
  )

  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <CategoryTree
        categories={copy.categories}
        defaultOpen={copy.startOpen}
        entrance="none"
        label={copy.treeLabel}
        value={pickedIds}
        onValueChange={setPickedIds}
      />

      <Button entrance="none" label={writeButton(pickedIds.length)} />
    </ShowcaseSheet>
  )
}

function writeButton(pickedCount: number): string {
  if (pickedCount == 0) {
    return copy.showNone
  }

  if (pickedCount == 1) {
    return copy.showOne
  }

  return copy.showSeveral.replace('{count}', String(pickedCount))
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
