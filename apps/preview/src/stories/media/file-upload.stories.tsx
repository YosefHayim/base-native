import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect } from 'storybook/test'
import { design } from 'touchmade/design'
import { FileUpload, type UploadFile } from 'touchmade/file-upload'

import copy from '@/copy/file-upload.json'
import {
  DisabledUpload,
  ImagesOnlyUpload,
  ProgressBarUpload,
  ProgressFillUpload,
  TooLargeUpload,
} from '@/examples/media/file-upload-examples'

const notesByteCount = 24_000
const photoByteCount = 1_800_000
const notesProgress = 40
const photoProgress = 20

function createSeedFiles(): UploadFile[] {
  return [
    {
      id: 'notes',
      name: copy.notes,
      kind: 'pdf',
      byteCount: notesByteCount,
      progress: notesProgress,
      status: 'uploading',
      statusLabel: copy.uploading,
    },
    {
      id: 'photo',
      name: copy.photo,
      kind: 'image',
      byteCount: photoByteCount,
      progress: photoProgress,
      status: 'failed',
      statusLabel: copy.failed,
    },
  ]
}

function leaveFiles() {}

function ChosenUpload() {
  const [files, setFiles] = useState(createSeedFiles)

  function handleAddPress() {
    const addedAt = Date.now()
    const addedId = String(addedAt)
    const addedProgress = 10

    const nextFile: UploadFile = {
      id: addedId,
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
        const finishedProgress = 100

        return {
          ...file,
          progress: finishedProgress,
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

const meta = {
  title: 'File upload',
  component: ChosenUpload,
} satisfies Meta<typeof ChosenUpload>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function retryTheFailedFile({ canvas, userEvent }: PlayStep) {
  const retryButton = canvas.getByRole('button', { name: copy.retry })
  const photoLine = canvas.getByRole('progressbar', { name: copy.photo })

  await expect(photoLine).toHaveAttribute('aria-valuenow', '20')
  await expect(photoLine.offsetWidth).toBeLessThanOrEqual(design.dialogMaxWidth)

  await userEvent.click(retryButton)

  await expect(canvas.getByText(copy.complete)).toBeVisible()
  await expect(photoLine).toHaveAttribute('aria-valuenow', '100')
}

async function keepTheClosedZoneShut({ canvas }: PlayStep) {
  const zone = canvas.getByRole('button', { name: copy.prompt })

  await expect(zone).toBeDisabled()

  const chosenFile = canvas.queryByText(copy.notes)

  await expect(chosenFile).toBeNull()
}

// The files of a form that is on its way stay as they are.
async function keepTheFiles({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: copy.retry })).toBeDisabled()

  for (const removeButton of canvas.getAllByRole('button', {
    name: /^Remove/,
  })) {
    await expect(removeButton).toBeDisabled()
  }
}

async function addTheSampleImage({ canvas, userEvent }: PlayStep) {
  const imagesHint = canvas.getByText(copy.imagesOnlyHint)
  const zone = canvas.getByRole('button', { name: copy.prompt })

  await expect(imagesHint).toBeVisible()

  await userEvent.click(zone)

  const sampleName = canvas.getByText(copy.sampleImage)

  await expect(sampleName).toBeVisible()
}

async function showTheRetry({ canvas, userEvent }: PlayStep) {
  const retryButton = canvas.getByRole('button', { name: copy.retry })

  await userEvent.click(retryButton)

  const retryingLine = canvas.getByText(copy.retrying)

  await expect(retryingLine).toBeVisible()
}

export const Chosen: Story = {
  play: retryTheFailedFile,
}

export const ProgressBar: Story = {
  render: ProgressBarUpload,
}

export const ProgressFill: Story = {
  render: ProgressFillUpload,
}

export const Disabled: Story = {
  render: DisabledUpload,
  play: keepTheClosedZoneShut,
}

export const DisabledWithFiles: Story = {
  render: function showLockedFiles() {
    return (
      <FileUpload
        disabled
        files={createSeedFiles()}
        hint={copy.hint}
        prompt={copy.prompt}
        retryLabel={copy.retry}
        onPress={leaveFiles}
        onRemove={leaveFiles}
        onRetry={leaveFiles}
      />
    )
  },
  play: keepTheFiles,
}

export const ImagesOnly: Story = {
  render: ImagesOnlyUpload,
  play: addTheSampleImage,
}

export const TooLarge: Story = {
  render: TooLargeUpload,
  play: showTheRetry,
}
