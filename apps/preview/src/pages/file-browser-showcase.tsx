import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { type BrowserEntry, FileBrowser } from 'base-native/file-browser'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/file-browser.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { studioFiles } from '@/pages/file-browser-files'
import { PotteryPhoto } from '@/pages/file-browser-photo'

export function FileBrowserShowcase() {
  const [files, setFiles] = useState(studioFiles)
  const [deletedFiles, setDeletedFiles] = useState<readonly BrowserEntry[]>([])
  const [uploadCount, setUploadCount] = useState(0)

  const isUploading = files.some(function isOnItsWay(file) {
    return file.status == 'uploading'
  })

  useEffect(
    function moveUploads() {
      if (isUploading == false) {
        return
      }

      function moveEveryUpload() {
        setFiles(function moveOn(currentFiles) {
          return currentFiles.map(moveUpload)
        })
      }

      const clock = setInterval(moveEveryUpload, 220)

      return function stopClock() {
        clearInterval(clock)
      }
    },
    [isUploading],
  )

  function uploadPhoto(folderId: string | null) {
    const number = uploadCount + 1

    setUploadCount(number)
    setFiles([
      ...files,
      {
        id: `upload-${number}`,
        name: `${copy.showcaseUpload} ${number}.jpg`,
        kind: 'jpg',
        folderId,
        byteCount: 2_640_000,
        changedAt: 50 + number,
        changedLabel: copy.showcaseToday,
        picture: <PotteryPhoto glaze="#7b8f4b" shape="cups" wall="#ece7dc" />,
        status: 'uploading',
        progress: 0,
      },
    ])
  }

  function dropUpload(fileId: string) {
    setFiles(
      files.filter(function isOther(file) {
        return file.id != fileId
      }),
    )
  }

  function deleteFiles(fileIds: readonly string[]) {
    setDeletedFiles(
      files.filter(function isDeleted(file) {
        return fileIds.includes(file.id)
      }),
    )
    setFiles(
      files.filter(function isKept(file) {
        return fileIds.includes(file.id) == false
      }),
    )
  }

  function bringBack() {
    setFiles([...files, ...deletedFiles])
    setDeletedFiles([])
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <FileBrowser
        actions={[
          {
            id: 'delete',
            label: copy.delete,
            icon: 'delete',
            variant: 'destructive',
            onPress: deleteFiles,
          },
        ]}
        defaultLayout="grid"
        entries={files}
        onUpload={uploadPhoto}
        onUploadCancel={dropUpload}
        style={looks.browser}
      />

      <View style={looks.foot}>
        {deletedFiles.length == 0 && (
          <Text style={looks.line}>{copy.showcaseHint}</Text>
        )}

        {deletedFiles.length > 0 && (
          <>
            <Text style={looks.line}>
              {`${deletedFiles.length} ${copy.showcaseDeleted}`}
            </Text>
            <Button
              entrance="none"
              label={copy.showcaseBringBack}
              onPress={bringBack}
              size="sm"
              variant="outline"
            />
          </>
        )}
      </View>
    </ShowcaseSheet>
  )
}

function moveUpload(file: BrowserEntry): BrowserEntry {
  if (file.status != 'uploading') {
    return file
  }

  const progress = (file.progress ?? 0) + 9

  if (progress < 100) {
    return { ...file, progress }
  }

  const { status: _doneStatus, progress: _doneProgress, ...arrivedFile } = file

  return arrivedFile
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  browser: {
    minHeight: 384,
  },
  foot: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  line: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
