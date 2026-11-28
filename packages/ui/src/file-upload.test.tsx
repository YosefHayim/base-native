import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { FileUpload, type UploadFile } from './file-upload'

async function listsFilesAndReportsPresses() {
  const onPress = vi.fn()
  const onRetry = vi.fn()
  const view = await render(
    <FileUpload
      files={[failedFile]}
      hint="PDF up to 10 MB"
      prompt="Upload files"
      retryLabel="Retry"
      onPress={onPress}
      onRemove={vi.fn()}
      onRetry={onRetry}
    />,
  )

  expect(view.getByText('PDF up to 10 MB')).toBeTruthy()
  expect(view.getByText('report.pdf')).toBeTruthy()
  expect(view.getByText('2 KB')).toBeTruthy()

  await fireEvent.press(view.getByLabelText('Upload files'))
  await fireEvent.press(view.getByRole('button', { name: 'Retry' }))

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(onRetry).toHaveBeenCalledWith('report')
}

async function blocksTheZoneWhenDisabled() {
  const onPress = vi.fn()
  const view = await render(
    <FileUpload
      files={[]}
      hint="PDF up to 10 MB"
      isDisabled
      prompt="Upload files"
      retryLabel="Retry"
      onPress={onPress}
      onRemove={vi.fn()}
      onRetry={vi.fn()}
    />,
  )

  await fireEvent.press(view.getByLabelText('Upload files'))

  expect(onPress).not.toHaveBeenCalled()
}

describe('FileUpload', function describeFileUpload() {
  test('lists files and reports presses', listsFilesAndReportsPresses)
  test('blocks the zone when disabled', blocksTheZoneWhenDisabled)
})

const failedFile: UploadFile = {
  id: 'report',
  name: 'report.pdf',
  kind: 'document',
  byteCount: 2048,
  progress: 50,
  status: 'failed',
  statusLabel: 'Upload failed',
}
