import { TreeView } from 'base-native/tree-view'

import copy from '@/copy/tree-view.json'

import { createPlayground } from '../playground-section/playground'

export const treeViewPlayground = createPlayground({
  control: TreeView,
  apiRows: copy.api,
  importsByPath: { 'base-native/tree-view': { TreeView } },
  start: (
    <TreeView
      branches={copy.playgroundBranches}
      size="md"
      showConnectors={true}
      showMarks={true}
      defaultOpen={true}
    />
  ),
})
