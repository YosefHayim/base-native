// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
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
