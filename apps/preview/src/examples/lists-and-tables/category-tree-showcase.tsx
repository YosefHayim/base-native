import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CategoryTree } from 'touchmade/category-tree'
import { design } from 'touchmade/design'

import copy from '@/copy/category-tree.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function CategoryTreeShowcase() {
  const [pickedIds, setPickedIds] = useState<readonly string[]>(
    copy.startPicked,
  )

  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
