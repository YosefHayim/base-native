import copy from '@/copy/notice-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { noticeBarPlayground } from '@/docs/playgrounds/notice-bar'
import { NoticeBarExamples } from '@/pages/notice-bar-examples'
import { NoticeBarShowcase } from '@/pages/notice-bar-showcase'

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
