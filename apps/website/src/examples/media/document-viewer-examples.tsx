import { useMemo, useState } from 'react'
import { StyleSheet } from 'react-native'
import { DocumentViewer } from 'touchmade/document-viewer'

import copy from '@/copy/document-viewer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  drawLogbook,
  findInLogbook,
  logbookPages,
} from '@/examples/media/document-viewer-logbook'
import { drawLease } from '@/examples/media/document-viewer-paper'
import {
  findInLease,
  leasePages,
} from '@/examples/media/document-viewer-typeset'

export function DocumentViewerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.longNote} title={copy.longTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="full">
          <Logbook />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.searchNote} title={copy.searchTitle}>
        <ExampleCase api={copy.searchApi} name={copy.searchName} span="full">
          <SearchedLease />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.paperApi} name={copy.paperName} span="full">
          <DocumentViewer
            pages={leasePages}
            style={styles.low}
            title={copy.leaseTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <DocumentViewer
            pages={[]}
            status="loading"
            style={styles.short}
            title={copy.leaseTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <LeaseThatFailed />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function Logbook() {
  const [search, setSearch] = useState('')
  const hits = useMemo(
    function findSearch() {
      return findInLogbook(search)
    },
    [search],
  )

  return (
    <DocumentViewer
      defaultPage={142}
      defaultSmallPages={true}
      description={copy.logbookDescription}
      hits={hits}
      onSearchChange={setSearch}
      pages={logbookPages}
      renderPage={drawLogbook}
      search={search}
      style={styles.wide}
      title={copy.logbookTitle}
    />
  )
}

function SearchedLease() {
  const [search, setSearch] = useState('deposit')
  const hits = useMemo(
    function findSearch() {
      return findInLease(search)
    },
    [search],
  )

  return (
    <DocumentViewer
      description={copy.leaseDescription}
      hits={hits}
      onSearchChange={setSearch}
      pages={leasePages}
      renderPage={drawLease}
      search={search}
      style={styles.wide}
      title={copy.leaseTitle}
    />
  )
}

function LeaseThatFailed() {
  const [hasFailed, setHasFailed] = useState(true)

  function openAgain() {
    setHasFailed(false)
  }

  if (hasFailed) {
    return (
      <DocumentViewer
        onRetry={openAgain}
        pages={[]}
        status="failed"
        style={styles.short}
        title={copy.leaseTitle}
      />
    )
  }

  return (
    <DocumentViewer
      pages={leasePages}
      renderPage={drawLease}
      style={styles.short}
      title={copy.leaseTitle}
    />
  )
}

const styles = StyleSheet.create({
  wide: {
    maxWidth: 560,
  },
  low: {
    maxWidth: 560,
    height: 360,
  },
  short: {
    height: 300,
  },
})
