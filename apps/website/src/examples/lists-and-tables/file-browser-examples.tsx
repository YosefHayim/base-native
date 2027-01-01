import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { type BrowserEntry, FileBrowser } from 'touchmade/file-browser'

import copy from '@/copy/file-browser.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { studioFiles } from '@/examples/lists-and-tables/file-browser-files'
import { PotteryPhoto } from '@/examples/lists-and-tables/file-browser-photo'

export function FileBrowserExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase line={copy.listLine} name={copy.listName} span="full">
          <ListWithActions />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.uploadNote} title={copy.uploadTitle}>
        <ExampleCase api={copy.uploadApi} name={copy.uploadName} span="half">
          <UploadsOnTheirWay />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <FileBrowser
            defaultFolderId="scans"
            entries={studioFiles}
            onUpload={doNothing}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <FileBrowser entries={[]} status="loading" />
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <FolderThatFailed />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ListWithActions() {
  const [line, setLine] = useState(copy.listHint)

  function sayOpened(file: BrowserEntry) {
    setLine(`${copy.listOpened} ${file.name}`)
  }

  function sayShared(fileIds: readonly string[]) {
    setLine(`${copy.listShared} ${fileIds.length}`)
  }

  function sayMoved(fileIds: readonly string[]) {
    setLine(`${copy.listMoved} ${fileIds.length}`)
  }

  return (
    <>
      <FileBrowser
        actions={[
          { id: 'share', label: copy.share, icon: 'share', onPress: sayShared },
          { id: 'move', label: copy.move, icon: 'folder', onPress: sayMoved },
        ]}
        defaultFolderId="cafe"
        entries={studioFiles}
        onOpenFile={sayOpened}
        style={styles.wideBrowser}
      />
      <Text aria-live="polite" style={styles.line}>
        {line}
      </Text>
    </>
  )
}

const uploads: readonly BrowserEntry[] = [
  {
    id: 'upload-moving',
    name: 'Glaze test.jpg',
    kind: 'jpg',
    status: 'uploading',
    progress: 62,
    picture: <PotteryPhoto glaze="#7b8f4b" shape="bowl" wall="#ece7dc" />,
  },
  {
    id: 'upload-failed',
    name: 'Long video of the kiln.mp4',
    kind: 'mp4',
    status: 'failed',
  },
  {
    id: 'here',
    name: 'Clay order.pdf',
    kind: 'pdf',
    byteCount: 88_000,
    changedLabel: '3 Feb',
  },
]

function UploadsOnTheirWay() {
  const [files, setFiles] = useState(uploads)

  function tryAgain(fileId: string) {
    setFiles(
      files.map(function restart(file): BrowserEntry {
        if (file.id == fileId) {
          return { ...file, status: 'uploading', progress: 4 }
        }

        return file
      }),
    )
  }

  function cancel(fileId: string) {
    setFiles(
      files.filter(function isOther(file) {
        return file.id != fileId
      }),
    )
  }

  return (
    <FileBrowser
      entries={files}
      onUploadCancel={cancel}
      onUploadRetry={tryAgain}
    />
  )
}

function FolderThatFailed() {
  const [hasFailed, setHasFailed] = useState(true)

  function openAgain() {
    setHasFailed(false)
  }

  if (hasFailed) {
    return <FileBrowser entries={[]} onRetry={openAgain} status="failed" />
  }

  return <FileBrowser defaultFolderId="clients" entries={studioFiles} />
}

function doNothing() {}

const styles = StyleSheet.create({
  wideBrowser: {
    maxWidth: 520,
  },
  line: {
    paddingTop: 14,
    color: design.mutedForeground,
    fontSize: 13,
  },
})
