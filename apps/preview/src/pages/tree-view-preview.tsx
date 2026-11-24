import { theme } from 'base-native/theme'
import { type TreeBranch, TreeView } from 'base-native/tree-view'
import { StyleSheet } from 'react-native'

import copy from '@/copy/tree-view.json'

const workshopBranches = [
  {
    label: copy.workshop,
    mark: copy.workshopMark,
    children: [
      {
        label: copy.clay,
        mark: copy.clayMark,
        children: [],
      },
      {
        label: copy.glaze,
        mark: copy.glazeMark,
        children: [],
      },
    ],
  },
] satisfies readonly TreeBranch[]

const looks = StyleSheet.create({
  tree: {
    maxWidth: theme.dialogMaxWidth,
    width: '100%',
  },
})

export function TreeViewPreview() {
  return (
    <TreeView
      branches={workshopBranches}
      density="simple"
      showsConnectors={false}
      showsMarks={false}
      style={looks.tree}
    />
  )
}
