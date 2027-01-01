import { Switch } from 'touchmade/switch'
import { TreeView } from 'touchmade/tree-view'

import copy from '@/copy/tree-view.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const treeViewPlayground = createPlayground({
  control: TreeView,
  apiRows: copy.api,
  otherKitParts: [Switch],
  importsByPath: { 'touchmade/tree-view': { TreeView } },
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
