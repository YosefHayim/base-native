import { StyleSheet, View } from 'react-native'
import { CategoryTree } from 'touchmade/category-tree'

import copy from '@/copy/category-tree.json'

export function CategoryTreeCardPicture() {
  return (
    <View style={looks.plate}>
      <CategoryTree
        categories={copy.categories}
        defaultOpen={['clothing']}
        defaultValue={copy.startPicked}
        entrance="none"
        label={copy.treeLabel}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    width: 230,
  },
})
