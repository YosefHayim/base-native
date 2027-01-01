import { StyleSheet } from 'react-native'
import { DocumentViewer } from 'touchmade/document-viewer'
import { drawLease } from './paper'
import { leasePages } from './typeset'
import copy from './words.json'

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
