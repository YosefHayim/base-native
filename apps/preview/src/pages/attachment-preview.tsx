import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'base-native/attachment'
import { FileIcon } from 'base-native/file-icon'
import copy from '@/copy/attachment.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

type AttachmentMediaKind = 'pdf' | 'none'
type AttachmentPhase = 'done' | 'error'

interface AttachmentCase {
  api: string
  description: string
  id: string
  media: AttachmentMediaKind
  name: string
  phase: AttachmentPhase
  title: string
}

const ATTACHMENT_CASES: readonly AttachmentCase[] = [
  {
    api: copy.pdfApi,
    description: copy.pdfDescription,
    id: 'pdf',
    media: 'pdf',
    name: copy.pdfName,
    phase: 'done',
    title: copy.pdfTitle,
  },
  {
    api: copy.doneApi,
    description: copy.doneDescription,
    id: 'done',
    media: 'none',
    name: copy.doneName,
    phase: 'done',
    title: copy.doneTitle,
  },
  {
    api: copy.errorApi,
    description: copy.errorDescription,
    id: 'error',
    media: 'none',
    name: copy.errorName,
    phase: 'error',
    title: copy.errorTitle,
  },
]

function showPdfIcon(media: AttachmentMediaKind) {
  const isPdf = media == 'pdf'

  if (isPdf) {
    const iconSide = 32

    return (
      <AttachmentMedia>
        <FileIcon
          entrance="none"
          height={iconSide}
          kind="pdf"
          width={iconSide}
        />
      </AttachmentMedia>
    )
  }

  return null
}

interface AttachmentSampleProps {
  attachmentCase: AttachmentCase
}

function AttachmentSample({ attachmentCase }: AttachmentSampleProps) {
  const media = showPdfIcon(attachmentCase.media)

  return (
    <Attachment entrance="none" status={attachmentCase.phase}>
      {media}

      <AttachmentContent>
        <AttachmentTitle>{attachmentCase.title}</AttachmentTitle>
        <AttachmentDescription>
          {attachmentCase.description}
        </AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}

function showAttachmentCase(attachmentCase: AttachmentCase) {
  return (
    <SampleCase
      key={attachmentCase.id}
      api={attachmentCase.api}
      name={attachmentCase.name}
      span="half"
    >
      <AttachmentSample attachmentCase={attachmentCase} />
    </SampleCase>
  )
}

export function AttachmentPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.filesNote} title={copy.filesTitle}>
        {ATTACHMENT_CASES.map(showAttachmentCase)}
      </SampleGroup>
    </SampleBoard>
  )
}
