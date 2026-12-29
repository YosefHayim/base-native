import { useState } from 'react'
import { FileUpload, type UploadFile } from 'touchmade/file-upload'

import copy from '@/copy/file-upload.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const notesByteCount = 24_576
const fullProgress = 100
const partialProgress = 40

const progressBarFile: UploadFile = {
  id: 'notes',
  name: copy.notes,
  kind: 'pdf',
  byteCount: notesByteCount,
  progress: partialProgress,
  status: 'uploading',
  statusLabel: copy.uploading,
}

const progressFillFile: UploadFile = {
  id: 'filled',
  name: copy.notes,
  kind: 'pdf',
  byteCount: notesByteCount,
  progress: fullProgress,
  status: 'uploading',
  statusLabel: copy.uploading,
}

const failedProgress = 20
const oversizedByteCount = 52_428_800

const tooLargeFile: UploadFile = {
  id: 'oversized',
  name: copy.oversized,
  kind: 'video',
  byteCount: oversizedByteCount,
  progress: failedProgress,
  status: 'failed',
  statusLabel: copy.failed,
}

function leaveZonePress() {}

function leaveFilePress() {}

function createEmptyFiles(): UploadFile[] {
  return []
}

function dropUpload(
  files: readonly UploadFile[],
  fileId: string,
): UploadFile[] {
  function keepFile(file: UploadFile) {
    return file.id != fileId
  }

  return files.filter(keepFile)
}

export function ProgressBarUpload() {
  return (
    <FileUpload
      entrance="none"
      files={[progressBarFile]}
      hint={copy.hint}
      onPress={leaveZonePress}
      onRemove={leaveFilePress}
      onRetry={leaveFilePress}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}

export function ProgressFillUpload() {
  return (
    <FileUpload
      entrance="none"
      files={[progressFillFile]}
      hint={copy.hint}
      onPress={leaveZonePress}
      onRemove={leaveFilePress}
      onRetry={leaveFilePress}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}

export function DisabledUpload() {
  const [files, setFiles] = useState(createEmptyFiles)

  function handleAddPress() {
    const addedProgress = 10

    const nextFile: UploadFile = {
      id: 'chosen',
      name: copy.notes,
      kind: 'pdf',
      byteCount: notesByteCount,
      progress: addedProgress,
      status: 'uploading',
      statusLabel: copy.uploading,
    }

    const nextFiles = [...files, nextFile]

    setFiles(nextFiles)
  }

  function handleRemove(fileId: string) {
    const remaining = dropUpload(files, fileId)

    setFiles(remaining)
  }

  return (
    <FileUpload
      entrance="none"
      files={files}
      hint={copy.hint}
      disabled
      onPress={handleAddPress}
      onRemove={handleRemove}
      onRetry={leaveFilePress}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}

export function ImagesOnlyUpload() {
  const [files, setFiles] = useState(createEmptyFiles)

  function handleAddPress() {
    const addedAt = Date.now()
    const sampleId = String(addedAt)
    const sampleByteCount = 524_288

    const sampleFile: UploadFile = {
      id: sampleId,
      name: copy.sampleImage,
      kind: 'png',
      byteCount: sampleByteCount,
      progress: fullProgress,
      status: 'complete',
      statusLabel: copy.complete,
    }

    const nextFiles = [...files, sampleFile]

    setFiles(nextFiles)
  }

  function handleRemove(fileId: string) {
    const remaining = dropUpload(files, fileId)

    setFiles(remaining)
  }

  return (
    <FileUpload
      entrance="none"
      files={files}
      hint={copy.imagesOnlyHint}
      onPress={handleAddPress}
      onRemove={handleRemove}
      onRetry={leaveFilePress}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}

export function TooLargeUpload() {
  const [files, setFiles] = useState<UploadFile[]>([tooLargeFile])

  function handleRemove(fileId: string) {
    const remaining = dropUpload(files, fileId)

    setFiles(remaining)
  }

  function handleRetry(fileId: string) {
    function markRetrying(file: UploadFile): UploadFile {
      const isOversized = file.id == fileId

      if (isOversized) {
        return {
          ...file,
          status: 'uploading',
          statusLabel: copy.retrying,
        }
      }

      return file
    }

    const retried = files.map(markRetrying)

    setFiles(retried)
  }

  return (
    <FileUpload
      entrance="none"
      files={files}
      hint={copy.hint}
      onPress={leaveZonePress}
      onRemove={handleRemove}
      onRetry={handleRetry}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}

export function FileUploadExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.filesNote} title={copy.filesTitle}>
        <ExampleCase
          api={copy.progressApi}
          name={copy.progressName}
          span="full"
        >
          <ProgressBarUpload />
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="full">
          <TooLargeUpload />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
