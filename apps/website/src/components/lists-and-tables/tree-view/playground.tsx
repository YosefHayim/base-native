import { Switch } from 'touchmade/switch'
import { TreeView } from 'touchmade/tree-view'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
