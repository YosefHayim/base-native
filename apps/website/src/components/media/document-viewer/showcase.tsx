import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { DocumentViewer } from 'touchmade/document-viewer'
import { docsColors } from '@/docs/theme/docs-colors'
import { drawLease } from './paper'
import { findInLease, leasePages } from './typeset'
import copy from './words.json'

export function DocumentViewerShowcase() {
  const [search, setSearch] = useState('')
  const hits = useMemo(
    function findSearch() {
      return findInLease(search)
    },
    [search],
  )

  return (
    <View style={styles.stage}>
      <DocumentViewer
        defaultSmallPages={true}
        description={copy.leaseDescription}
        hits={hits}
        onSearchChange={setSearch}
        pages={leasePages}
        renderPage={drawLease}
        search={search}
        style={styles.viewer}
        title={copy.leaseTitle}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 660,
    borderRadius: 24,
    borderCurve: 'continuous',
    boxShadow: docsColors.sheetShadow,
  },
  viewer: {
    height: 580,
    borderRadius: 24,
  },
})
