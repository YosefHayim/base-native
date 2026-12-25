import { type TreeBranch, TreeView } from 'base-native/tree-view'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/tree-view.json'

export function TreeViewSample() {
  return (
    <View style={looks.plate}>
      <TreeView
        branches={workshopBranches}
        density="simple"
        entrance="none"
        showsConnectors
        showsMarks={false}
        startsOpen
      />
    </View>
  )
}

const plateWidth = 180

const looks = StyleSheet.create({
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
