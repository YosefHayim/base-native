import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle,
} from 'base-native/attachment'
import { design } from 'base-native/design'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/attachment.json'

const ATTACHMENT_SAMPLES = [
  {
    id: 'done',
    phase: 'done',
    title: copy.doneTitle,
    description: copy.doneDescription,
  },
  {
    id: 'error',
    phase: 'error',
    title: copy.errorTitle,
    description: copy.errorDescription,
  },
] as const

interface AttachmentSampleProps {
  phase: (typeof ATTACHMENT_SAMPLES)[number]['phase']
  title: string
  description: string
}

function AttachmentSample({
  phase,
  title,
  description,
}: AttachmentSampleProps) {
  return (
    <Attachment status={phase}>
      <AttachmentContent>
        <AttachmentTitle>{title}</AttachmentTitle>
        <AttachmentDescription>{description}</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}

function showAttachmentSample(sample: (typeof ATTACHMENT_SAMPLES)[number]) {
  return (
    <AttachmentSample
      key={sample.id}
      description={sample.description}
      phase={sample.phase}
      title={sample.title}
    />
  )
}

function AttachmentStory() {
  return (
    <View style={looks.stack}>
      {ATTACHMENT_SAMPLES.map(showAttachmentSample)}
    </View>
  )
}

const meta = {
  title: 'Attachment',
  component: AttachmentStory,
} satisfies Meta<typeof AttachmentStory>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'flex-start',
    gap: design.dialogGap,
  },
})
