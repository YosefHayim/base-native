import { type TreeBranch, TreeView } from 'base-native/tree-view'

import copy from '@/copy/tree-view.json'

export function TreeViewSample() {
  return (
    <TreeView
      branches={workshopBranches}
      density="simple"
      entrance="none"
      showsConnectors={false}
      showsMarks={false}
    />
  )
}

const workshopBranches = [
  {
    children: [
      {
        children: [],
        label: copy.clay,
        mark: copy.clayMark,
      },
      {
        children: [],
        label: copy.glaze,
        mark: copy.glazeMark,
      },
    ],
    label: copy.workshop,
    mark: copy.workshopMark,
  },
] satisfies readonly TreeBranch[]
