import { StyleSheet, View } from 'react-native'
import { type TreeBranch, TreeView } from 'touchmade/tree-view'

import copy from '@/copy/tree-view.json'

export function TreeViewCardPicture() {
  return (
    <View style={styles.plate}>
      <TreeView
        branches={workshopBranches}
        size="sm"
        entrance="none"
        showConnectors
        showMarks={false}
        defaultOpen
      />
    </View>
  )
}

const plateWidth = 180

const styles = StyleSheet.create({
  plate: {
    width: plateWidth,
  },
})

const workshopBranches = [
  {
    children: [
      { children: [], label: copy.clay, mark: copy.clayMark },
      { children: [], label: copy.glaze, mark: copy.glazeMark },
      { children: [], label: 'Kiln', mark: null },
    ],
    label: copy.workshop,
    mark: copy.workshopMark,
  },
] satisfies readonly TreeBranch[]
