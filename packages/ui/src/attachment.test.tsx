import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle,
} from './attachment'

async function showsTheAttachmentWords() {
  const view = await render(
    <Attachment>
      <AttachmentContent>
        <AttachmentTitle>report.pdf</AttachmentTitle>
        <AttachmentDescription>2.4 MB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>,
  )

  expect(view.getByText('report.pdf')).toBeTruthy()
  expect(view.getByText('2.4 MB')).toBeTruthy()
}

async function callsThePressedAction() {
  const onPress = vi.fn()
  const view = await render(
    <Attachment>
      <AttachmentActions>
        <AttachmentAction onPress={onPress}>
          <Text>Download</Text>
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>,
  )

  await fireEvent.press(view.getByText('Download'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

describe('Attachment', function describeAttachment() {
  test('shows the attachment words', showsTheAttachmentWords)
  test('calls the pressed action', callsThePressedAction)
})
