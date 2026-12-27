import { DocumentViewer } from 'base-native/document-viewer'
import { useMemo, useState } from 'react'
import { StyleSheet } from 'react-native'

import copy from '@/copy/document-viewer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  drawLogbook,
  findInLogbook,
  logbookPages,
} from '@/pages/document-viewer-logbook'
import { drawLease } from '@/pages/document-viewer-paper'
import { findInLease, leasePages } from '@/pages/document-viewer-typeset'

export function DocumentViewerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.longNote} title={copy.longTitle}>
        <SampleCase api={copy.longApi} name={copy.longName} span="full">
          <Logbook />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.searchNote} title={copy.searchTitle}>
        <SampleCase api={copy.searchApi} name={copy.searchName} span="full">
          <SearchedLease />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.paperApi} name={copy.paperName} span="full">
          <DocumentViewer
            pages={leasePages}
            style={looks.low}
            title={copy.leaseTitle}
          />
        </SampleCase>

        <SampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <DocumentViewer
            pages={[]}
            status="loading"
            style={looks.short}
            title={copy.leaseTitle}
          />
        </SampleCase>

        <SampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <LeaseThatFailed />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
      style={looks.wide}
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
      style={looks.wide}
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
        style={looks.short}
        title={copy.leaseTitle}
      />
    )
  }

  return (
    <DocumentViewer
      pages={leasePages}
      renderPage={drawLease}
      style={looks.short}
      title={copy.leaseTitle}
    />
  )
}

const looks = StyleSheet.create({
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
