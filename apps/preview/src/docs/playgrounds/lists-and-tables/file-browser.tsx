import { FileBrowser } from 'touchmade/file-browser'

import copy from '@/copy/file-browser.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const browserWidth = { maxWidth: 420 }

export const fileBrowserPlayground = createPlayground({
  control: FileBrowser,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/file-browser': { FileBrowser },
  },
  start: (
    <FileBrowser
      entries={[
        { id: 'clients', name: 'Clients', kind: 'folder' },
        {
          id: 'order',
          name: 'Order 214.pdf',
          kind: 'pdf',
          folderId: 'clients',
          byteCount: 96_000,
          changedLabel: '9 Feb',
        },
        {
          id: 'prices',
          name: 'Prices 2027.xlsx',
          kind: 'xlsx',
          byteCount: 48_200,
          changedLabel: '2 Feb',
        },
        {
          id: 'rules',
          name: 'Studio rules.pdf',
          kind: 'pdf',
          byteCount: 212_000,
          changedLabel: '12 Jan',
        },
      ]}
      layout="list"
      onLayoutChange={changesSetting('layout')}
      onOrderChange={changesSetting('order')}
      order="name"
      status="ready"
      style={browserWidth}
    />
  ),
  leavesOut: [
    'actions',
    'defaultFolderId',
    'defaultLayout',
    'defaultOrder',
    'folderId',
    'labels',
  ],
  dataTypes: {
    entries: 'BrowserEntry[]',
    layout: 'FileLayout',
    order: 'FileOrder',
  },
  isWide: true,
})
