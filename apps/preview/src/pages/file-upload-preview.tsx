import { FileUpload, type UploadFile } from 'base-native/file-upload'
import { useState } from 'react'

import copy from '@/copy/file-upload.json'

function createSeedFiles(): UploadFile[] {
  return [
    {
      id: 'notes',
      name: copy.notes,
      kind: 'pdf',
      byteCount: 24000,
      progress: 40,
      status: 'uploading',
      statusLabel: copy.uploading,
    },
    {
      id: 'photo',
      name: copy.photo,
      kind: 'image',
      byteCount: 1800000,
      progress: 20,
      status: 'failed',
      statusLabel: copy.failed,
    },
  ]
}

export function FileUploadPreview() {
  const [files, setFiles] = useState(createSeedFiles)

  function handleAddPress() {
    const nextFile: UploadFile = {
      id: String(Date.now()),
      name: copy.notes,
      kind: 'pdf',
      byteCount: 24000,
      progress: 10,
      status: 'uploading',
      statusLabel: copy.uploading,
    }
    const nextFiles = [...files, nextFile]

    setFiles(nextFiles)
  }

  function handleRemove(fileId: string) {
    function keepFile(file: UploadFile) {
      return file.id != fileId
    }

    const remaining = files.filter(keepFile)

    setFiles(remaining)
  }

  function handleRetry(fileId: string) {
    function markRetried(file: UploadFile): UploadFile {
      const isChosen = file.id == fileId

      if (isChosen) {
        return {
          ...file,
          progress: 100,
          status: 'complete',
          statusLabel: copy.complete,
        }
      }

      return file
    }

    const retried = files.map(markRetried)

    setFiles(retried)
  }

  return (
    <FileUpload
      files={files}
      hint={copy.hint}
      onPress={handleAddPress}
      onRemove={handleRemove}
      onRetry={handleRetry}
      prompt={copy.prompt}
      retryLabel={copy.retry}
    />
  )
}
