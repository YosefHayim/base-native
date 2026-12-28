import copy from '@/copy/notice-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { noticeBarPlayground } from '@/docs/playgrounds/notice-bar'
import { NoticeBarPreview } from '@/pages/notice-bar-preview'
import { NoticeBarShowcase } from '@/pages/notice-bar-showcase'

export function NoticeBarPage() {
  return (
    <ComponentPage
      showcase={<NoticeBarShowcase />}
      description={copy.description}
      playground={noticeBarPlayground}
      previewPath="/preview/notice-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <NoticeBarPreview />
    </ComponentPage>
  )
}
