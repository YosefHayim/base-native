import { ItemTitle } from 'base-native/item'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'base-native/resizable'

import copy from '@/copy/resizable.json'

import { createPlayground } from '../playground-section/playground'

const groupSize = { width: 280, height: 160, maxWidth: '100%' } as const
const panelSpace = { padding: 16 }

export const resizablePlayground = createPlayground({
  control: ResizablePanelGroup,
  apiRows: copy.api,
  importsByPath: {
    'base-native/item': { ItemTitle },
    'base-native/resizable': {
      ResizableHandle,
      ResizablePanel,
      ResizablePanelGroup,
    },
  },
  start: (
    <ResizablePanelGroup orientation="horizontal" style={groupSize}>
      <ResizablePanel defaultSize={50} style={panelSpace}>
        <ItemTitle>{copy.leadingPanel}</ItemTitle>
      </ResizablePanel>
      <ResizableHandle withHandle={true} />
      <ResizablePanel defaultSize={50} style={panelSpace}>
        <ItemTitle>{copy.trailingPanel}</ItemTitle>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
  alsoTries: ['ResizableHandle withHandle'],
})
