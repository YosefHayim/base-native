import { StyleSheet } from 'react-native'
import { DocumentViewer } from 'touchmade/document-viewer'

import copy from '@/copy/document-viewer.json'
import { drawLease } from '@/examples/media/document-viewer-paper'
import { leasePages } from '@/examples/media/document-viewer-typeset'

export function DocumentViewerCardPicture() {
  return (
    <DocumentViewer
      pages={leasePages}
      renderPage={drawLease}
      style={styles.viewer}
      title={copy.leaseTitle}
    />
  )
}

const styles = StyleSheet.create({
  viewer: {
    width: 260,
    height: 320,
  },
})
