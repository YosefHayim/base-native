import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { FileIcon } from 'touchmade/file-icon'
import copy from '@/copy/attachment.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

interface AttachmentExampleProps {
  attachmentCase: AttachmentCase
}

function AttachmentExample({ attachmentCase }: AttachmentExampleProps) {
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
    <ExampleCase
      key={attachmentCase.id}
      api={attachmentCase.api}
      name={attachmentCase.name}
      span="half"
    >
      <AttachmentExample attachmentCase={attachmentCase} />
    </ExampleCase>
  )
}

export function AttachmentExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.filesNote} title={copy.filesTitle}>
        {ATTACHMENT_CASES.map(showAttachmentCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
