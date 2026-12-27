import { DocumentViewer } from 'base-native/document-viewer'
import { StyleSheet } from 'react-native'

import copy from '@/copy/document-viewer.json'
import { drawLease } from '@/pages/document-viewer-paper'
import { leasePages } from '@/pages/document-viewer-typeset'

export function DocumentViewerSample() {
  return (
    <DocumentViewer
      pages={leasePages}
      renderPage={drawLease}
      style={looks.viewer}
      title={copy.leaseTitle}
    />
  )
}

const looks = StyleSheet.create({
  viewer: {
    width: 260,
    height: 320,
  },
})
