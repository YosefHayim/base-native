import { DocumentViewer } from 'base-native/document-viewer'

import copy from '@/copy/document-viewer.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const viewerHeight = { height: 420 }

export const documentViewerPlayground = createPlayground({
  control: DocumentViewer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/document-viewer': { DocumentViewer },
  },
  start: (
    <DocumentViewer
      description="PDF · 11 Jan 2027"
      maxZoom={4}
      onZoomChange={changesSetting('zoom')}
      pages={[
        { id: 'one', width: 595, height: 842 },
        { id: 'two', width: 595, height: 842 },
        { id: 'plan', width: 842, height: 595 },
        { id: 'four', width: 595, height: 842 },
      ]}
      status="ready"
      style={viewerHeight}
      title="Workshop lease"
      zoom={1}
    />
  ),
  leavesOut: [
    'defaultPage',
    'defaultSearch',
    'defaultSmallPages',
    'defaultZoom',
    'hits',
    'labels',
    'page',
    'renderPage',
    'search',
    'searching',
  ],
  kinds: {
    maxZoom: { type: 'number', least: 1, most: 8, step: 1 },
    zoom: { type: 'number', least: 0.5, most: 4, step: 0.25 },
  },
  dataTypes: { pages: 'DocumentPage[]' },
  isWide: true,
})
