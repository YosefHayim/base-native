import copy from '@/copy/list-footer.json'
import { ComponentPage } from '@/docs/component-page'
import { listFooterPlayground } from '@/docs/playgrounds/list-footer'
import { ListFooterPreview } from '@/pages/list-footer-preview'
import { ListFooterShowcase } from '@/pages/list-footer-showcase'

export function ListFooterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={listFooterPlayground}
      previewPath="/preview/list-footer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ListFooterShowcase />}
      title={copy.title}
    >
      <ListFooterPreview />
    </ComponentPage>
  )
}
