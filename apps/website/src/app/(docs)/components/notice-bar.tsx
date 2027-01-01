// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NoticeBarExamples } from '@/components/feedback/notice-bar/examples'
import { noticeBarPlayground } from '@/components/feedback/notice-bar/playground'
import { NoticeBarShowcase } from '@/components/feedback/notice-bar/showcase'
import copy from '@/components/feedback/notice-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/notice-bar',
    copy.description,
  )
}

export default function NoticeBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={noticeBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NoticeBarShowcase />}
      title={copy.title}
    >
      <NoticeBarExamples />
    </ComponentPage>
  )
}
