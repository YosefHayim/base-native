import copy from '@/copy/notice-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { noticeBarPlayground } from '@/docs/playgrounds/feedback/notice-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NoticeBarExamples } from '@/examples/feedback/notice-bar-examples'
import { NoticeBarShowcase } from '@/examples/feedback/notice-bar-showcase'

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
      showcase={<NoticeBarShowcase />}
      description={copy.description}
      playground={noticeBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <NoticeBarExamples />
    </ComponentPage>
  )
}
