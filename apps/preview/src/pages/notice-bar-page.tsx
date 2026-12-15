import copy from '@/copy/notice-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { NoticeBarPreview } from '@/pages/notice-bar-preview'

export function NoticeBarPage() {
  return (
    <ComponentPage
      description={copy.description}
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
