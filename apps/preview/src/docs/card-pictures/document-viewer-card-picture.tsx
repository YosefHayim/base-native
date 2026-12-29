import { StyleSheet } from 'react-native'
import { DocumentViewer } from 'touchmade/document-viewer'

import copy from '@/copy/document-viewer.json'
import { drawLease } from '@/pages/document-viewer-paper'
import { leasePages } from '@/pages/document-viewer-typeset'

export function DocumentViewerCardPicture() {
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
